import { IncomingMessage } from "node:http";
import { WebSocket, WebSocketServer } from "ws";
import { URL } from "node:url";
import { getRedisClient } from "../../config/redis.js";

export interface WebSocketConnection {
  ws: WebSocket;
  riderId: string;
  userType: string;
  connectedAt: Date;
  lastPing: Date;
}

export type WebSocketMessage = {
  type: string;
  payload: unknown;
  timestamp: string;
};

class WebSocketServerManager {
  private wss: WebSocketServer | null = null;
  private connections: Map<string, WebSocketConnection> = new Map();
  private pingInterval: NodeJS.Timeout | null = null;
  private redisSubscriber: ReturnType<typeof getRedisClient> | null = null;
  private redisPublisher: ReturnType<typeof getRedisClient> | null = null;
  private serverId: string;
  private messageQueue: Map<string, WebSocketMessage[]> = new Map(); // Queue for offline riders

  constructor() {
    // Generate unique server ID for this instance
    this.serverId = `server_${Date.now()}_${Math.random().toString(36).substring(7)}`;
  }

  initialize(server: ReturnType<typeof import("node:http").createServer>) {
    this.wss = new WebSocketServer({
      noServer: true,
      perMessageDeflate: false,
    });

    // Handle HTTP upgrade requests
    server.on("upgrade", (request: IncomingMessage, socket, head) => {
      const pathname = new URL(request.url || "", `http://${request.headers.host}`).pathname;

      // Only handle /ws endpoint
      if (pathname === "/ws") {
        this.handleUpgrade(request, socket, head);
      } else {
        socket.destroy();
      }
    });

    // Setup ping interval to keep connections alive
    this.pingInterval = setInterval(() => {
      this.pingConnections();
    }, 30000); // Ping every 30 seconds

    // Initialize Redis pub/sub for multi-server support
    this.initializeRedisPubSub();

    console.log(`✅ WebSocket server initialized (ID: ${this.serverId})`);
  }

  private initializeRedisPubSub() {
    try {
      const redisUrl = process.env.REDIS_URL;
      if (!redisUrl) {
        console.warn("[WebSocket] Redis URL not configured, running in single-server mode");
        return;
      }

      // Create separate connections for pub/sub
      this.redisSubscriber = getRedisClient();
      this.redisPublisher = getRedisClient();

      // Subscribe to WebSocket message channel
      this.redisSubscriber.subscribe("websocket:messages", (err) => {
        if (err) {
          console.error("[WebSocket] Redis subscription error:", err);
        } else {
          console.log("[WebSocket] Redis pub/sub initialized");
        }
      });

      // Handle incoming messages from other servers
      this.redisSubscriber.on("message", (channel, message) => {
        if (channel === "websocket:messages") {
          try {
            const data = JSON.parse(message);
            // Only process messages not from this server
            if (data.serverId !== this.serverId) {
              this.handleRedisMessage(data);
            }
          } catch (error) {
            console.error("[WebSocket] Error processing Redis message:", error);
          }
        }
      });
    } catch (error) {
      console.error("[WebSocket] Failed to initialize Redis pub/sub:", error);
    }
  }

  private handleRedisMessage(data: { type: string; riderId?: string; message: WebSocketMessage }) {
    if (data.type === "send_to_rider" && data.riderId) {
      // Try to send message to rider if connected to this server
      this.sendToRider(data.riderId, data.message);
    } else if (data.type === "broadcast") {
      // Broadcast to all riders on this server
      this.broadcastToRiders(data.message);
    }
  }

  private handleUpgrade(request: IncomingMessage, socket: any, head: Buffer) {
    try {
      const url = new URL(request.url || "", `http://${request.headers.host}`);
      const userId = url.searchParams.get("userId");
      const userType = url.searchParams.get("userType");

      // Validate query parameters
      if (!userId || !userType) {
        console.warn("[WebSocket] Rejected connection: missing userId or userType");
        socket.write("HTTP/1.1 400 Bad Request\r\n\r\n");
        socket.destroy();
        return;
      }

      // Only allow rider connections for now
      if (userType !== "rider") {
        console.warn(`[WebSocket] Rejected connection: invalid userType ${userType}`);
        socket.write("HTTP/1.1 403 Forbidden\r\n\r\n");
        socket.destroy();
        return;
      }

      // Upgrade to WebSocket
      this.wss?.handleUpgrade(request, socket, head, (ws) => {
        this.handleConnection(ws, userId, userType);
      });
    } catch (error) {
      console.error("[WebSocket] Upgrade error:", error);
      socket.destroy();
    }
  }

  private handleConnection(ws: WebSocket, riderId: string, userType: string) {
    const connectionId = `${userType}_${riderId}`;
    
    // Close existing connection if rider reconnects
    const existingConnection = this.connections.get(connectionId);
    if (existingConnection) {
      console.log(`[WebSocket] Closing existing connection for ${connectionId}`);
      existingConnection.ws.close(1000, "New connection established");
      this.connections.delete(connectionId);
    }

    const connection: WebSocketConnection = {
      ws,
      riderId,
      userType,
      connectedAt: new Date(),
      lastPing: new Date(),
    };

    this.connections.set(connectionId, connection);

    console.log(`[WebSocket] Rider ${riderId} connected (${this.connections.size} total connections)`);

    // Handle messages
    ws.on("message", (data: Buffer) => {
      try {
        const message = JSON.parse(data.toString()) as WebSocketMessage;
        this.handleMessage(connection, message);
      } catch (error) {
        console.error(`[WebSocket] Error parsing message from ${riderId}:`, error);
      }
    });

    // Handle close
    ws.on("close", (code, reason) => {
      console.log(`[WebSocket] Rider ${riderId} disconnected (code: ${code}, reason: ${reason.toString()})`);
      this.connections.delete(connectionId);
    });

    // Handle errors
    ws.on("error", (error) => {
      console.error(`[WebSocket] Error for rider ${riderId}:`, error);
      this.connections.delete(connectionId);
    });

    // Send welcome message
    this.sendToConnection(connection, {
      type: "connected",
      payload: { message: "WebSocket connection established" },
      timestamp: new Date().toISOString(),
    });

    // Process any queued messages for this rider
    this.processQueuedMessages(riderId);
  }

