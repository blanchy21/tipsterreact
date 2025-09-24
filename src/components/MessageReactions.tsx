'use client';

import React, { useState } from 'react';
import { Smile, ThumbsUp, Heart, Laugh, Angry, Frown } from 'lucide-react';
import { toggleMessageReaction } from '@/lib/firebase/realtimeDatabase';
import { useAuth } from '@/lib/hooks/useAuth';

interface MessageReactionsProps {
  roomId: string;
  messageId: string;
  reactions?: { [emoji: string]: string[] };
  onReactionChange?: () => void;
}

const REACTION_EMOJIS = [
  { emoji: '👍', icon: ThumbsUp, label: 'Like' },
  { emoji: '❤️', icon: Heart, label: 'Love' },
  { emoji: '😂', icon: Laugh, label: 'Laugh' },
  { emoji: '😢', icon: Frown, label: 'Sad' },
  { emoji: '😡', icon: Angry, label: 'Angry' },
  { emoji: '😮', icon: Smile, label: 'Wow' }
];

const MessageReactions: React.FC<MessageReactionsProps> = ({
  roomId,
  messageId,
  reactions = {},
  onReactionChange
}) => {
  const { user } = useAuth();
  const [isHovered, setIsHovered] = useState(false);

  const handleReactionClick = async (emoji: string) => {
    if (!user) return;

    try {
      await toggleMessageReaction(roomId, messageId, emoji, user.uid);
      onReactionChange?.();
    } catch (error) {
      console.error('Error toggling reaction:', error);
    }
  };

  const hasUserReacted = (emoji: string) => {
    return user && reactions[emoji]?.includes(user.uid);
  };

  const getReactionCount = (emoji: string) => {
    return reactions[emoji]?.length || 0;
  };

  const hasAnyReactions = Object.keys(reactions).length > 0;

  if (!hasAnyReactions && !isHovered) {
    return (
      <button
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
        className="opacity-0 group-hover:opacity-100 transition-opacity duration-200 p-1 rounded-full hover:bg-white/10"
        title="Add reaction"
      >
        <Smile className="w-4 h-4 text-slate-400" />
      </button>
    );
  }

  return (
    <div
      className="flex items-center gap-1"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Show existing reactions */}
      {Object.entries(reactions).map(([emoji, userIds]) => {
        const count = userIds.length;
        const isUserReacted = hasUserReacted(emoji);
        
        if (count === 0) return null;

        return (
          <button
            key={emoji}
            onClick={() => handleReactionClick(emoji)}
            className={`
              flex items-center gap-1 px-2 py-1 rounded-full text-xs transition-all duration-200
              ${isUserReacted 
                ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30' 
                : 'bg-white/10 text-slate-300 hover:bg-white/20 border border-transparent hover:border-white/20'
              }
            `}
            title={`${count} reaction${count > 1 ? 's' : ''}`}
          >
            <span className="text-sm">{emoji}</span>
            <span className="font-medium">{count}</span>
          </button>
        );
      })}

      {/* Show add reaction button when hovered */}
      {isHovered && (
        <div className="flex items-center gap-1 ml-1">
          {REACTION_EMOJIS.map(({ emoji, icon: Icon, label }) => (
            <button
              key={emoji}
              onClick={() => handleReactionClick(emoji)}
              className="p-1 rounded-full hover:bg-white/20 transition-colors duration-200"
              title={label}
            >
              <Icon className="w-4 h-4 text-slate-400 hover:text-white" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

export default MessageReactions;
