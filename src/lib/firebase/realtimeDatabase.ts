import { getDatabase, ref, push, onValue, off, set, remove, query, orderByChild, limitToLast, serverTimestamp } from 'firebase/database';
import { app } from './firebase';

// Initialize Realtime Database
let realtimeDb: any = null;

try {
  if (app) {
    realtimeDb = getDatabase(app);
    console.log('Firebase Realtime Database initialized successfully');
  } else {
    console.warn('Firebase app not available, Realtime Database disabled');
  }
} catch (error) {
  console.error('Failed to initialize Firebase Realtime Database:', error);
  realtimeDb = null;
}

export interface RealtimeMessage {
  id: string;
  content: string;
  sender: 'user' | 'ai';
  timestamp: number;
  type: 'text' | 'image' | 'file';
  sport: string;
  userId?: string;
  userName?: string;
  userAvatar?: string;
  reactions?: { [emoji: string]: string[] }; // emoji -> array of user IDs
}

export interface RealtimeChatRoom {
  id: string;
  sport: string;
  name: string;
  description: string;
  icon: string;
  participantCount: number;
  isActive: boolean;
  lastMessage?: RealtimeMessage;
}

// Chat room management
export const createChatRoom = async (roomData: Omit<RealtimeChatRoom, 'id'>): Promise<string> => {
  if (!realtimeDb) {
    throw new Error('Firebase Realtime Database not available');
  }

  const roomsRef = ref(realtimeDb, 'chatRooms');
  const newRoomRef = push(roomsRef);
  await set(newRoomRef, {
    ...roomData,
    id: newRoomRef.key,
    createdAt: serverTimestamp()
  });
  
  return newRoomRef.key!;
};

export const getChatRooms = async (): Promise<RealtimeChatRoom[]> => {
  if (!realtimeDb) {
    console.warn('Firebase Realtime Database not available');
    return [];
  }

  try {
    console.log('getChatRooms: Starting to fetch rooms...');
    const roomsRef = ref(realtimeDb, 'chatRooms');
    
    // Add timeout to prevent hanging
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('getChatRooms timeout')), 15000);
    });
    
    const snapshot = await Promise.race([
      new Promise((resolve, reject) => {
        onValue(roomsRef, (snapshot) => {
          resolve(snapshot);
          off(roomsRef);
        }, { onlyOnce: true });
      }),
      timeoutPromise
    ]);
    
    console.log('getChatRooms: Snapshot received');

    if (snapshot && typeof snapshot === 'object' && 'val' in snapshot) {
      const data = (snapshot as any).val();
      if (data) {
        return Object.values(data) as RealtimeChatRoom[];
      }
    }
    return [];
  } catch (error) {
    console.error('Error getting chat rooms:', error);
    return [];
  }
};

// Message management
export const sendMessage = async (roomId: string, messageData: Omit<RealtimeMessage, 'id' | 'timestamp'>): Promise<string> => {
  if (!realtimeDb) {
    throw new Error('Firebase Realtime Database not available');
  }

  const messagesRef = ref(realtimeDb, `chatRooms/${roomId}/messages`);
  const newMessageRef = push(messagesRef);
  
  const message: RealtimeMessage = {
    ...messageData,
    id: newMessageRef.key!,
    timestamp: Date.now()
  };

  await set(newMessageRef, message);
  
  // Update room's last message
  const roomRef = ref(realtimeDb, `chatRooms/${roomId}`);
  await set(ref(realtimeDb, `chatRooms/${roomId}/lastMessage`), message);
  
  return newMessageRef.key!;
};

export const getMessages = async (roomId: string, limit: number = 50): Promise<RealtimeMessage[]> => {
  if (!realtimeDb) {
    console.warn('Firebase Realtime Database not available');
    return [];
  }

  try {
    const messagesRef = ref(realtimeDb, `chatRooms/${roomId}/messages`);
    const messagesQuery = query(messagesRef, orderByChild('timestamp'), limitToLast(limit));
    
    const snapshot = await new Promise((resolve, reject) => {
      onValue(messagesQuery, (snapshot) => {
        resolve(snapshot);
        off(messagesQuery);
      }, { onlyOnce: true });
    });

    if (snapshot && typeof snapshot === 'object' && 'val' in snapshot) {
      const data = (snapshot as any).val();
      if (data) {
        return Object.values(data).sort((a: any, b: any) => a.timestamp - b.timestamp) as RealtimeMessage[];
      }
    }
    return [];
  } catch (error) {
    console.error('Error getting messages:', error);
    return [];
  }
};

