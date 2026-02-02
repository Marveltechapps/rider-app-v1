import Constants from "expo-constants";

export type WebSocketMessage = {
  type: string;
  payload: unknown;
  timestamp: string;
};

export type ConnectionState = "disconnected" | "connecting" | "connected" | "reconnecting" | "error";

type WebSocketCallbacks = {
  onOrderAssignment?: (message: WebSocketMessage) => void;
  onOrderUpdate?: (message: WebSocketMessage) => void;
  onError?: (error: Error) => void;
  onConnect?: () => void;
  onDisconnect?: () => void;
  onStateChange?: (state: ConnectionState) => void;
};

/**
 * Improved WebSocket URL construction with better protocol detection and validation
 */
const getWebSocketUrl = (): string => {
  const apiBaseUrl =
    Constants.expoConfig?.extra?.apiBaseUrl ??
    process.env.EXPO_PUBLIC_API_BASE_URL ??
    "http://localhost:5001";

  // Normalize the URL
  let normalizedUrl = apiBaseUrl.trim();

  // Remove trailing slash
  normalizedUrl = normalizedUrl.replace(/\/$/, "");

  // Convert http:// to ws:// or https:// to wss://
  // Handle both http and https protocols
  if (normalizedUrl.startsWith("https://")) {
    normalizedUrl = normalizedUrl.replace(/^https:/, "wss:");
  } else if (normalizedUrl.startsWith("http://")) {
    normalizedUrl = normalizedUrl.replace(/^http:/, "ws:");
  } else if (!normalizedUrl.startsWith("ws://") && !normalizedUrl.startsWith("wss://")) {
    // If no protocol specified, default to ws://
    normalizedUrl = `ws://${normalizedUrl}`;
  }

  // Validate WebSocket URL format
  try {
    const url = new URL(normalizedUrl);
    if (!['ws:', 'wss:'].includes(url.protocol)) {
      console.warn(`[WebSocket] Invalid protocol in URL: ${normalizedUrl}, defaulting to ws://`);
      normalizedUrl = normalizedUrl.replace(/^[^:]+:/, 'ws:');
    }
  } catch (error) {
    console.error(`[WebSocket] Invalid URL format: ${normalizedUrl}`, error);
    // Fallback to default
    normalizedUrl = "ws://localhost:5001";
  }

  console.log(`[WebSocket] Constructed URL: ${normalizedUrl} from API base: ${apiBaseUrl}`);
  return normalizedUrl;
};

/**
 * Generate jitter for exponential backoff to prevent thundering herd
 */
const getJitter = (baseDelay: number): number => {
  // Add random jitter between 0 and 25% of the base delay
  const jitter = Math.random() * baseDelay * 0.25;
  return baseDelay + jitter;
};

class WebSocketClient {
  private ws: WebSocket | null = null;
  private url: string;
  private callbacks: WebSocketCallbacks = {};
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10; // Increased from 5
  private baseReconnectDelay = 1000; // 1 second
  private maxReconnectDelay = 30000; // 30 seconds max delay
  private shouldReconnect = true;
  private pingInterval: NodeJS.Timeout | null = null;
  private reconnectTimeout: NodeJS.Timeout | null = null;
  private connectionState: ConnectionState = "disconnected";
  private connectionStartTime: number | null = null;
  private lastError: Error | null = null;
  private messageCount = 0;
  private errorCount = 0;

  constructor(riderId: string) {
    const baseUrl = getWebSocketUrl();
    const params = new URLSearchParams();
    params.append("userId", riderId);
    params.append("userType", "rider");

    this.url = `${baseUrl}/ws?${params.toString()}`;
    
    this.log("info", `WebSocket client initialized for rider ${riderId}`);
    this.log("info", `WebSocket URL: ${this.url}`);
  }

  private setState(newState: ConnectionState) {
    if (this.connectionState !== newState) {
      const oldState = this.connectionState;
      this.connectionState = newState;
      this.log("info", `Connection state changed: ${oldState} -> ${newState}`);
      this.callbacks.onStateChange?.(newState);
    }
  }

