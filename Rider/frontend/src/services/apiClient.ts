import Constants from 'expo-constants';
import { secureStorage } from '../utils/secureStorage';
import { authService } from './authService';

const getApiBaseUrl = () => {
  const expoExtra = Constants.expoConfig?.extra as
    | { apiBaseUrl?: string }
    | undefined;
  return (
    expoExtra?.apiBaseUrl ??
    process.env.EXPO_PUBLIC_API_BASE_URL ??
    'http://localhost:5001'
  );
};

export interface ApiRequestConfig {
  method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
  headers?: Record<string, string>;
  body?: any;
  requiresAuth?: boolean;
  retry?: boolean;
  maxRetries?: number;
  cache?: boolean;
  cacheTTL?: number; // seconds
}

interface CacheEntry {
  data: any;
  timestamp: number;
  ttl: number;
}

class ApiClient {
  private baseUrl: string;
  private cache: Map<string, CacheEntry>;
  private requestQueue: Map<string, Promise<any>>;

  constructor() {
    this.baseUrl = getApiBaseUrl();
    this.cache = new Map();
    this.requestQueue = new Map();
  }

  /**
   * Main request method with interceptors and retry logic
   */
  async request<T = any>(
    endpoint: string,
    config: ApiRequestConfig = {}
  ): Promise<T> {
    const {
      method = 'GET',
      headers = {},
      body,
      requiresAuth = true,
      retry = true,
      maxRetries = 3,
      cache = false,
      cacheTTL = 300,
    } = config;

    // Check cache for GET requests
    if (method === 'GET' && cache) {
      const cached = this.getFromCache(endpoint);
      if (cached) {
        return cached;
      }
    }

    // Deduplicate simultaneous identical requests
    const requestKey = `${method}:${endpoint}`;
    if (this.requestQueue.has(requestKey)) {
      return this.requestQueue.get(requestKey)!;
    }

    const requestPromise = this.executeRequest<T>(
      endpoint,
      {
        method,
        headers,
        body,
        requiresAuth,
      },
      retry ? maxRetries : 0
    );

    this.requestQueue.set(requestKey, requestPromise);

    try {
      const result = await requestPromise;

      // Cache successful GET requests
      if (method === 'GET' && cache) {
        this.setCache(endpoint, result, cacheTTL);
      }

      return result;
    } finally {
      this.requestQueue.delete(requestKey);
    }
  }

  /**
   * Execute request with retry logic
   */
  private async executeRequest<T>(
    endpoint: string,
    config: {
      method: string;
      headers: Record<string, string>;
      body?: any;
      requiresAuth: boolean;
    },
    retriesLeft: number
  ): Promise<T> {
    try {
      const response = await this.makeRequest(endpoint, config);
      const data = await response.json();

      if (!response.ok) {
        // Handle specific error codes
        if (response.status === 401 && config.requiresAuth) {
          // Token expired, try to refresh
          await this.handleTokenRefresh();
          // Retry request with new token
          return this.executeRequest(endpoint, config, 0);
        }

        if (response.status >= 500 && retriesLeft > 0) {
          // Server error, retry with exponential backoff
          await this.delay(Math.pow(2, 3 - retriesLeft) * 1000);
          return this.executeRequest(endpoint, config, retriesLeft - 1);
        }

        const errorMessage = data.error || data.message || 'API request failed';
        const errorCode = data.code || 'API_ERROR';
        
        console.error(`[API Error Response] ${endpoint}`, {
          status: response.status,
          code: errorCode,
          error: errorMessage,
          details: data.details,
          path: data.path,
        });
        
        const apiError = new Error(errorMessage) as Error & { code?: string; details?: any; path?: string };
        apiError.code = errorCode;
        apiError.details = data.details;
        apiError.path = data.path;
        throw apiError;
      }

      return data;
    } catch (error) {
      if (retriesLeft > 0 && this.isNetworkError(error)) {
        // Network error, retry
        await this.delay(Math.pow(2, 3 - retriesLeft) * 1000);
        return this.executeRequest(endpoint, config, retriesLeft - 1);
      }

      throw error;
    }
  }

  /**
   * Make HTTP request with auth headers
   */
  private async makeRequest(
    endpoint: string,
    config: {
      method: string;
      headers: Record<string, string>;
      body?: any;
      requiresAuth: boolean;
    }
  ): Promise<Response> {
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      ...config.headers,
    };

