import * as FileSystem from "expo-file-system";
import * as Network from "expo-network";
import NetInfo from "@react-native-community/netinfo";

export interface OfflineAction {
  id: string;
  type: string;
  payload: unknown;
  timestamp: Date;
  retryCount: number;
}

/**
 * Enhanced offline service with service worker-like functionality
 */
export class OfflineService {
  private actionQueue: OfflineAction[] = [];
  private isOnline: boolean = true;
  private syncInterval: NodeJS.Timeout | null = null;

  constructor() {
    this.initializeNetworkListener();
    this.loadQueuedActions();
  }

  private initializeNetworkListener() {
    NetInfo.addEventListener((state) => {
      const wasOffline = !this.isOnline;
      this.isOnline = state.isConnected ?? false;

      if (wasOffline && this.isOnline) {
        console.log("[OfflineService] Network reconnected, syncing queued actions");
        this.syncQueuedActions();
      }
    });
  }

  private async loadQueuedActions() {
    try {
      const queueFile = `${FileSystem.documentDirectory}offline_queue.json`;
      const fileInfo = await FileSystem.getInfoAsync(queueFile);
      
      if (fileInfo.exists) {
        const content = await FileSystem.readAsStringAsync(queueFile);
        this.actionQueue = JSON.parse(content);
        console.log(`[OfflineService] Loaded ${this.actionQueue.length} queued actions`);
      }
    } catch (error) {
      console.error("[OfflineService] Error loading queued actions:", error);
    }
  }

  private async saveQueuedActions() {
    try {
      const queueFile = `${FileSystem.documentDirectory}offline_queue.json`;
      await FileSystem.writeAsStringAsync(
        queueFile,
        JSON.stringify(this.actionQueue)
      );
    } catch (error) {
      console.error("[OfflineService] Error saving queued actions:", error);
    }
  }

  /**
   * Queue an action for later execution
   */
  async queueAction(type: string, payload: unknown): Promise<string> {
    const action: OfflineAction = {
      id: `action_${Date.now()}_${Math.random().toString(36).substring(7)}`,
      type,
      payload,
      timestamp: new Date(),
      retryCount: 0,
    };

    this.actionQueue.push(action);
    await this.saveQueuedActions();

    // Try to sync immediately if online
    if (this.isOnline) {
      this.syncQueuedActions();
    }

    return action.id;
  }

  /**
   * Sync queued actions when online
   */
  private async syncQueuedActions() {
    if (!this.isOnline || this.actionQueue.length === 0) {
      return;
    }

    const actionsToSync = [...this.actionQueue];
    const successfulActions: string[] = [];

    for (const action of actionsToSync) {
      try {
        // Process action (this would call the actual API)
        await this.processAction(action);
        successfulActions.push(action.id);
      } catch (error) {
        console.error(`[OfflineService] Error processing action ${action.id}:`, error);
        
        // Increment retry count
        action.retryCount++;
        
        // Remove action if retry limit exceeded
        if (action.retryCount >= 3) {
          console.warn(`[OfflineService] Action ${action.id} exceeded retry limit`);
          successfulActions.push(action.id); // Remove it anyway
        }
      }
    }

    // Remove successful actions
    this.actionQueue = this.actionQueue.filter(
      (action) => !successfulActions.includes(action.id)
    );
    await this.saveQueuedActions();

    if (successfulActions.length > 0) {
      console.log(`[OfflineService] Synced ${successfulActions.length} actions`);
    }
  }

  /**
   * Process a single action (to be implemented by specific action handlers)
   */
  private async processAction(action: OfflineAction): Promise<void> {
    // This would be implemented based on action type
    // For now, it's a placeholder
    console.log(`[OfflineService] Processing action: ${action.type}`);
  }

  /**
   * Get queued actions count
   */
  getQueuedActionsCount(): number {
    return this.actionQueue.length;
  }

  /**
   * Check if device is online
   */
  isDeviceOnline(): boolean {
    return this.isOnline;
  }

  /**
   * Start background sync
   */
  startBackgroundSync(intervalMs: number = 30000) {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
    }

    this.syncInterval = setInterval(() => {
      if (this.isOnline) {
        this.syncQueuedActions();
      }
    }, intervalMs);
  }

  /**
   * Stop background sync
   */
  stopBackgroundSync() {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  /**
   * Clear all queued actions
   */
  async clearQueue(): Promise<void> {
    this.actionQueue = [];
    await this.saveQueuedActions();
  }
}

// Export singleton instance
export const offlineService = new OfflineService();