  private log(level: "info" | "warn" | "error", message: string, data?: unknown) {
    const timestamp = new Date().toISOString();
    const prefix = `[WebSocket:${timestamp}]`;
    
    switch (level) {
      case "info":
        console.log(`${prefix} ${message}`, data || "");
        break;
      case "warn":
        console.warn(`${prefix} ${message}`, data || "");
        break;
      case "error":
        console.error(`${prefix} ${message}`, data || "");
        break;
    }
  }

  connect() {
    if (this.ws?.readyState === WebSocket.OPEN || this.ws?.readyState === WebSocket.CONNECTING) {
      this.log("warn", "Connection already in progress or established");
      return;
    }

    // Clear any pending reconnection
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    this.setState("connecting");
    this.connectionStartTime = Date.now();

    try {
      this.log("info", `Attempting to connect (attempt ${this.reconnectAttempts + 1}/${this.maxReconnectAttempts})`);
      this.log("info", `Connecting to: ${this.url}`);

      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        const connectionTime = this.connectionStartTime 
          ? Date.now() - this.connectionStartTime 
          : 0;
        
        this.log("info", `✅ WebSocket connected successfully in ${connectionTime}ms`);
        this.log("info", `Ready state: ${this.ws?.readyState} (OPEN=${WebSocket.OPEN})`);
        
        this.setState("connected");
        this.reconnectAttempts = 0;
        this.errorCount = 0;
        this.connectionStartTime = null;
        
        this.callbacks.onConnect?.();
        this.startPing();
      };

      this.ws.onmessage = (event) => {
        this.messageCount++;
        
        try {
          const message = JSON.parse(event.data as string) as WebSocketMessage;
          
          this.log("info", `📨 Message received (type: ${message.type}, total: ${this.messageCount})`, {
            type: message.type,
            timestamp: message.timestamp,
          });

          // Handle pong responses
          if (message.type === "pong") {
            return;
          }

          // Handle connection confirmation
          if (message.type === "connected") {
            this.log("info", "Server confirmed connection");
            return;
          }

          // Route messages to appropriate handlers
          if (message.type === "order_assignment_update") {
            this.log("info", "Order assignment update received");
            this.callbacks.onOrderAssignment?.(message);
          } else if (message.type === "order_update") {
            this.log("info", "Order update received");
            this.callbacks.onOrderUpdate?.(message);
          } else {
            this.log("warn", `Unknown message type: ${message.type}`);
          }
        } catch (error) {
          this.log("error", "Error parsing message", error);
          this.errorCount++;
        }
      };

      this.ws.onerror = (error) => {
        this.errorCount++;
        this.lastError = error as Error;
        
        const errorDetails = {
          readyState: this.ws?.readyState,
          url: this.url,
          errorCount: this.errorCount,
          reconnectAttempts: this.reconnectAttempts,
        };

        this.log("error", "❌ WebSocket connection error", errorDetails);
        
        // Try to get more error details
        if (this.ws) {
          this.log("error", `WebSocket readyState: ${this.ws.readyState}`, {
            CONNECTING: WebSocket.CONNECTING,
            OPEN: WebSocket.OPEN,
            CLOSING: WebSocket.CLOSING,
            CLOSED: WebSocket.CLOSED,
          });
        }

        this.setState("error");
        
        // Create user-friendly error message
        let errorMessage = "WebSocket connection failed";
        if (this.errorCount > 3) {
          errorMessage = "Unable to establish real-time connection. The app will continue to work but may not receive instant updates.";
        } else if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          errorMessage = "Connection attempts exhausted. Please check your internet connection and restart the app.";
        } else {
          errorMessage = `Connection error (${this.errorCount} errors). Retrying...`;
        }
        
        this.callbacks.onError?.(new Error(errorMessage));
      };