    // Add auth token if required
    if (config.requiresAuth) {
      const token = await secureStorage.getAuthToken();
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    const requestConfig: RequestInit = {
      method: config.method,
      headers,
    };

    if (config.body && config.method !== 'GET') {
      requestConfig.body = JSON.stringify(config.body);
    }

    const fullUrl = `${this.baseUrl}${endpoint}`;
    const startTime = Date.now();

    // Log request
    const logData = {
      method: config.method,
      url: fullUrl,
      headers: this.sanitizeHeaders(headers),
      hasBody: !!config.body,
      timestamp: new Date().toISOString(),
    };
    console.log(`[API Request] ${config.method} ${endpoint}`, logData);

    try {
      const response = await fetch(fullUrl, requestConfig);
      const duration = Date.now() - startTime;

      // Log response
      const responseLog = {
        method: config.method,
        url: fullUrl,
        status: response.status,
        statusText: response.statusText,
        duration: `${duration}ms`,
        timestamp: new Date().toISOString(),
      };

      if (response.ok) {
        console.log(`[API Response] ${config.method} ${endpoint} ${response.status}`, responseLog);
      } else {
        console.error(`[API Error] ${config.method} ${endpoint} ${response.status}`, responseLog);
      }

      return response;
    } catch (error) {
      const duration = Date.now() - startTime;
      console.error(`[API Network Error] ${config.method} ${endpoint}`, {
        error: error instanceof Error ? error.message : String(error),
        duration: `${duration}ms`,
        timestamp: new Date().toISOString(),
      });
      throw error;
    }
  }

  /**
   * Sanitize headers to remove sensitive information
   */
  private sanitizeHeaders(headers: Record<string, string>): Record<string, string> {
    const sanitized: Record<string, string> = {};
    const sensitiveHeaders = ['authorization', 'cookie', 'x-api-key'];

    for (const [key, value] of Object.entries(headers)) {
      if (sensitiveHeaders.includes(key.toLowerCase())) {
        sanitized[key] = '[REDACTED]';
      } else {
        sanitized[key] = value;
      }
    }

    return sanitized;
  }

  /**
   * Handle token refresh
   */
  private async handleTokenRefresh(): Promise<void> {
    try {
      await authService.refreshToken();
    } catch (error) {
      // Refresh failed, clear auth and throw
      await authService.logout();
      throw new Error('Session expired. Please login again.');
    }
  }

  /**
   * Check if error is network-related
   */
  private isNetworkError(error: any): boolean {
    return (
      error instanceof TypeError ||
      error.message === 'Network request failed' ||
      error.message === 'Failed to fetch'
    );
  }

  /**
   * Delay utility for retries
   */
  private delay(ms: number): Promise<void> {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  /**
   * Cache management
   */
  private getFromCache(key: string): any | null {
    const entry = this.cache.get(key);
    if (!entry) return null;

    const now = Date.now();
    if (now - entry.timestamp > entry.ttl * 1000) {
      this.cache.delete(key);
      return null;
    }

    return entry.data;
  }

  private setCache(key: string, data: any, ttl: number): void {
    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }

  clearCache(): void {
    this.cache.clear();
  }

  /**
   * Convenience methods
   */
  async get<T = any>(endpoint: string, config?: Omit<ApiRequestConfig, 'method'>): Promise<T> {
    return this.request<T>(endpoint, { ...config, method: 'GET' });
  }

  async post<T = any>(
    endpoint: string,
    body?: any,
    config?: Omit<ApiRequestConfig, 'method' | 'body'>
  ): Promise<T> {
    return this.request<T>(endpoint, { ...config, method: 'POST', body });
  }

  async put<T = any>(
    endpoint: string,
    body?: any,
    config?: Omit<ApiRequestConfig, 'method' | 'body'>
  ): Promise<T> {
    return this.request<T>(endpoint, { ...config, method: 'PUT', body });
  }

  async patch<T = any>(
    endpoint: string,
    body?: any,
    config?: Omit<ApiRequestConfig, 'method' | 'body'>
  ): Promise<T> {
    return this.request<T>(endpoint, { ...config, method: 'PATCH', body });
  }

  async delete<T = any>(endpoint: string, config?: Omit<ApiRequestConfig, 'method'>): Promise<T> {
    return this.request<T>(endpoint, { ...config, method: 'DELETE' });
  }
}

export const apiClient = new ApiClient();

