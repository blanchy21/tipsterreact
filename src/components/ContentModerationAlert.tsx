'use client';

import React from 'react';
import { AlertTriangle, X, CheckCircle, Info } from 'lucide-react';
import { ModerationResult } from '@/lib/contentModeration';

interface ContentModerationAlertProps {
  result: ModerationResult;
  onDismiss?: () => void;
  onApprove?: () => void;
  showActions?: boolean;
}

export default function ContentModerationAlert({ 
  result, 
  onDismiss, 
  onApprove, 
  showActions = true 
}: ContentModerationAlertProps) {
  if (result.isApproved) {
    return null; // Don't show anything if content is approved
  }

  const getSeverityColor = (confidence: number) => {
    if (confidence < 0.3) return 'text-red-400 bg-red-500/10 border-red-500/20';
    if (confidence < 0.6) return 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
    return 'text-orange-400 bg-orange-500/10 border-orange-500/20';
  };

  const getSeverityIcon = (confidence: number) => {
    if (confidence < 0.3) return <AlertTriangle className="w-5 h-5" />;
    if (confidence < 0.6) return <Info className="w-5 h-5" />;
    return <AlertTriangle className="w-5 h-5" />;
  };

  return (
    <div className={`rounded-lg border p-4 mb-4 ${getSeverityColor(result.confidence)}`}>
      <div className="flex items-start gap-3">
        <div className="flex-shrink-0">
          {getSeverityIcon(result.confidence)}
        </div>
        
        <div className="flex-1 min-w-0">
          <h3 className="font-semibold mb-2">
            Content Moderation Alert
          </h3>
          
          {result.reason && (
            <p className="text-sm mb-3 opacity-90">
              {result.reason}
            </p>
          )}

          {result.flaggedWords && result.flaggedWords.length > 0 && (
            <div className="mb-3">
              <p className="text-sm font-medium mb-2">Flagged content:</p>
              <div className="flex flex-wrap gap-2">
                {result.flaggedWords.map((word, index) => (
                  <span 
                    key={index}
                    className="px-2 py-1 bg-white/10 rounded text-xs font-mono"
                  >
                    {word}
                  </span>
                ))}
              </div>
            </div>
          )}

          {result.suggestions && result.suggestions.length > 0 && (
            <div className="mb-3">
              <p className="text-sm font-medium mb-2">Suggestions:</p>
              <ul className="text-sm space-y-1">
                {result.suggestions.map((suggestion, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <span className="text-xs mt-1">•</span>
                    <span className="opacity-90">{suggestion}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="flex items-center gap-2 text-xs opacity-75">
            <span>Confidence: {Math.round(result.confidence * 100)}%</span>
            <span>•</span>
            <span>Review required</span>
          </div>
        </div>

        {showActions && (
          <div className="flex-shrink-0 flex gap-2">
            {onApprove && (
              <button
                onClick={onApprove}
                className="p-1 rounded hover:bg-white/10 transition-colors"
                title="Approve anyway"
              >
                <CheckCircle className="w-4 h-4" />
              </button>
            )}
            {onDismiss && (
              <button
                onClick={onDismiss}
                className="p-1 rounded hover:bg-white/10 transition-colors"
                title="Dismiss"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Hook for content moderation
export function useContentModeration() {
  const [isModerating, setIsModerating] = React.useState(false);
  const [moderationResult, setModerationResult] = React.useState<ModerationResult | null>(null);

  const moderateContent = async (content: string, title?: string) => {
    setIsModerating(true);
    try {
      // Import the moderation function dynamically to avoid SSR issues
      const { contentModerator } = await import('@/lib/contentModeration');
      const result = contentModerator.moderateText(content, title);
      setModerationResult(result);
      return result;
    } catch (error) {
      console.error('Error moderating content:', error);
      // Return a safe default
      const safeResult: ModerationResult = {
        isApproved: true,
        confidence: 0.5
      };
      setModerationResult(safeResult);
      return safeResult;
    } finally {
      setIsModerating(false);
    }
  };

  const clearResult = () => {
    setModerationResult(null);
  };

  return {
    isModerating,
    moderationResult,
    moderateContent,
    clearResult
  };
}