// Real-time message listening with pagination support
export const subscribeToMessages = (
  roomId: string, 
  callback: (messages: RealtimeMessage[]) => void,
  limit: number = 50
): (() => void) => {
  if (!realtimeDb) {
    console.warn('Firebase Realtime Database not available');
    return () => {};
  }

  const messagesRef = ref(realtimeDb, `chatRooms/${roomId}/messages`);
  const messagesQuery = query(messagesRef, orderByChild('timestamp'), limitToLast(limit));

  const unsubscribe = onValue(messagesQuery, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.val();
      const messages = Object.values(data).sort((a: any, b: any) => a.timestamp - b.timestamp) as RealtimeMessage[];
      callback(messages);
    } else {
      callback([]);
    }
  });

  return unsubscribe;
};

// Load more messages for pagination
export const loadMoreMessages = async (
  roomId: string, 
  lastMessageTimestamp: number, 
  limit: number = 20
): Promise<RealtimeMessage[]> => {
  if (!realtimeDb) {
    console.warn('Firebase Realtime Database not available');
    return [];
  }

  try {
    const messagesRef = ref(realtimeDb, `chatRooms/${roomId}/messages`);
    const messagesQuery = query(
      messagesRef, 
      orderByChild('timestamp'), 
      limitToLast(limit)
    );
    
    const snapshot = await new Promise((resolve, reject) => {
      onValue(messagesQuery, (snapshot) => {
        resolve(snapshot);
        off(messagesQuery);
      }, { onlyOnce: true });
    });

    if (snapshot && typeof snapshot === 'object' && 'val' in snapshot) {
      const data = (snapshot as any).val();
      if (data) {
        const messages = Object.values(data)
          .filter((msg: any) => msg.timestamp < lastMessageTimestamp)
          .sort((a: any, b: any) => a.timestamp - b.timestamp) as RealtimeMessage[];
        return messages;
      }
    }
    return [];
  } catch (error) {
    console.error('Error loading more messages:', error);
    return [];
  }
};

// Real-time room updates
export const subscribeToChatRooms = (callback: (rooms: RealtimeChatRoom[]) => void): (() => void) => {
  if (!realtimeDb) {
    console.warn('Firebase Realtime Database not available');
    return () => {};
  }

  const roomsRef = ref(realtimeDb, 'chatRooms');
  
  const unsubscribe = onValue(roomsRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.val();
      const rooms = Object.values(data) as RealtimeChatRoom[];
      callback(rooms);
    } else {
      callback([]);
    }
  });

  return unsubscribe;
};

// Initialize default chat rooms if they don't exist
export const initializeDefaultChatRooms = async (): Promise<void> => {
  if (!realtimeDb) {
    console.warn('Firebase Realtime Database not available');
    return;
  }

  try {
    console.log('initializeDefaultChatRooms: Checking existing rooms...');
    const rooms = await getChatRooms();
    console.log('initializeDefaultChatRooms: Found existing rooms:', rooms.length);
    console.log('initializeDefaultChatRooms: Rooms data:', rooms);
    if (rooms.length === 0) {
      console.log('initializeDefaultChatRooms: No rooms found, creating default rooms...');
      const defaultRooms: Omit<RealtimeChatRoom, 'id'>[] = [
        {
          sport: 'general',
          name: 'General Sports Chat',
          description: 'Discuss all sports and general topics',
          icon: '🏆',
          participantCount: 0,
          isActive: true
        },
        {
          sport: 'football',
          name: 'Football Chat',
          description: 'Premier League, Champions League, and more',
          icon: '⚽',
          participantCount: 0,
          isActive: true
        },
        {
          sport: 'horse-racing',
          name: 'Horse Racing Chat',
          description: 'Racing tips, form analysis, and betting insights',
          icon: '🐎',
          participantCount: 0,
          isActive: true
        },
        {
          sport: 'golf',
          name: 'Golf Chat',
          description: 'Tournaments, course analysis, and equipment',
          icon: '⛳',
          participantCount: 0,
          isActive: true
        }
      ];

      const createdRoomIds: string[] = [];
      for (const room of defaultRooms) {
        const roomId = await createChatRoom(room);
        createdRoomIds.push(roomId);
      }

      // Add welcome messages to each room
      for (let i = 0; i < defaultRooms.length; i++) {
        const room = defaultRooms[i];
        const roomId = createdRoomIds[i];
        await sendMessage(roomId, {
          content: `Welcome to ${room.name}! ${room.description}`,
          sender: 'ai',
          type: 'text',
          sport: room.sport
        });
      }
      console.log('initializeDefaultChatRooms: Default rooms created successfully');
    } else {
      console.log('initializeDefaultChatRooms: Rooms already exist, skipping creation');
    }
  } catch (error) {
    console.error('Error initializing default chat rooms:', error);
  }
};

