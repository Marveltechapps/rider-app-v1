import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { apiClient } from './apiClient';

// Configure notification behavior
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export interface NotificationData {
  type: 'order_assignment' | 'order_update' | 'payment_received' | 'payout_completed' | 'payout_failed' | 'payout_processing' | 'shift_reminder' | 'emergency' | 'general';
  orderId?: string;
  orderNumber?: string;
  payoutId?: string;
  payoutNumber?: string;
  title: string;
  body: string;
  data?: any;
}

class NotificationService {
  private expoPushToken: string | null = null;

  /**
   * Initialize notification service
   */
  async initialize(): Promise<void> {
    if (!Device.isDevice) {
      console.warn('Notifications only work on physical devices');
      return;
    }

    // Request permissions
    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      console.warn('Failed to get push notification permissions');
      return;
    }

    // Get push token
    try {
      const token = await this.getPushToken();
      this.expoPushToken = token;
      
      // Register token with backend
      await this.registerPushToken(token);
      
      console.log('✅ Push notifications initialized');
    } catch (error) {
      console.error('Failed to get push token:', error);
    }

    // Configure notification channel for Android
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#10B981',
      });

      // High priority channel for order assignments
      await Notifications.setNotificationChannelAsync('orders', {
        name: 'Order Notifications',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 500, 250, 500],
        lightColor: '#10B981',
        sound: 'default',
        enableVibrate: true,
      });

      // Emergency channel
      await Notifications.setNotificationChannelAsync('emergency', {
        name: 'Emergency Alerts',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 1000, 500, 1000],
        lightColor: '#EF4444',
        sound: 'default',
        enableVibrate: true,
      });

      // Payment channel
      await Notifications.setNotificationChannelAsync('payments', {
        name: 'Payment Notifications',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#10B981',
        sound: 'default',
        enableVibrate: true,
      });
    }
  }

  /**
   * Get Expo push token
   */
  private async getPushToken(): Promise<string> {
    const projectId = Constants.expoConfig?.extra?.eas?.projectId;
    
    if (!projectId) {
      throw new Error('Project ID not found in app.json');
    }

    const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data;
    return token;
  }

  /**
   * Register push token with backend
   */
  private async registerPushToken(token: string): Promise<void> {
    try {
      await apiClient.post('/api/notifications/register', {
        pushToken: token,
        platform: Platform.OS,
        deviceId: Constants.deviceId,
      });
      console.log('✅ Push token registered with backend');
    } catch (error) {
      console.error('Failed to register push token:', error);
    }
  }

  /**
   * Handle notification received while app is in foreground
   */
  addNotificationReceivedListener(
    callback: (notification: Notifications.Notification) => void
  ): Notifications.Subscription {
    return Notifications.addNotificationReceivedListener(callback);
  }

  /**
   * Handle notification tapped
   */
  addNotificationResponseListener(
    callback: (response: Notifications.NotificationResponse) => void
  ): Notifications.Subscription {
    return Notifications.addNotificationResponseReceivedListener(callback);
  }

  /**
   * Schedule local notification
   */
  async scheduleNotification(
    title: string,
    body: string,
    data?: any,
    triggerSeconds: number = 0
  ): Promise<string> {
    return await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
      },
      trigger: triggerSeconds > 0 ? { seconds: triggerSeconds } : null,
    });
  }

  /**
   * Show immediate notification
   */
  async showNotification(
    title: string,
    body: string,
    data?: any,
    categoryIdentifier?: string
  ): Promise<string> {
    return await Notifications.scheduleNotificationAsync({
      content: {
        title,
        body,
        data,
        sound: true,
        priority: Notifications.AndroidNotificationPriority.HIGH,
        categoryIdentifier,
      },
      trigger: null,
    });
  }

  /**
   * Cancel notification
   */
  async cancelNotification(notificationId: string): Promise<void> {
    await Notifications.cancelScheduledNotificationAsync(notificationId);
  }

  /**
   * Cancel all notifications
   */
  async cancelAllNotifications(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  }

  /**
   * Set notification badge count
   */
  async setBadgeCount(count: number): Promise<void> {
    await Notifications.setBadgeCountAsync(count);
  }

  /**
   * Clear badge
   */
  async clearBadge(): Promise<void> {
    await Notifications.setBadgeCountAsync(0);
  }

  /**
   * Get notification permissions status
   */
  async getPermissionsStatus(): Promise<Notifications.NotificationPermissionsStatus> {
    return await Notifications.getPermissionsAsync();
  }

  /**
   * Request notification permissions
   */
  async requestPermissions(): Promise<boolean> {
    const { status } = await Notifications.requestPermissionsAsync();
    return status === 'granted';
  }

  /**
   * Setup notification categories with actions (iOS)
   */
  async setupNotificationCategories(): Promise<void> {
    if (Platform.OS === 'ios') {
      await Notifications.setNotificationCategoryAsync('order_assignment', [
        {
          identifier: 'accept_order',
          buttonTitle: 'Accept',
          options: {
            opensAppToForeground: true,
          },
        },
        {
          identifier: 'reject_order',
          buttonTitle: 'Reject',
          options: {
            opensAppToForeground: false,
          },
        },
      ]);
    }
  }

  /**
   * Handle order assignment notification
   */
  async notifyOrderAssignment(orderId: string, orderNumber: string): Promise<void> {
    await this.showNotification(
      '🆕 New Order Assigned!',
      `Order #${orderNumber} has been assigned to you`,
      {
        type: 'order_assignment',
        orderId,
        orderNumber,
      },
      'order_assignment'
    );
  }

  /**
   * Handle order cancellation notification
   */
  async notifyOrderCancelled(orderNumber: string): Promise<void> {
    await this.showNotification(
      '❌ Order Cancelled',
      `Order #${orderNumber} has been cancelled`,
      {
        type: 'order_cancelled',
        orderNumber,
      }
    );
  }

  /**
   * Handle payment received notification
   */
  async notifyPaymentReceived(amount: number): Promise<void> {
    await this.showNotification(
      '💰 Payment Received!',
      `You received ₹${Math.round(amount / 100).toLocaleString('en-IN')} in your account`,
      {
        type: 'payment_received',
        amount,
      },
      Platform.OS === 'android' ? 'payments' : undefined
    );
  }

  /**
   * Handle payout completed notification
   */
  async notifyPayoutCompleted(payoutNumber: string, amount: number): Promise<void> {
    await this.showNotification(
      '✅ Payout Completed!',
      `Payout #${payoutNumber} of ₹${Math.round(amount / 100).toLocaleString('en-IN')} has been completed`,
      {
        type: 'payout_completed',
        payoutNumber,
        amount,
      },
      Platform.OS === 'android' ? 'payments' : undefined
    );
  }

  /**
   * Handle payout failed notification
   */
  async notifyPayoutFailed(payoutNumber: string, reason?: string): Promise<void> {
    await this.showNotification(
      '❌ Payout Failed',
      `Payout #${payoutNumber} failed${reason ? `: ${reason}` : ''}. Please check your payment method.`,
      {
        type: 'payout_failed',
        payoutNumber,
        reason,
      },
      Platform.OS === 'android' ? 'payments' : undefined
    );
  }

  /**
   * Handle payout processing notification
   */
  async notifyPayoutProcessing(payoutNumber: string, amount: number): Promise<void> {
    await this.showNotification(
      '⏳ Payout Processing',
      `Payout #${payoutNumber} of ₹${Math.round(amount / 100).toLocaleString('en-IN')} is being processed`,
      {
        type: 'payout_processing',
        payoutNumber,
        amount,
      },
      Platform.OS === 'android' ? 'payments' : undefined
    );
  }

  /**
   * Shift reminder notification
   */
  async scheduleShiftReminder(shiftTime: Date): Promise<string> {
    const now = new Date();
    const timeUntilShift = Math.floor((shiftTime.getTime() - now.getTime()) / 1000);
    const reminderTime = timeUntilShift - 900; // 15 minutes before

    if (reminderTime > 0) {
      return await this.scheduleNotification(
        '⏰ Shift Starting Soon',
        'Your shift starts in 15 minutes',
        {
          type: 'shift_reminder',
          shiftTime: shiftTime.toISOString(),
        },
        reminderTime
      );
    }

    return '';
  }

  /**
   * Emergency notification
   */
  async notifyEmergency(message: string): Promise<void> {
    await this.showNotification(
      '🚨 EMERGENCY ALERT',
      message,
      {
        type: 'emergency',
      }
    );
  }

  /**
   * Get push token
   */
  getPushToken(): string | null {
    return this.expoPushToken;
  }
}

export const notificationService = new NotificationService();

