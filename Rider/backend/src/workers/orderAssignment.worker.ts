import { queueService } from "../services/queue.service.js";
import { webSocketService } from "../modules/websocket/websocket.service.js";
import { Order } from "../models/Order.js";

/**
 * Worker for processing order assignments
 */
export class OrderAssignmentWorker {
  private isRunning: boolean = false;

  async start(): Promise<void> {
    if (this.isRunning) {
      console.warn("[OrderAssignmentWorker] Worker already running");
      return;
    }

    this.isRunning = true;
    console.log("[OrderAssignmentWorker] Starting order assignment worker");

    await queueService.consume("order_assignment", async (message) => {
      await this.processOrderAssignment(message);
    });
  }

  private async processOrderAssignment(message: { type: string; payload: unknown }) {
    try {
      const { orderId, riderId } = message.payload as { orderId: string; riderId: string };

      // Fetch order
      const order = await Order.findById(orderId);
      if (!order) {
        console.error(`[OrderAssignmentWorker] Order ${orderId} not found`);
        return;
      }

      // Send WebSocket notification
      webSocketService.notifyOrderAssignment(riderId, {
        orderId: String(order._id),
        orderNumber: order.orderNumber,
        status: order.status,
        delivery: order.delivery,
        pricing: order.pricing,
      });

      console.log(`[OrderAssignmentWorker] Order ${orderId} assigned to rider ${riderId}`);
    } catch (error) {
      console.error("[OrderAssignmentWorker] Error processing order assignment:", error);
      throw error; // Will trigger retry
    }
  }

  stop(): void {
    this.isRunning = false;
    console.log("[OrderAssignmentWorker] Worker stopped");
  }
}

// Export singleton instance
export const orderAssignmentWorker = new OrderAssignmentWorker();

