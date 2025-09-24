'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { notificationService, NotificationPermission } from '@/lib/notificationService';
import { useAuth } from '@/lib/hooks/useAuth';

interface NotificationPreferences {
  enabled: boolean;
  newMessages: boolean;
  mentions: boolean;
  reactions: boolean;
  systemUpdates: boolean;
  sound: boolean;
  vibration: boolean;
}

interface NotificationContextType {
  permission: NotificationPermission | null;
  preferences: NotificationPreferences;
  isSupported: boolean;
  requestPermission: () => Promise<boolean>;
  updatePreferences: (preferences: Partial<NotificationPreferences>) => void;
  showTestNotification: () => Promise<void>;
  showChatNotification: (senderName: string, message: string, roomName: string, roomId: string, messageId: string) => Promise<void>;
  showSystemNotification: (title: string, message: string, type?: 'info' | 'success' | 'warning' | 'error') => Promise<void>;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

const defaultPreferences: NotificationPreferences = {
  enabled: true,
  newMessages: true,
  mentions: true,
  reactions: false,
  systemUpdates: true,
  sound: true,
  vibration: true
};

export const NotificationProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user } = useAuth();
  const [permission, setPermission] = useState<NotificationPermission | null>(null);
  const [preferences, setPreferences] = useState<NotificationPreferences>(defaultPreferences);

  // Load preferences from localStorage
  useEffect(() => {
    const savedPreferences = localStorage.getItem('notificationPreferences');
    if (savedPreferences) {
      try {
        const parsed = JSON.parse(savedPreferences);
        setPreferences({ ...defaultPreferences, ...parsed });
      } catch (error) {
        console.error('Error loading notification preferences:', error);
      }
    }
  }, []);

  // Save preferences to localStorage
  useEffect(() => {
    localStorage.setItem('notificationPreferences', JSON.stringify(preferences));
  }, [preferences]);

  // Check permission on mount
  useEffect(() => {
    setPermission(notificationService.getPermission());
  }, []);

  // Request notification permission
  const requestPermission = useCallback(async (): Promise<boolean> => {
    const granted = await notificationService.requestPermission();
    setPermission(notificationService.getPermission());
    return granted;
  }, []);

  // Update notification preferences
  const updatePreferences = useCallback((newPreferences: Partial<NotificationPreferences>) => {
    setPreferences(prev => ({ ...prev, ...newPreferences }));
  }, []);

  // Show test notification
  const showTestNotification = useCallback(async () => {
    if (!preferences.enabled || !preferences.newMessages) return;
    
    await notificationService.showSystemNotification(
      'Test Notification',
      'This is a test notification to verify your settings are working correctly.',
      'info'
    );
  }, [preferences.enabled, preferences.newMessages]);

  // Show chat notification
  const showChatNotification = useCallback(async (
    senderName: string,
    message: string,
    roomName: string,
    roomId: string,
    messageId: string
  ) => {
    if (!preferences.enabled || !preferences.newMessages) return;
    
    await notificationService.showChatNotification(
      senderName,
      message,
      roomName,
      roomId,
      messageId
    );
  }, [preferences.enabled, preferences.newMessages]);

  // Show system notification
  const showSystemNotification = useCallback(async (
    title: string,
    message: string,
    type: 'info' | 'success' | 'warning' | 'error' = 'info'
  ) => {
    if (!preferences.enabled || !preferences.systemUpdates) return;
    
    await notificationService.showSystemNotification(title, message, type);
  }, [preferences.enabled, preferences.systemUpdates]);

  // Handle notification clicks
  useEffect(() => {
    const handleNotificationClick = (notification: Notification) => {
      const data = notification.data;
      if (data && data.roomId) {
        // Focus the window and navigate to the chat room
        window.focus();
        // You could dispatch a custom event here to navigate to the specific room
        window.dispatchEvent(new CustomEvent('notificationClick', { 
          detail: { roomId: data.roomId, messageId: data.messageId } 
        }));
      }
      notification.close();
    };

    notificationService.onNotificationClick(handleNotificationClick);
  }, []);

  const value: NotificationContextType = {
    permission,
    preferences,
    isSupported: notificationService.isNotificationSupported(),
    requestPermission,
    updatePreferences,
    showTestNotification,
    showChatNotification,
    showSystemNotification
  };

  return (
    <NotificationContext.Provider value={value}>
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = (): NotificationContextType => {
  const context = useContext(NotificationContext);
  if (context === undefined) {
    throw new Error('useNotifications must be used within a NotificationProvider');
  }
  return context;
};