      this.ws.onclose = (event) => {
        const wasConnected = this.connectionState === "connected";
        const connectionDuration = this.connectionStartTime 
          ? Date.now() - this.connectionStartTime 
          : 0;

        this.log("info", `🔌 WebSocket closed`, {
          code: event.code,
          reason: event.reason || "No reason provided",
          wasClean: event.wasClean,
          wasConnected,
          connectionDuration: wasConnected ? `${connectionDuration}ms` : "N/A",
          reconnectAttempts: this.reconnectAttempts,
        });

        // Log close code meanings
        const closeCodeMeanings: Record<number, string> = {
          1000: "Normal closure",
          1001: "Going away",
          1002: "Protocol error",
          1003: "Unsupported data",
          1006: "Abnormal closure (no close frame)",
          1011: "Internal server error",
          1012: "Service restart",
          1013: "Try again later",
          1014: "Bad gateway",
          1015: "TLS handshake failure",
        };

        if (closeCodeMeanings[event.code]) {
          this.log("info", `Close code meaning: ${closeCodeMeanings[event.code]}`);
        }

        this.setState("disconnected");
        this.stopPing();
        this.callbacks.onDisconnect?.();

        // Attempt reconnection if needed
        if (this.shouldReconnect && this.reconnectAttempts < this.maxReconnectAttempts) {
          this.reconnectAttempts++;
          this.attemptReconnect();
        } else if (this.reconnectAttempts >= this.maxReconnectAttempts) {
          this.log("error", `❌ Max reconnection attempts (${this.maxReconnectAttempts}) reached. Giving up.`);
          this.setState("error");
          this.callbacks.onError?.(new Error("Max reconnection attempts reached"));
        }
      };
    } catch (error) {
      this.log("error", "❌ Failed to create WebSocket connection", error);
      this.errorCount++;
      this.lastError = error as Error;
      this.setState("error");
      this.callbacks.onError?.(error as Error);

      // Attempt reconnection
      if (this.shouldReconnect && this.reconnectAttempts < this.maxReconnectAttempts) {
        this.reconnectAttempts++;
        this.attemptReconnect();
      }
    }
  }

  private attemptReconnect() {
    if (!this.shouldReconnect) {
      return;
    }

    // Calculate delay with exponential backoff and jitter
    const baseDelay = Math.min(
      this.baseReconnectDelay * Math.pow(2, this.reconnectAttempts - 1),
      this.maxReconnectDelay
    );
    const delay = getJitter(baseDelay);

    this.log("info", `🔄 Scheduling reconnection attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts} in ${Math.round(delay)}ms`);
    this.setState("reconnecting");

    this.reconnectTimeout = setTimeout(() => {
      this.reconnectTimeout = null;
      this.connect();
    }, delay);
  }

  on(callbacks: WebSocketCallbacks) {
    this.callbacks = { ...this.callbacks, ...callbacks };
  }

  disconnect() {
    this.log("info", "Disconnecting WebSocket (manual disconnect)");
    this.shouldReconnect = false;
    this.stopPing();
    
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }

    if (this.ws) {
      this.ws.close(1000, "Client disconnecting");
      this.ws = null;
    }

    this.setState("disconnected");
  }

  isConnected(): boolean {
    return this.ws?.readyState === WebSocket.OPEN;
  }

  getState(): ConnectionState {
    return this.connectionState;
  }

  getStats() {
    return {
      state: this.connectionState,
      reconnectAttempts: this.reconnectAttempts,
      messageCount: this.messageCount,
      errorCount: this.errorCount,
      lastError: this.lastError,
      isConnected: this.isConnected(),
      url: this.url,
    };
  }

  private startPing() {
    this.stopPing(); // Clear any existing interval
    
    this.pingInterval = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        try {
          this.ws.send(
            JSON.stringify({
              type: "ping",
              payload: {},
              timestamp: new Date().toISOString(),
            })
          );
          this.log("info", "📤 Ping sent");
        } catch (error) {
          this.log("error", "Error sending ping", error);
        }
      } else {
        this.log("warn", "Cannot send ping - WebSocket not open (readyState: " + this.ws?.readyState + ")");
      }
    }, 30000); // Ping every 30 seconds
  }

  private stopPing() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }
}

// Export WebSocketClient class
export { WebSocketClient };

// Create a factory function instead of a singleton
export const createWebSocketService = (riderId: string) => {
  return new WebSocketClient(riderId);
};

// For backward compatibility, export a websocketService that gets initialized
export let websocketService: WebSocketClient | null = null;

export const initializeWebSocket = (riderId: string) => {
  websocketService = new WebSocketClient(riderId);
  return websocketService;
};
