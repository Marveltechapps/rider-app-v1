import { database } from '../database/database';
import { DBOfflineAction } from '../database/schema';
import { apiClient } from './apiClient';

export interface OfflineAction {
  id: string;
  action: string;
  payload: any;
  timestamp: string;
  retryCount: number;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  error: string | null;
}

class OfflineQueue {
  private isProcessing = false;
  private maxRetries = 3;

  /**
   * Add action to offline queue
   */
  async addAction(action: string, payload: any): Promise<string> {
    const db = database.getDatabase();
    const id = `${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
    
    await db.runAsync(
      `INSERT INTO offline_actions (id, action, payload, timestamp, retryCount, status, error)
       VALUES (?, ?, ?, datetime('now'), 0, 'pending', NULL)`,
      [id, action, JSON.stringify(payload)]
    );

    console.log(`✅ Action added to offline queue: ${action}`);
    
    // Try to process immediately if online
    this.processQueue().catch(console.error);
    
    return id;
  }

  /**
   * Process all pending actions in queue
   */
  async processQueue(): Promise<void> {
    if (this.isProcessing) {
      console.log('Queue already being processed');
      return;
    }

    this.isProcessing = true;

    try {
      const db = database.getDatabase();
      const pendingActions = await db.getAllAsync<DBOfflineAction>(
        `SELECT * FROM offline_actions 
         WHERE status = 'pending' 
         ORDER BY timestamp ASC`
      );

      console.log(`📦 Processing ${pendingActions.length} offline actions`);

      for (const dbAction of pendingActions) {
        await this.processAction(dbAction);
      }
    } catch (error) {
      console.error('Error processing offline queue:', error);
    } finally {
      this.isProcessing = false;
    }
  }

  /**
   * Process a single action
   */
  private async processAction(dbAction: DBOfflineAction): Promise<void> {
    const db = database.getDatabase();
    const action: OfflineAction = {
      id: dbAction.id,
      action: dbAction.action,
      payload: JSON.parse(dbAction.payload),
      timestamp: dbAction.timestamp,
      retryCount: dbAction.retryCount,
      status: dbAction.status as any,
      error: dbAction.error,
    };

    // Mark as processing
    await db.runAsync(
      "UPDATE offline_actions SET status = 'processing' WHERE id = ?",
      [action.id]
    );

    try {
      await this.executeAction(action);

      // Mark as completed
      await db.runAsync(
        "UPDATE offline_actions SET status = 'completed' WHERE id = ?",
        [action.id]
      );

      console.log(`✅ Action completed: ${action.action}`);

      // Delete completed action after 1 hour
      setTimeout(() => {
        db.runAsync(
          "DELETE FROM offline_actions WHERE id = ? AND status = 'completed'",
          [action.id]
        ).catch(console.error);
      }, 3600000);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const newRetryCount = action.retryCount + 1;

      if (newRetryCount >= this.maxRetries) {
        // Max retries reached, mark as failed
        await db.runAsync(
          "UPDATE offline_actions SET status = 'failed', error = ? WHERE id = ?",
          [errorMessage, action.id]
        );
        console.error(`❌ Action failed after ${this.maxRetries} retries: ${action.action}`);
      } else {
        // Retry later
        await db.runAsync(
          "UPDATE offline_actions SET status = 'pending', retryCount = ?, error = ? WHERE id = ?",
          [newRetryCount, errorMessage, action.id]
        );
        console.warn(`⚠️ Action will be retried (${newRetryCount}/${this.maxRetries}): ${action.action}`);
      }
    }
  }

  /**
   * Execute the action
   */
  private async executeAction(action: OfflineAction): Promise<void> {
    switch (action.action) {
      case 'mark_picked':
        await apiClient.post(`/api/orders/${action.payload.orderId}/pick`);
        break;

      case 'mark_out_for_delivery':
        await apiClient.post(`/api/orders/${action.payload.orderId}/out-for-delivery`);
        break;

      case 'mark_delivered':
        await apiClient.post(`/api/orders/${action.payload.orderId}/deliver`, {
          proofOfDelivery: action.payload.proofOfDelivery,
        });
        break;

      case 'update_location':
        await apiClient.post(
          `/api/delivery/riders/${action.payload.riderId}/location`,
          {
            lat: action.payload.lat,
            lng: action.payload.lng,
          }
        );
        break;

      case 'report_incident':
        await apiClient.post('/api/incidents', action.payload);
        break;

      case 'update_availability':
        await apiClient.post(
          `/api/delivery/riders/${action.payload.riderId}/availability`,
          {
            availability: action.payload.availability,
          }
        );
        break;

      default:
        throw new Error(`Unknown action type: ${action.action}`);
    }
  }

  /**
   * Get all pending actions
   */
  async getPendingActions(): Promise<OfflineAction[]> {
    const db = database.getDatabase();
    const results = await db.getAllAsync<DBOfflineAction>(
      "SELECT * FROM offline_actions WHERE status = 'pending' ORDER BY timestamp ASC"
    );

    return results.map((r) => ({
      id: r.id,
      action: r.action,
      payload: JSON.parse(r.payload),
      timestamp: r.timestamp,
      retryCount: r.retryCount,
      status: r.status as any,
      error: r.error,
    }));
  }

  /**
   * Get failed actions
   */
  async getFailedActions(): Promise<OfflineAction[]> {
    const db = database.getDatabase();
    const results = await db.getAllAsync<DBOfflineAction>(
      "SELECT * FROM offline_actions WHERE status = 'failed' ORDER BY timestamp ASC"
    );

    return results.map((r) => ({
      id: r.id,
      action: r.action,
      payload: JSON.parse(r.payload),
      timestamp: r.timestamp,
      retryCount: r.retryCount,
      status: r.status as any,
      error: r.error,
    }));
  }

  /**
   * Retry a failed action
   */
  async retryAction(actionId: string): Promise<void> {
    const db = database.getDatabase();
    await db.runAsync(
      "UPDATE offline_actions SET status = 'pending', retryCount = 0, error = NULL WHERE id = ?",
      [actionId]
    );

    await this.processQueue();
  }

  /**
   * Clear all completed actions
   */
  async clearCompleted(): Promise<void> {
    const db = database.getDatabase();
    await db.runAsync("DELETE FROM offline_actions WHERE status = 'completed'");
  }

  /**
   * Clear all actions
   */
  async clearAll(): Promise<void> {
    const db = database.getDatabase();
    await db.runAsync('DELETE FROM offline_actions');
  }
}

export const offlineQueue = new OfflineQueue();