// Update participant count
export const updateParticipantCount = async (roomId: string, delta: number): Promise<void> => {
  if (!realtimeDb) {
    console.warn('Firebase Realtime Database not available');
    return;
  }

  try {
    const roomRef = ref(realtimeDb, `chatRooms/${roomId}/participantCount`);
    const snapshot = await new Promise((resolve, reject) => {
      onValue(roomRef, (snapshot) => {
        resolve(snapshot);
        off(roomRef);
      }, { onlyOnce: true });
    });

    if (snapshot && typeof snapshot === 'object' && 'val' in snapshot) {
      const currentCount = (snapshot as any).val() || 0;
      await set(roomRef, Math.max(0, currentCount + delta));
    }
  } catch (error) {
    console.error('Error updating participant count:', error);
  }
};

// User presence management
export const joinChatRoom = async (roomId: string, userId: string, userName: string): Promise<void> => {
  if (!realtimeDb) {
    console.warn('Firebase Realtime Database not available');
    return;
  }

  try {
    const presenceRef = ref(realtimeDb, `chatRooms/${roomId}/presence/${userId}`);
    await set(presenceRef, {
      userId,
      userName,
      joinedAt: Date.now(),
      lastSeen: Date.now()
    });

    // Update participant count
    await updateParticipantCount(roomId, 1);
  } catch (error) {
    console.error('Error joining chat room:', error);
  }
};

export const leaveChatRoom = async (roomId: string, userId: string): Promise<void> => {
  if (!realtimeDb) {
    console.warn('Firebase Realtime Database not available');
    return;
  }

  try {
    const presenceRef = ref(realtimeDb, `chatRooms/${roomId}/presence/${userId}`);
    await remove(presenceRef);

    // Update participant count
    await updateParticipantCount(roomId, -1);
  } catch (error) {
    console.error('Error leaving chat room:', error);
  }
};

export const updateUserPresence = async (roomId: string, userId: string): Promise<void> => {
  if (!realtimeDb) {
    console.warn('Firebase Realtime Database not available');
    return;
  }

  try {
    const presenceRef = ref(realtimeDb, `chatRooms/${roomId}/presence/${userId}/lastSeen`);
    await set(presenceRef, Date.now());
  } catch (error) {
    console.error('Error updating user presence:', error);
  }
};

// Subscribe to user presence in a room
export const subscribeToUserPresence = (
  roomId: string,
  callback: (users: { userId: string; userName: string; joinedAt: number; lastSeen: number }[]) => void
): (() => void) => {
  if (!realtimeDb) {
    console.warn('Firebase Realtime Database not available');
    return () => {};
  }

  const presenceRef = ref(realtimeDb, `chatRooms/${roomId}/presence`);
  
  const unsubscribe = onValue(presenceRef, (snapshot) => {
    if (snapshot.exists()) {
      const data = snapshot.val();
      const users = Object.values(data) as { userId: string; userName: string; joinedAt: number; lastSeen: number }[];
      callback(users);
    } else {
      callback([]);
    }
  });

  return unsubscribe;
};

