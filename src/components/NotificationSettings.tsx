'use client';

import React, { useState } from 'react';
import { 
  Bell, 
  BellOff, 
  Volume2, 
  VolumeX, 
  Vibrate, 
  Smartphone, 
  MessageSquare, 
  Heart, 
  Settings,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { useNotifications } from '@/lib/contexts/NotificationContext';
import { useToastHelpers } from './ToastManager';

interface NotificationSettingsProps {
  isOpen: boolean;
  onClose: () => void;
}

const NotificationSettings: React.FC<NotificationSettingsProps> = ({ isOpen, onClose }) => {
  const { 
    permission, 
    preferences, 
    isSupported, 
    requestPermission, 
    updatePreferences, 
    showTestNotification 
  } = useNotifications();
  const { success, error: showError } = useToastHelpers();
  const [isRequesting, setIsRequesting] = useState(false);
  const [isTesting, setIsTesting] = useState(false);

  const handleRequestPermission = async () => {
    if (!isSupported) {
      showError('Not Supported', 'Notifications are not supported in this browser');
      return;
    }

    try {
      setIsRequesting(true);
      const granted = await requestPermission();
      if (granted) {
        success('Permission Granted', 'You will now receive notifications');
      } else {
        showError('Permission Denied', 'Notifications were blocked. Please enable them in your browser settings.');
      }
    } catch (err) {
      console.error('Error requesting permission:', err);
      showError('Request Failed', 'Failed to request notification permission');
    } finally {
      setIsRequesting(false);
    }
  };

  const handleTestNotification = async () => {
    try {
      setIsTesting(true);
      await showTestNotification();
      success('Test Sent', 'Check for a test notification');
    } catch (err) {
      console.error('Error sending test notification:', err);
      showError('Test Failed', 'Failed to send test notification');
    } finally {
      setIsTesting(false);
    }
  };

  const handlePreferenceChange = (key: keyof typeof preferences, value: boolean) => {
    updatePreferences({ [key]: value });
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-md bg-slate-900 rounded-2xl border border-white/10 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Bell className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Notification Settings</h2>
              <p className="text-sm text-slate-400">Manage your notification preferences</p>
            </div>
          </div>
          
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors"
          >
            <BellOff className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Permission Status */}
          <div className="p-4 bg-white/5 rounded-lg border border-white/10">
            <div className="flex items-center gap-3 mb-3">
              {permission?.granted ? (
                <CheckCircle className="w-5 h-5 text-green-400" />
              ) : (
                <AlertCircle className="w-5 h-5 text-yellow-400" />
              )}
              <span className="text-white font-medium">
                {permission?.granted ? 'Notifications Enabled' : 'Notifications Disabled'}
              </span>
            </div>
            
            {!permission?.granted && (
              <div className="space-y-3">
                <p className="text-sm text-slate-400">
                  {!isSupported 
                    ? 'Notifications are not supported in this browser'
                    : 'Enable notifications to receive updates about new messages and activity'
                  }
                </p>
                
                {isSupported && (
                  <button
                    onClick={handleRequestPermission}
                    disabled={isRequesting}
                    className="w-full px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isRequesting ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Requesting...
                      </>
                    ) : (
                      <>
                        <Bell className="w-4 h-4" />
                        Enable Notifications
                      </>
                    )}
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Notification Preferences */}
          {permission?.granted && (
            <div className="space-y-4">
              <h3 className="text-white font-medium flex items-center gap-2">
                <Settings className="w-4 h-4" />
                Notification Preferences
              </h3>

              {/* Master Toggle */}
              <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                <div className="flex items-center gap-3">
                  <Bell className="w-5 h-5 text-slate-400" />
                  <div>
                    <div className="text-white font-medium">Enable Notifications</div>
                    <div className="text-sm text-slate-400">Master switch for all notifications</div>
                  </div>
                </div>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={preferences.enabled}
                    onChange={(e) => handlePreferenceChange('enabled', e.target.checked)}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-slate-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-300/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600"></div>
                </label>
              </div>

              {/* Individual Settings */}
              <div className="space-y-3">
                {/* New Messages */}
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                  <div className="flex items-center gap-3">
                    <MessageSquare className="w-5 h-5 text-slate-400" />
                    <div>
                      <div className="text-white font-medium">New Messages</div>
                      <div className="text-sm text-slate-400">Notify about new chat messages</div>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={preferences.newMessages}
                      onChange={(e) => handlePreferenceChange('newMessages', e.target.checked)}
                      disabled={!preferences.enabled}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-300/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600 peer-disabled:opacity-50"></div>
                  </label>
                </div>

                {/* Mentions */}
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Smartphone className="w-5 h-5 text-slate-400" />
                    <div>
                      <div className="text-white font-medium">Mentions</div>
                      <div className="text-sm text-slate-400">Notify when you're mentioned</div>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={preferences.mentions}
                      onChange={(e) => handlePreferenceChange('mentions', e.target.checked)}
                      disabled={!preferences.enabled}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-300/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600 peer-disabled:opacity-50"></div>
                  </label>
                </div>

                {/* Reactions */}
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Heart className="w-5 h-5 text-slate-400" />
                    <div>
                      <div className="text-white font-medium">Reactions</div>
                      <div className="text-sm text-slate-400">Notify about message reactions</div>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={preferences.reactions}
                      onChange={(e) => handlePreferenceChange('reactions', e.target.checked)}
                      disabled={!preferences.enabled}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-300/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600 peer-disabled:opacity-50"></div>
                  </label>
                </div>

                {/* System Updates */}
                <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
                  <div className="flex items-center gap-3">
                    <Settings className="w-5 h-5 text-slate-400" />
                    <div>
                      <div className="text-white font-medium">System Updates</div>
                      <div className="text-sm text-slate-400">Notify about system updates</div>
                    </div>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={preferences.systemUpdates}
                      onChange={(e) => handlePreferenceChange('systemUpdates', e.target.checked)}
                      disabled={!preferences.enabled}
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-slate-600 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-violet-300/20 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-violet-600 peer-disabled:opacity-50"></div>
                  </label>
                </div>
              </div>

              {/* Test Notification */}
              <div className="pt-4 border-t border-white/10">
                <button
                  onClick={handleTestNotification}
                  disabled={isTesting || !preferences.enabled}
                  className="w-full px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {isTesting ? (
                    <>
                      <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      Sending Test...
                    </>
                  ) : (
                    <>
                      <Bell className="w-4 h-4" />
                      Send Test Notification
                    </>
                  )}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default NotificationSettings;
