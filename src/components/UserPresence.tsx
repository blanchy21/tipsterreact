'use client';

import React, { useState, useEffect } from 'react';
import { Users, Circle } from 'lucide-react';
import { subscribeToUserPresence } from '@/lib/firebase/realtimeDatabase';

interface UserPresenceProps {
  roomId: string;
  maxDisplay?: number;
}

interface PresenceUser {
  userId: string;
  userName: string;
  joinedAt: number;
  lastSeen: number;
}

const UserPresence: React.FC<UserPresenceProps> = ({ 
  roomId, 
  maxDisplay = 5 
}) => {
  const [users, setUsers] = useState<PresenceUser[]>([]);
  const [isOnline, setIsOnline] = useState(false);

  useEffect(() => {
    const unsubscribe = subscribeToUserPresence(roomId, (presenceUsers) => {
      setUsers(presenceUsers);
      
      // Check if any user was active in the last 5 minutes
      const now = Date.now();
      const fiveMinutesAgo = now - (5 * 60 * 1000);
      const hasActiveUsers = presenceUsers.some(user => user.lastSeen > fiveMinutesAgo);
      setIsOnline(hasActiveUsers);
    });

    return unsubscribe;
  }, [roomId]);

  const getStatusColor = (lastSeen: number) => {
    const now = Date.now();
    const oneMinuteAgo = now - (60 * 1000);
    const fiveMinutesAgo = now - (5 * 60 * 1000);
    
    if (lastSeen > oneMinuteAgo) return 'text-green-400'; // Online
    if (lastSeen > fiveMinutesAgo) return 'text-yellow-400'; // Away
    return 'text-slate-400'; // Offline
  };

  const getStatusText = (lastSeen: number) => {
    const now = Date.now();
    const oneMinuteAgo = now - (60 * 1000);
    const fiveMinutesAgo = now - (5 * 60 * 1000);
    
    if (lastSeen > oneMinuteAgo) return 'Online';
    if (lastSeen > fiveMinutesAgo) return 'Away';
    return 'Offline';
  };

  const displayedUsers = users.slice(0, maxDisplay);
  const remainingCount = Math.max(0, users.length - maxDisplay);

  if (users.length === 0) {
    return (
      <div className="flex items-center gap-2 text-slate-400">
        <Circle className="w-3 h-3 text-slate-500" />
        <span className="text-sm">No one here</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2">
      <div className="flex items-center gap-1">
        <Circle className={`w-3 h-3 ${isOnline ? 'text-green-400' : 'text-slate-500'}`} />
        <span className="text-sm text-slate-400">
          {users.length} {users.length === 1 ? 'person' : 'people'} online
        </span>
      </div>

      <div className="flex items-center gap-1">
        {displayedUsers.map((user, index) => (
          <div
            key={user.userId}
            className="relative group"
            title={`${user.userName} - ${getStatusText(user.lastSeen)}`}
          >
            <div className="w-6 h-6 rounded-full bg-gradient-to-r from-violet-500 to-fuchsia-500 flex items-center justify-center text-white text-xs font-semibold">
              {user.userName.charAt(0).toUpperCase()}
            </div>
            <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-slate-900 ${getStatusColor(user.lastSeen)}`}>
              <Circle className="w-full h-full fill-current" />
            </div>
          </div>
        ))}
        
        {remainingCount > 0 && (
          <div className="w-6 h-6 rounded-full bg-slate-600 flex items-center justify-center text-white text-xs font-semibold">
            +{remainingCount}
          </div>
        )}
      </div>
    </div>
  );
};

export default UserPresence;
