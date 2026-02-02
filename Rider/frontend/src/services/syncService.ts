import NetInfo from '@react-native-community/netinfo';
import { orderRepository } from '../database/orderRepository';
import { offlineQueue } from './offlineQueue';
import { apiClient } from './apiClient';
import { useStore } from '../store';

class SyncService {
  private syncInProgress = false;
  private syncInterval: NodeJS.Timeout | null = null;

  /**
   * Start automatic sync when online
   */
  startAutoSync(intervalMs: number = 60000): void {
    // Stop existing interval
    this.stopAutoSync();

    // Listen to network changes
    NetInfo.addEventListener((state) => {
      if (state.isConnected) {
        console.log('📶 Network connected, syncing...');
        this.syncAll().catch(console.error);
      }
    });

    // Periodic sync
    this.syncInterval = setInterval(() => {
      this.syncAll().catch(console.error);
    }, intervalMs);

    // Initial sync
    this.syncAll().catch(console.error);
  }

  /**
   * Stop automatic sync
   */
  stopAutoSync(): void {
    if (this.syncInterval) {
      clearInterval(this.syncInterval);
      this.syncInterval = null;
    }
  }

  /**
   * Sync all data
   */
  async syncAll(): Promise<void> {
    if (this.syncInProgress) {
      console.log('Sync already in progress');
      return;
    }

    const netState = await NetInfo.fetch();
    if (!netState.isConnected) {
      console.log('No network connection, skipping sync');
      return;
    }

    this.syncInProgress = true;

    try {
      console.log('🔄 Starting sync...');

      // Process offline queue first
      await offlineQueue.processQueue();

      // Sync orders
      await this.syncOrders();

      // Sync rider profile
      await this.syncRiderProfile();

      console.log('✅ Sync completed successfully');
    } catch (error) {
      console.error('Sync error:', error);
    } finally {
      this.syncInProgress = false;
    }
  }

  /**
   * Sync orders from server
   */
  private async syncOrders(): Promise<void> {
    try {
      const riderId = useStore.getState().riderId;
      if (!riderId) return;

      // Fetch latest orders from server
      const response = await apiClient.get<{ orders: any[] }>(
        `/api/admin/orders?riderId=${riderId}`,
        { cache: false }
      );

      const serverOrders = response.orders.filter(
        (order: any) => order.riderAssignment?.riderId === riderId
      );

      // Save to local database
      await orderRepository.saveOrders(serverOrders);

      // Update store
      useStore.getState().setOrders(serverOrders);
      useStore.getState().setLastSync(new Date());

      console.log(`✅ Synced ${serverOrders.length} orders`);
    } catch (error) {
      console.error('Failed to sync orders:', error);
      throw error;
    }
  }

  /**
   * Sync rider profile
   */
  private async syncRiderProfile(): Promise<void> {
    try {
      const riderId = useStore.getState().riderId;
      if (!riderId) return;

      const response = await apiClient.get<{ rider: any }>(
        `/api/delivery/riders/${riderId}`,
        { cache: false }
      );

      const rider = response.rider;

      // Update store
      useStore.getState().setStats(rider.stats);
      useStore.getState().setEarnings(rider.earnings);
      useStore.getState().setAvailability(rider.availability);
      if (rider.currentShift) {
        useStore.getState().setCurrentShift(rider.currentShift);
      }

      console.log('✅ Synced rider profile');
    } catch (error) {
      console.error('Failed to sync rider profile:', error);
      throw error;
    }
  }

  /**
   * Force sync now
   */
  async forceSyncNow(): Promise<void> {
    await this.syncAll();
  }

  /**
   * Check if online
   */
  async isOnline(): Promise<boolean> {
    const netState = await NetInfo.fetch();
    return netState.isConnected ?? false;
  }

  /**
   * Get sync status
   */
  isSyncing(): boolean {
    return this.syncInProgress;
  }
}

export const syncService = new SyncService();