  private processQueuedMessages(riderId: string) {
    const queuedMessages = this.messageQueue.get(riderId);
    if (queuedMessages && queuedMessages.length > 0) {
      console.log(`[WebSocket] Processing ${queuedMessages.length} queued messages for rider ${riderId}`);
      const connection = this.connections.get(`rider_${riderId}`);
      if (connection) {
        queuedMessages.forEach((message) => {
          this.sendToConnection(connection, message);
        });
        this.messageQueue.delete(riderId);
      }
    }
  }

  private handleMessage(connection: WebSocketConnection, message: WebSocketMessage) {
    // Handle ping messages
    if (message.type === "ping") {
      connection.lastPing = new Date();
      this.sendToConnection(connection, {
        type: "pong",
        payload: {},
        timestamp: new Date().toISOString(),
      });
      return;
    }

    console.log(`[WebSocket] Received message from ${connection.riderId}:`, message.type);
  }

  private pingConnections() {
    const now = new Date();
    const connectionsToClose: string[] = [];

    this.connections.forEach((connection, connectionId) => {
      // Check if connection is still alive
      if (connection.ws.readyState === WebSocket.OPEN) {
        try {
          connection.ws.ping();
          connection.lastPing = now;
        } catch (error) {
          console.error(`[WebSocket] Ping error for ${connectionId}:`, error);
          connectionsToClose.push(connectionId);
        }
      } else {
        connectionsToClose.push(connectionId);
      }
    });

    // Clean up dead connections
    connectionsToClose.forEach((connectionId) => {
      const connection = this.connections.get(connectionId);
      if (connection) {
        connection.ws.close(1000, "Connection timeout");
        this.connections.delete(connectionId);
      }
    });
  }

  private sendToConnection(connection: WebSocketConnection, message: WebSocketMessage) {
    if (connection.ws.readyState === WebSocket.OPEN) {
      try {
        connection.ws.send(JSON.stringify(message));
      } catch (error) {
        console.error(`[WebSocket] Error sending message to ${connection.riderId}:`, error);
      }
    }
  }

  // Public method to send message to specific rider
  sendToRider(riderId: string, message: WebSocketMessage) {
    const connectionId = `rider_${riderId}`;
    const connection = this.connections.get(connectionId);
    
    if (connection) {
      this.sendToConnection(connection, message);
      return true;
    }

    // If rider not connected, queue the message
    if (!this.messageQueue.has(riderId)) {
      this.messageQueue.set(riderId, []);
    }
    this.messageQueue.get(riderId)!.push(message);
    
    // Publish to Redis for other servers to try
    if (this.redisPublisher) {
      try {
        this.redisPublisher.publish(
          "websocket:messages",
          JSON.stringify({
            serverId: this.serverId,
            type: "send_to_rider",
            riderId,
            message,
          })
        );
      } catch (error) {
        console.error("[WebSocket] Error publishing to Redis:", error);
      }
    }
    
    console.warn(`[WebSocket] No connection found for rider ${riderId}, message queued`);
    return false;
  }

  // Public method to broadcast to all riders
  broadcastToRiders(message: WebSocketMessage) {
    let sentCount = 0;
    this.connections.forEach((connection) => {
      if (connection.userType === "rider") {
        this.sendToConnection(connection, message);
        sentCount++;
      }
    });

    // Publish to Redis for other servers
    if (this.redisPublisher) {
      try {
        this.redisPublisher.publish(
          "websocket:messages",
          JSON.stringify({
            serverId: this.serverId,
            type: "broadcast",
            message,
          })
        );
      } catch (error) {
        console.error("[WebSocket] Error publishing broadcast to Redis:", error);
      }
    }

    return sentCount;
  }

  // Get connection count
  getConnectionCount(): number {
    return this.connections.size;
  }

  // Get rider connection status
  isRiderConnected(riderId: string): boolean {
    return this.connections.has(`rider_${riderId}`);
  }

  // Cleanup
  shutdown() {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }

    // Close Redis connections
    if (this.redisSubscriber) {
      this.redisSubscriber.quit().catch(console.error);
      this.redisSubscriber = null;
    }
    if (this.redisPublisher) {
      this.redisPublisher.quit().catch(console.error);
      this.redisPublisher = null;
    }

    // Close all connections
    this.connections.forEach((connection) => {
      connection.ws.close(1000, "Server shutting down");
    });
    this.connections.clear();

    // Clear message queue
    this.messageQueue.clear();

    // Close WebSocket server
    if (this.wss) {
      this.wss.close();
      this.wss = null;
    }

    console.log("✅ WebSocket server shut down");
  }
}

// Export singleton instance
export const webSocketServer = new WebSocketServerManager();