// Message reactions
export const addMessageReaction = async (
  roomId: string, 
  messageId: string, 
  emoji: string, 
  userId: string
): Promise<void> => {
  if (!realtimeDb) {
    console.warn('Firebase Realtime Database not available');
    return;
  }

  try {
    const reactionRef = ref(realtimeDb, `chatRooms/${roomId}/messages/${messageId}/reactions/${emoji}`);
    const snapshot = await new Promise((resolve, reject) => {
      onValue(reactionRef, (snapshot) => {
        resolve(snapshot);
        off(reactionRef);
      }, { onlyOnce: true });
    });

    if (snapshot && typeof snapshot === 'object' && 'val' in snapshot) {
      const currentUsers = (snapshot as any).val() || [];
      if (!currentUsers.includes(userId)) {
        await set(reactionRef, [...currentUsers, userId]);
      }
    } else {
      await set(reactionRef, [userId]);
    }
  } catch (error) {
    console.error('Error adding message reaction:', error);
  }
};

export const removeMessageReaction = async (
  roomId: string, 
  messageId: string, 
  emoji: string, 
  userId: string
): Promise<void> => {
  if (!realtimeDb) {
    console.warn('Firebase Realtime Database not available');
    return;
  }

  try {
    const reactionRef = ref(realtimeDb, `chatRooms/${roomId}/messages/${messageId}/reactions/${emoji}`);
    const snapshot = await new Promise((resolve, reject) => {
      onValue(reactionRef, (snapshot) => {
        resolve(snapshot);
        off(reactionRef);
      }, { onlyOnce: true });
    });

    if (snapshot && typeof snapshot === 'object' && 'val' in snapshot) {
      const currentUsers = (snapshot as any).val() || [];
      const updatedUsers = currentUsers.filter((id: string) => id !== userId);
      
      if (updatedUsers.length === 0) {
        await remove(reactionRef);
      } else {
        await set(reactionRef, updatedUsers);
      }
    }
  } catch (error) {
    console.error('Error removing message reaction:', error);
  }
};

export const toggleMessageReaction = async (
  roomId: string, 
  messageId: string, 
  emoji: string, 
  userId: string
): Promise<void> => {
  if (!realtimeDb) {
    console.warn('Firebase Realtime Database not available');
    return;
  }

  try {
    const reactionRef = ref(realtimeDb, `chatRooms/${roomId}/messages/${messageId}/reactions/${emoji}`);
    const snapshot = await new Promise((resolve, reject) => {
      onValue(reactionRef, (snapshot) => {
        resolve(snapshot);
        off(reactionRef);
      }, { onlyOnce: true });
    });

    if (snapshot && typeof snapshot === 'object' && 'val' in snapshot) {
      const currentUsers = (snapshot as any).val() || [];
      if (currentUsers.includes(userId)) {
        await removeMessageReaction(roomId, messageId, emoji, userId);
      } else {
        await addMessageReaction(roomId, messageId, emoji, userId);
      }
    } else {
      await addMessageReaction(roomId, messageId, emoji, userId);
    }
  } catch (error) {
    console.error('Error toggling message reaction:', error);
  }
};

// Content moderation and reporting
export interface ReportData {
  id: string;
  reporterId: string;
  reporterName: string;
  messageId: string;
  roomId: string;
  type: 'spam' | 'harassment' | 'inappropriate' | 'off_topic' | 'other';
  reason: string;
  timestamp: number;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  adminNotes?: string;
}

export const reportMessage = async (
  roomId: string,
  messageId: string,
  reporterId: string,
  reporterName: string,
  reportType: string,
  reason: string
): Promise<string> => {
  if (!realtimeDb) {
    throw new Error('Firebase Realtime Database not available');
  }

  try {
    const reportsRef = ref(realtimeDb, 'reports');
    const newReportRef = push(reportsRef);
    
    const reportData: ReportData = {
      id: newReportRef.key!,
      reporterId,
      reporterName,
      messageId,
      roomId,
      type: reportType as any,
      reason,
      timestamp: Date.now(),
      status: 'pending'
    };

    await set(newReportRef, reportData);
    return newReportRef.key!;
  } catch (error) {
    console.error('Error reporting message:', error);
    throw error;
  }
};

