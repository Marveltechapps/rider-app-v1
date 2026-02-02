import { queueService } from "../services/queue.service.js";
import { webSocketService } from "../modules/websocket/websocket.service.js";

/**
 * Worker for processing notifications
 */
export class NotificationWorker {
  private isRunning: boolean = false;

  async start(): Promise<void> {
    if (this.isRunning) {
      console.warn("[NotificationWorker] Worker already running");
      return;
    }

    this.isRunning = true;
    console.log("[NotificationWorker] Starting notification worker");

    await queueService.consume("notifications", async (message) => {
      await this.processNotification(message);
    });
  }

  private async processNotification(message: { type: string; payload: unknown }) {
    try {
      const { type, riderId, data } = message.payload as {
        type: string;
        riderId?: string;
        data: unknown;
      };

      if (riderId) {
        // Send to specific rider
        webSocketService.notifyOrderUpdate(riderId, {
          type,
          data,
        });
      } else {
        // Broadcast to all riders
        webSocketService.broadcastToRiders(type, data);
      }

      console.log(`[NotificationWorker] Notification sent: ${type}`);
    } catch (error) {
      console.error("[NotificationWorker] Error processing notification:", error);
      throw error; // Will trigger retry
    }
  }

  stop(): void {
    this.isRunning = false;
    console.log("[NotificationWorker] Worker stopped");
  }
}

// Export singleton instance
export const notificationWorker = new NotificationWorker();

