// Notification service for handling browser notifications
export interface NotificationPermission {
  granted: boolean;
  denied: boolean;
  default: boolean;
}

export interface NotificationOptions {
  title: string;
  body: string;
  icon?: string;
  badge?: string;
  tag?: string;
  data?: any;
  requireInteraction?: boolean;
  silent?: boolean;
  timestamp?: number;
  actions?: NotificationAction[];
}

export interface NotificationAction {
  action: string;
  title: string;
  icon?: string;
}

class NotificationService {
  private permission: NotificationPermission | null = null;
  private isSupported: boolean = false;

  constructor() {
    this.isSupported = typeof window !== 'undefined' && 'Notification' in window;
    this.checkPermission();
  }

  // Check current notification permission
  private checkPermission(): void {
    if (!this.isSupported || typeof window === 'undefined') {
      this.permission = { granted: false, denied: false, default: false };
      return;
    }

    switch (Notification.permission) {
      case 'granted':
        this.permission = { granted: true, denied: false, default: false };
        break;
      case 'denied':
        this.permission = { granted: false, denied: true, default: false };
        break;
      default:
        this.permission = { granted: false, denied: false, default: true };
    }
  }

  // Request notification permission
  async requestPermission(): Promise<boolean> {
    if (!this.isSupported) {
      console.warn('Notifications are not supported in this browser');
      return false;
    }

    try {
      const permission = await Notification.requestPermission();
      this.checkPermission();
      return permission === 'granted';
    } catch (error) {
      console.error('Error requesting notification permission:', error);
      return false;
    }
  }

  // Get current permission status
  getPermission(): NotificationPermission | null {
    return this.permission;
  }

  // Check if notifications are supported
  isNotificationSupported(): boolean {
    return this.isSupported;
  }

  // Check if notifications are granted
  isPermissionGranted(): boolean {
    return this.permission?.granted || false;
  }

  // Show a notification
  async showNotification(options: NotificationOptions): Promise<Notification | null> {
    if (!this.isSupported || !this.isPermissionGranted()) {
      console.warn('Notifications not supported or permission not granted');
      return null;
    }

    try {
      const notification = new Notification(options.title, {
        body: options.body,
        icon: options.icon || '/favicon.ico',
        badge: options.badge || '/favicon.ico',
        tag: options.tag,
        data: options.data,
        requireInteraction: options.requireInteraction || false,
        silent: options.silent || false
      });

      // Auto-close after 5 seconds unless requireInteraction is true
      if (!options.requireInteraction) {
        setTimeout(() => {
          notification.close();
        }, 5000);
      }

      return notification;
    } catch (error) {
      console.error('Error showing notification:', error);
      return null;
    }
  }

  // Show a chat message notification
  async showChatNotification(
    senderName: string,
    message: string,
    roomName: string,
    roomId: string,
    messageId: string
  ): Promise<Notification | null> {
    const options: NotificationOptions = {
      title: `${senderName} in ${roomName}`,
      body: message.length > 100 ? message.substring(0, 100) + '...' : message,
      icon: '/favicon.ico',
      tag: `chat-${roomId}`,
      data: {
        roomId,
        messageId,
        senderName,
        roomName
      },
      requireInteraction: false,
      actions: [
        {
          action: 'view',
          title: 'View Chat',
          icon: '/favicon.ico'
        },
        {
          action: 'dismiss',
          title: 'Dismiss',
          icon: '/favicon.ico'
        }
      ]
    };

    return this.showNotification(options);
  }

  // Show a system notification (for errors, updates, etc.)
  async showSystemNotification(
    title: string,
    message: string,
    type: 'info' | 'success' | 'warning' | 'error' = 'info'
  ): Promise<Notification | null> {
    const options: NotificationOptions = {
      title,
      body: message,
      icon: '/favicon.ico',
      tag: `system-${type}`,
      data: { type },
      requireInteraction: type === 'error',
      actions: type === 'error' ? [
        {
          action: 'dismiss',
          title: 'Dismiss',
          icon: '/favicon.ico'
        }
      ] : []
    };

    return this.showNotification(options);
  }

  // Close all notifications with a specific tag
  closeNotificationsByTag(tag: string): void {
    if (!this.isSupported) return;

    // Note: There's no direct way to close notifications by tag
    // This is a limitation of the Notification API
    console.log(`Requested to close notifications with tag: ${tag}`);
  }

  // Close all notifications
  closeAllNotifications(): void {
    if (!this.isSupported) return;

    // Note: There's no direct way to close all notifications
    // This is a limitation of the Notification API
    console.log('Requested to close all notifications');
  }

  // Handle notification click
  onNotificationClick(callback: (notification: Notification) => void): void {
    if (!this.isSupported || typeof window === 'undefined') return;

    window.addEventListener('notificationclick', (event) => {
      event.preventDefault();
      // Cast the event to the correct type
      const notificationEvent = event as any;
      if (notificationEvent.notification) {
        callback(notificationEvent.notification);
      }
    });
  }

  // Handle notification close
  onNotificationClose(callback: (notification: Notification) => void): void {
    if (!this.isSupported || typeof window === 'undefined') return;

    window.addEventListener('notificationclose', (event) => {
      // Cast the event to the correct type
      const notificationEvent = event as any;
      if (notificationEvent.notification) {
        callback(notificationEvent.notification);
      }
    });
  }
}

// Create a singleton instance
export const notificationService = new NotificationService();

// Export the class for testing
export { NotificationService };
