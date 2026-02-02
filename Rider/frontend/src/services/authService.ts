import Constants from 'expo-constants';
import { secureStorage } from '../utils/secureStorage';
import { biometricAuth } from '../utils/biometricAuth';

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

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string;
  expiresIn?: number;
}

export interface RiderAuthData {
  riderId: string;
  phoneNumber: string;
  name: string;
  status: string;
  tokens: AuthTokens;
}

export interface OTPResponse {
  success: boolean;
  message: string;
  sessionId?: string;
  expiresAt?: string;
}

class AuthService {
  private apiBaseUrl: string;

  constructor() {
    this.apiBaseUrl = getApiBaseUrl();
  }

  /**
   * Send OTP to phone number
   */
  async sendOTP(phoneNumber: string): Promise<OTPResponse> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/api/auth/send-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ phoneNumber, userType: 'rider' }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to send OTP');
      }

      return data;
    } catch (error) {
      console.error('Send OTP error:', error);
      throw error instanceof Error ? error : new Error('Failed to send OTP');
    }
  }

  /**
   * Verify OTP and login
   */
  async verifyOTP(
    phoneNumber: string,
    otp: string,
    sessionId?: string
  ): Promise<RiderAuthData> {
    try {
      const response = await fetch(`${this.apiBaseUrl}/api/auth/verify-otp`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          phoneNumber,
          code: otp,
          sessionId,
          userType: 'rider',
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Invalid OTP');
      }

      // Save tokens and rider info securely
      if (data.tokens) {
        await secureStorage.saveAuthTokens(
          data.tokens.accessToken,
          data.tokens.refreshToken
        );
      }

      if (data.riderId && phoneNumber) {
        await secureStorage.saveRiderInfo(data.riderId, phoneNumber);
      }

      return data;
    } catch (error) {
      console.error('Verify OTP error:', error);
      throw error instanceof Error ? error : new Error('Failed to verify OTP');
    }
  }

  /**
   * Refresh access token using refresh token
   */
  async refreshToken(): Promise<AuthTokens> {
    try {
      const refreshToken = await secureStorage.getRefreshToken();

      if (!refreshToken) {
        throw new Error('No refresh token available');
      }

      const response = await fetch(`${this.apiBaseUrl}/api/auth/refresh-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to refresh token');
      }

      // Save new tokens
      await secureStorage.saveAuthTokens(
        data.accessToken,
        data.refreshToken || refreshToken
      );

      return data;
    } catch (error) {
      console.error('Refresh token error:', error);
      // Clear tokens if refresh fails
      await this.logout();
      throw error instanceof Error ? error : new Error('Failed to refresh token');
    }
  }

  /**
   * Login with biometric authentication
   */
  async loginWithBiometric(): Promise<RiderAuthData | null> {
    try {
      // Check if biometric is enabled
      const biometricEnabled = await secureStorage.isBiometricEnabled();
      
      if (!biometricEnabled) {
        throw new Error('Biometric authentication is not enabled');
      }

      // Authenticate with biometrics
      const biometricName = await biometricAuth.getBiometricName();
      const result = await biometricAuth.authenticate(
        `Use ${biometricName} to login`
      );

      if (!result.success) {
        throw new Error(result.error || 'Biometric authentication failed');
      }

      // Get stored credentials
      const authToken = await secureStorage.getAuthToken();
      const riderId = await secureStorage.getRiderId();
      const phoneNumber = await secureStorage.getPhoneNumber();

      if (!authToken || !riderId || !phoneNumber) {
        throw new Error('No saved credentials found');
      }

      // Verify token is still valid by fetching rider profile
      const response = await fetch(
        `${this.apiBaseUrl}/api/delivery/riders/${riderId}`,
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      );

      if (!response.ok) {
        // Token expired, need to refresh or re-login
        throw new Error('Session expired');
      }

      const data = await response.json();

      return {
        riderId,
        phoneNumber,
        name: data.rider.name,
        status: data.rider.status,
        tokens: {
          accessToken: authToken,
        },
      };
    } catch (error) {
      console.error('Biometric login error:', error);
      throw error instanceof Error ? error : new Error('Biometric login failed');
    }
  }

  /**
   * Enable biometric authentication
   */
  async enableBiometric(): Promise<boolean> {
    try {
      const available = await biometricAuth.isAvailable();
      
      if (!available) {
        throw new Error('Biometric authentication is not available');
      }

      // Test biometric authentication
      const result = await biometricAuth.authenticate(
        'Authenticate to enable biometric login'
      );

      if (result.success) {
        await secureStorage.setBiometricEnabled(true);
        return true;
      }

      return false;
    } catch (error) {
      console.error('Enable biometric error:', error);
      throw error;
    }
  }

  /**
   * Disable biometric authentication
   */
  async disableBiometric(): Promise<void> {
    await secureStorage.setBiometricEnabled(false);
  }

  /**
   * Check if user is authenticated
   */
  async isAuthenticated(): Promise<boolean> {
    const authToken = await secureStorage.getAuthToken();
    return !!authToken;
  }

  /**
   * Get current auth token
   */
  async getAuthToken(): Promise<string | null> {
    return secureStorage.getAuthToken();
  }

  /**
   * Logout
   */
  async logout(): Promise<void> {
    try {
      const authToken = await secureStorage.getAuthToken();

      if (authToken) {
        // Call logout API
        await fetch(`${this.apiBaseUrl}/api/auth/logout`, {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${authToken}`,
            'Content-Type': 'application/json',
          },
        }).catch(() => {
          // Ignore logout API errors
        });
      }

      // Clear all secure storage
      await secureStorage.clearAll();
    } catch (error) {
      console.error('Logout error:', error);
      // Clear storage even if API call fails
      await secureStorage.clearAll();
    }
  }

  /**
   * Validate phone number format
   */
  validatePhoneNumber(phoneNumber: string): {
    isValid: boolean;
    error?: string;
  } {
    // Remove all non-digit characters
    const cleanNumber = phoneNumber.replace(/\D/g, '');

    // Check if it starts with country code (e.g., +91 for India)
    if (phoneNumber.startsWith('+')) {
      if (cleanNumber.length < 10 || cleanNumber.length > 15) {
        return {
          isValid: false,
          error: 'Phone number must be between 10 and 15 digits',
        };
      }
    } else {
      // Assume local number (10 digits for India)
      if (cleanNumber.length !== 10) {
        return {
          isValid: false,
          error: 'Phone number must be 10 digits',
        };
      }
    }

    return { isValid: true };
  }

  /**
   * Format phone number for display
   */
  formatPhoneNumber(phoneNumber: string): string {
    const cleanNumber = phoneNumber.replace(/\D/g, '');
    
    if (phoneNumber.startsWith('+91') && cleanNumber.length === 12) {
      // Indian format: +91 XXXXX XXXXX
      return `+91 ${cleanNumber.slice(2, 7)} ${cleanNumber.slice(7)}`;
    } else if (cleanNumber.length === 10) {
      // Local Indian format: XXXXX XXXXX
      return `${cleanNumber.slice(0, 5)} ${cleanNumber.slice(5)}`;
    }

    return phoneNumber;
  }
}

export const authService = new AuthService();

