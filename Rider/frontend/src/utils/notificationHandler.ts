import * as Notifications from 'expo-notifications';
import { notificationService } from '../services/notificationService';

export type NotificationActionHandler = (data: any) => void | Promise<void>;

class NotificationHandler {
  private handlers: Map<string, NotificationActionHandler> = new Map();
  private responseSubscription: Notifications.Subscription | null = null;
  private receivedSubscription: Notifications.Subscription | null = null;

  /**
   * Initialize notification handlers
   */
  initialize(): void {
    // Handle notification tapped
    this.responseSubscription = notificationService.addNotificationResponseListener(
      (response) => {
        const { notification, actionIdentifier } = response;
        const data = notification.request.content.data;

        // Handle action buttons (iOS)
        if (actionIdentifier === 'accept_order') {
          this.handleAction('accept_order', data);
        } else if (actionIdentifier === 'reject_order') {
          this.handleAction('reject_order', data);
        } else {
          // Default tap action
          this.handleAction('notification_tapped', data);
        }
      }
    );

    // Handle notification received while app is in foreground
    this.receivedSubscription = notificationService.addNotificationReceivedListener(
      (notification) => {
        const data = notification.request.content.data;
        this.handleAction('notification_received', data);
      }
    );
  }

  /**
   * Register action handler
   */
  registerHandler(action: string, handler: NotificationActionHandler): void {
    this.handlers.set(action, handler);
  }

  /**
   * Unregister action handler
   */
  unregisterHandler(action: string): void {
    this.handlers.delete(action);
  }

  /**
   * Handle notification action
   */
  private handleAction(action: string, data: any): void {
    const handler = this.handlers.get(action);
    if (handler) {
      try {
        handler(data);
      } catch (error) {
        console.error(`Error handling notification action ${action}:`, error);
      }
    }
  }

  /**
   * Cleanup
   */
  cleanup(): void {
    if (this.responseSubscription) {
      this.responseSubscription.remove();
    }
    if (this.receivedSubscription) {
      this.receivedSubscription.remove();
    }
    this.handlers.clear();
  }
}

export const notificationHandler = new NotificationHandler();