export const getReports = async (): Promise<ReportData[]> => {
  if (!realtimeDb) {
    console.warn('Firebase Realtime Database not available');
    return [];
  }

  try {
    const reportsRef = ref(realtimeDb, 'reports');
    const snapshot = await new Promise((resolve, reject) => {
      onValue(reportsRef, (snapshot) => {
        resolve(snapshot);
        off(reportsRef);
      }, { onlyOnce: true });
    });

    if (snapshot && typeof snapshot === 'object' && 'val' in snapshot) {
      const data = (snapshot as any).val();
      if (data) {
        return Object.values(data) as ReportData[];
      }
    }
    return [];
  } catch (error) {
    console.error('Error getting reports:', error);
    return [];
  }
};

export const updateReportStatus = async (
  reportId: string,
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed',
  adminNotes?: string
): Promise<void> => {
  if (!realtimeDb) {
    throw new Error('Firebase Realtime Database not available');
  }

  try {
    const reportRef = ref(realtimeDb, `reports/${reportId}`);
    await set(reportRef, {
      status,
      adminNotes,
      updatedAt: Date.now()
    });
  } catch (error) {
    console.error('Error updating report status:', error);
    throw error;
  }
};

export const deleteMessage = async (roomId: string, messageId: string): Promise<void> => {
  if (!realtimeDb) {
    throw new Error('Firebase Realtime Database not available');
  }

  try {
    const messageRef = ref(realtimeDb, `chatRooms/${roomId}/messages/${messageId}`);
    await remove(messageRef);
  } catch (error) {
    console.error('Error deleting message:', error);
    throw error;
  }
};

// Message search functionality
export interface SearchFilters {
  query?: string;
  sender?: 'user' | 'ai' | 'all';
  dateFrom?: number;
  dateTo?: number;
  userId?: string;
  messageType?: 'text' | 'image' | 'file' | 'all';
}

export interface SearchResult {
  message: RealtimeMessage;
  roomId: string;
  roomName: string;
  highlights: string[];
}

export const searchMessages = async (
  roomId: string,
  filters: SearchFilters,
  limit: number = 50
): Promise<SearchResult[]> => {
  if (!realtimeDb) {
    console.warn('Firebase Realtime Database not available');
    return [];
  }

  try {
    const messagesRef = ref(realtimeDb, `chatRooms/${roomId}/messages`);
    const snapshot = await new Promise((resolve, reject) => {
      onValue(messagesRef, (snapshot) => {
        resolve(snapshot);
        off(messagesRef);
      }, { onlyOnce: true });
    });

    if (!snapshot || typeof snapshot !== 'object' || !('val' in snapshot)) {
      return [];
    }

    const data = (snapshot as any).val();
    if (!data) return [];

    let messages = Object.values(data) as RealtimeMessage[];

    // Apply filters
    if (filters.sender && filters.sender !== 'all') {
      messages = messages.filter(msg => msg.sender === filters.sender);
    }

    if (filters.userId) {
      messages = messages.filter(msg => msg.userId === filters.userId);
    }

    if (filters.messageType && filters.messageType !== 'all') {
      messages = messages.filter(msg => msg.type === filters.messageType);
    }

    if (filters.dateFrom) {
      messages = messages.filter(msg => msg.timestamp >= filters.dateFrom!);
    }

    if (filters.dateTo) {
      messages = messages.filter(msg => msg.timestamp <= filters.dateTo!);
    }

    // Text search
    if (filters.query && filters.query.trim()) {
      const query = filters.query.toLowerCase();
      messages = messages.filter(msg => 
        msg.content.toLowerCase().includes(query)
      );
    }

    // Sort by timestamp (newest first)
    messages.sort((a, b) => b.timestamp - a.timestamp);

    // Limit results
    messages = messages.slice(0, limit);

    // Get room name
    const roomSnapshot = await new Promise((resolve, reject) => {
      const roomRef = ref(realtimeDb, `chatRooms/${roomId}`);
      onValue(roomRef, (snapshot) => {
        resolve(snapshot);
        off(roomRef);
      }, { onlyOnce: true });
    });

    let roomName = 'Unknown Room';
    if (roomSnapshot && typeof roomSnapshot === 'object' && 'val' in roomSnapshot) {
      const roomData = (roomSnapshot as any).val();
      if (roomData) {
        roomName = roomData.name || 'Unknown Room';
      }
    }

    // Generate highlights for search results
    const results: SearchResult[] = messages.map(message => {
      let highlights: string[] = [];
      
      if (filters.query && filters.query.trim()) {
        const query = filters.query.toLowerCase();
        const content = message.content.toLowerCase();
        const queryIndex = content.indexOf(query);
        
        if (queryIndex !== -1) {
          const start = Math.max(0, queryIndex - 20);
          const end = Math.min(content.length, queryIndex + query.length + 20);
          const highlight = message.content.substring(start, end);
          highlights.push(highlight);
        }
      }

      return {
        message,
        roomId,
        roomName,
        highlights
      };
    });

    return results;
  } catch (error) {
    console.error('Error searching messages:', error);
    return [];
  }
};

