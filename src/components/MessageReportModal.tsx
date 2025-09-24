'use client';

import React, { useState } from 'react';
import { Flag, X, AlertTriangle, Shield, MessageSquare, Zap, HelpCircle } from 'lucide-react';
import { reportMessage } from '@/lib/firebase/realtimeDatabase';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToastHelpers } from './ToastManager';

interface MessageReportModalProps {
  isOpen: boolean;
  onClose: () => void;
  messageId: string;
  roomId: string;
  messageContent: string;
}

const REPORT_TYPES = [
  {
    id: 'spam',
    label: 'Spam',
    description: 'Repetitive or unwanted content',
    icon: MessageSquare,
    color: 'text-yellow-400'
  },
  {
    id: 'harassment',
    label: 'Harassment',
    description: 'Bullying or threatening behavior',
    icon: AlertTriangle,
    color: 'text-red-400'
  },
  {
    id: 'inappropriate',
    label: 'Inappropriate Content',
    description: 'Offensive or inappropriate material',
    icon: Shield,
    color: 'text-orange-400'
  },
  {
    id: 'off_topic',
    label: 'Off Topic',
    description: 'Not related to the discussion',
    icon: Zap,
    color: 'text-blue-400'
  },
  {
    id: 'other',
    label: 'Other',
    description: 'Something else',
    icon: HelpCircle,
    color: 'text-slate-400'
  }
];

const MessageReportModal: React.FC<MessageReportModalProps> = ({
  isOpen,
  onClose,
  messageId,
  roomId,
  messageContent
}) => {
  const { user } = useAuth();
  const { success, error: showError } = useToastHelpers();
  const [selectedType, setSelectedType] = useState<string>('');
  const [reason, setReason] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user || !selectedType || !reason.trim()) {
      showError('Missing Information', 'Please select a report type and provide a reason');
      return;
    }

    try {
      setIsSubmitting(true);
      
      await reportMessage(
        roomId,
        messageId,
        user.uid,
        user.displayName || 'Anonymous',
        selectedType,
        reason.trim()
      );

      success('Report Submitted', 'Thank you for helping keep our community safe');
      onClose();
      
      // Reset form
      setSelectedType('');
      setReason('');
    } catch (err) {
      console.error('Error submitting report:', err);
      showError('Report Failed', 'Failed to submit report. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleClose = () => {
    if (!isSubmitting) {
      onClose();
      setSelectedType('');
      setReason('');
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={handleClose}
      />
      
      {/* Modal */}
      <div className="relative w-full max-w-md bg-slate-900 rounded-2xl border border-white/10 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-red-500/20 rounded-lg">
              <Flag className="w-5 h-5 text-red-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Report Message</h2>
              <p className="text-sm text-slate-400">Help us keep the community safe</p>
            </div>
          </div>
          
          <button
            onClick={handleClose}
            disabled={isSubmitting}
            className="p-2 rounded-lg hover:bg-white/10 transition-colors disabled:opacity-50"
          >
            <X className="w-5 h-5 text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Message Preview */}
          <div className="mb-6 p-4 bg-white/5 rounded-lg border border-white/10">
            <p className="text-sm text-slate-400 mb-2">Message being reported:</p>
            <p className="text-white text-sm line-clamp-3">{messageContent}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Report Type Selection */}
            <div>
              <label className="block text-sm font-medium text-white mb-3">
                What's the issue?
              </label>
              <div className="space-y-2">
                {REPORT_TYPES.map((type) => {
                  const Icon = type.icon;
                  return (
                    <label
                      key={type.id}
                      className={`
                        flex items-center gap-3 p-3 rounded-lg border cursor-pointer transition-all
                        ${selectedType === type.id
                          ? 'border-violet-500 bg-violet-500/10'
                          : 'border-white/10 hover:border-white/20 hover:bg-white/5'
                        }
                      `}
                    >
                      <input
                        type="radio"
                        name="reportType"
                        value={type.id}
                        checked={selectedType === type.id}
                        onChange={(e) => setSelectedType(e.target.value)}
                        className="sr-only"
                      />
                      <Icon className={`w-5 h-5 ${type.color}`} />
                      <div className="flex-1">
                        <div className="text-white font-medium">{type.label}</div>
                        <div className="text-sm text-slate-400">{type.description}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Reason Input */}
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Additional details (optional)
              </label>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Please provide more details about why you're reporting this message..."
                className="w-full h-24 px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 resize-none"
                disabled={isSubmitting}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-3 pt-4">
              <button
                type="button"
                onClick={handleClose}
                disabled={isSubmitting}
                className="flex-1 px-4 py-2 border border-white/20 text-white rounded-lg hover:bg-white/10 transition-colors disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={!selectedType || isSubmitting}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
              >
                {isSubmitting ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Flag className="w-4 h-4" />
                    Submit Report
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default MessageReportModal;
