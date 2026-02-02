import { webSocketServer } from "./websocket.server.js";

export type WebSocketMessage = {
  type: string;
  payload: unknown;
  timestamp: string;
};

/**
 * WebSocket service for sending messages to connected riders
 */
export class WebSocketService {
  /**
   * Send order assignment notification to a specific rider
   */
  notifyOrderAssignment(riderId: string, orderData: unknown) {
    const message: WebSocketMessage = {
      type: "order_assignment_update",
      payload: orderData,
      timestamp: new Date().toISOString(),
    };

    const sent = webSocketServer.sendToRider(riderId, message);
    if (sent) {
      console.log(`[WebSocket] Order assignment notification sent to rider ${riderId}`);
    } else {
      console.warn(`[WebSocket] Failed to send order assignment to rider ${riderId} (not connected)`);
    }
    return sent;
  }

  /**
   * Send order update notification to a specific rider
   */
  notifyOrderUpdate(riderId: string, orderData: unknown) {
    const message: WebSocketMessage = {
      type: "order_update",
      payload: orderData,
      timestamp: new Date().toISOString(),
    };

    const sent = webSocketServer.sendToRider(riderId, message);
    if (sent) {
      console.log(`[WebSocket] Order update notification sent to rider ${riderId}`);
    } else {
      console.warn(`[WebSocket] Failed to send order update to rider ${riderId} (not connected)`);
    }
    return sent;
  }

  /**
   * Broadcast message to all connected riders
   */
  broadcastToRiders(messageType: string, payload: unknown) {
    const message: WebSocketMessage = {
      type: messageType,
      payload,
      timestamp: new Date().toISOString(),
    };

    const count = webSocketServer.broadcastToRiders(message);
    console.log(`[WebSocket] Broadcast ${messageType} to ${count} riders`);
    return count;
  }

  /**
   * Check if a rider is connected
   */
  isRiderConnected(riderId: string): boolean {
    return webSocketServer.isRiderConnected(riderId);
  }

  /**
   * Get total connection count
   */
  getConnectionCount(): number {
    return webSocketServer.getConnectionCount();
  }
}

// Export singleton instance
export const webSocketService = new WebSocketService();