// Search across all rooms
export const searchAllMessages = async (
  filters: SearchFilters,
  limit: number = 100
): Promise<SearchResult[]> => {
  if (!realtimeDb) {
    console.warn('Firebase Realtime Database not available');
    return [];
  }

  try {
    // Get all chat rooms
    const roomsSnapshot = await new Promise((resolve, reject) => {
      const roomsRef = ref(realtimeDb, 'chatRooms');
      onValue(roomsRef, (snapshot) => {
        resolve(snapshot);
        off(roomsRef);
      }, { onlyOnce: true });
    });

    if (!roomsSnapshot || typeof roomsSnapshot !== 'object' || !('val' in roomsSnapshot)) {
      return [];
    }

    const roomsData = (roomsSnapshot as any).val();
    if (!roomsData) return [];

    const roomIds = Object.keys(roomsData);
    const allResults: SearchResult[] = [];

    // Search each room
    for (const roomId of roomIds) {
      const roomResults = await searchMessages(roomId, filters, limit);
      allResults.push(...roomResults);
    }

    // Sort all results by timestamp (newest first)
    allResults.sort((a, b) => b.message.timestamp - a.message.timestamp);

    // Limit total results
    return allResults.slice(0, limit);
  } catch (error) {
    console.error('Error searching all messages:', error);
    return [];
  }
};

// Get message statistics for search
export const getMessageStats = async (roomId: string): Promise<{
  totalMessages: number;
  userMessages: number;
  aiMessages: number;
  lastMessageTime: number;
  uniqueUsers: number;
}> => {
  if (!realtimeDb) {
    console.warn('Firebase Realtime Database not available');
    return {
      totalMessages: 0,
      userMessages: 0,
      aiMessages: 0,
      lastMessageTime: 0,
      uniqueUsers: 0
    };
  }

  try {
    const messagesRef = ref(realtimeDb, `chatRooms/${roomId}/messages`);
    const snapshot = await new Promise((resolve, reject) => {
      onValue(messagesRef, (snapshot) => {
        resolve(snapshot);
        off(messagesRef);
      }, { onlyOnce: true });
    });

    if (!snapshot || typeof snapshot !== 'object' || !('val' in snapshot)) {
      return {
        totalMessages: 0,
        userMessages: 0,
        aiMessages: 0,
        lastMessageTime: 0,
        uniqueUsers: 0
      };
    }

    const data = (snapshot as any).val();
    if (!data) {
      return {
        totalMessages: 0,
        userMessages: 0,
        aiMessages: 0,
        lastMessageTime: 0,
        uniqueUsers: 0
      };
    }

    const messages = Object.values(data) as RealtimeMessage[];
    const userMessages = messages.filter(msg => msg.sender === 'user').length;
    const aiMessages = messages.filter(msg => msg.sender === 'ai').length;
    const uniqueUsers = new Set(messages.map(msg => msg.userId).filter(Boolean)).size;
    const lastMessageTime = messages.length > 0 ? Math.max(...messages.map(msg => msg.timestamp)) : 0;

    return {
      totalMessages: messages.length,
      userMessages,
      aiMessages,
      lastMessageTime,
      uniqueUsers
    };
  } catch (error) {
    console.error('Error getting message stats:', error);
    return {
      totalMessages: 0,
      userMessages: 0,
      aiMessages: 0,
      lastMessageTime: 0,
      uniqueUsers: 0
    };
  }
};
