'use client';

import { useState, useEffect } from 'react';
import { MessageCircle, Users, Clock, ChevronRight } from 'lucide-react';
import { SportChatRoom, SportChatMessage, SportType } from '@/lib/types';
import SportChatWindow from '@/components/SportChatWindow';
import { 
  getChatRooms, 
  subscribeToChatRooms, 
  subscribeToMessages, 
  sendMessage as sendRealtimeMessage,
  updateParticipantCount,
  initializeDefaultChatRooms,
  RealtimeMessage,
  RealtimeChatRoom
} from '@/lib/firebase/realtimeDatabase';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToastHelpers } from './ToastManager';
import LoadingSpinner from './LoadingSpinner';

export default function SportChatPage() {
  const { user } = useAuth();
  const { success, error: showError, info } = useToastHelpers();
  const [selectedSport, setSelectedSport] = useState<SportType>('general');
  const [chatRooms, setChatRooms] = useState<SportChatRoom[]>([]);
  const [isMobile, setIsMobile] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  // Initialize chat rooms and set up real-time listeners
  useEffect(() => {
    let unsubscribeRooms: (() => void) | null = null;

    const initializeChat = async () => {
      try {
        console.log('SportChatPage: Starting chat initialization...');
        setLoading(true);
        setError(null);

        // Add timeout to prevent hanging
        const timeoutPromise = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('Chat initialization timeout')), 30000);
        });

        // Initialize default chat rooms if they don't exist
        console.log('SportChatPage: Initializing default chat rooms...');
        await Promise.race([initializeDefaultChatRooms(), timeoutPromise]);
        console.log('SportChatPage: Default chat rooms initialized');

        // Set up real-time listener for chat rooms
        console.log('SportChatPage: Setting up chat rooms listener...');
        unsubscribeRooms = subscribeToChatRooms((rooms: RealtimeChatRoom[]) => {
          console.log('SportChatPage: Received chat rooms:', rooms);
          const convertedRooms: SportChatRoom[] = rooms.map(room => ({
            id: room.id,
            sport: room.sport as SportType,
            name: room.name,
            description: room.description,
            icon: room.icon,
            messages: [], // Messages will be loaded separately
            participantCount: room.participantCount,
            isActive: room.isActive,
            lastMessage: room.lastMessage ? {
              id: room.lastMessage.id,
              content: room.lastMessage.content,
              sender: room.lastMessage.sender,
              timestamp: new Date(room.lastMessage.timestamp).toISOString(),
              type: room.lastMessage.type,
              sport: room.lastMessage.sport,
              userId: room.lastMessage.userId,
              userName: room.lastMessage.userName,
              userAvatar: room.lastMessage.userAvatar
            } : undefined
          }));
          
          console.log('SportChatPage: Converted rooms:', convertedRooms);
          setChatRooms(convertedRooms);
          setLoading(false);
          success('Chat loaded successfully', 'Welcome to Sports Chat!');
        });
      } catch (err) {
        console.error('SportChatPage: Error initializing chat:', err);
        const errorMessage = 'Failed to load chat rooms. Please try again.';
        setError(errorMessage);
        setLoading(false);
        showError('Connection Error', errorMessage);
      }
    };

    initializeChat();

    return () => {
      if (unsubscribeRooms) {
        unsubscribeRooms();
      }
    };
  }, []);

  const handleSendMessage = async (content: string) => {
    if (!user) {
      showError('Authentication Required', 'You must be logged in to send messages');
      return;
    }

    try {
      const selectedRoom = chatRooms.find(room => room.sport === selectedSport);
      if (!selectedRoom) {
        showError('Room Not Found', 'Selected room not found');
        return;
      }

      const messageData: Omit<RealtimeMessage, 'id' | 'timestamp'> = {
        content,
        sender: 'user',
        type: 'text',
        sport: selectedSport,
        userId: user.uid,
        userName: user.displayName || 'Anonymous',
        userAvatar: user.photoURL || '/default-avatar.png'
      };

      await sendRealtimeMessage(selectedRoom.id, messageData);
      info('Message sent', 'Your message has been delivered');
    } catch (err) {
      console.error('Error sending message:', err);
      showError('Send Failed', 'Failed to send message. Please try again.');
    }
  };

  const selectedRoom = chatRooms.find(room => room.sport === selectedSport);

  // Loading state
  if (loading) {
    return (
      <div className="flex h-screen bg-[#0A0A14] items-center justify-center">
        <LoadingSpinner size="lg" text="Loading chat rooms..." />
      </div>
    );
  }

  // Show fallback if no chat rooms are loaded after timeout
  if (chatRooms.length === 0 && !loading && !error) {
    return (
      <div className="flex h-screen bg-[#0A0A14] items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-white font-bold text-2xl">💬</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-4">Chat Loading</h1>
          <p className="text-white/70 mb-6">Setting up your chat experience...</p>
          <button 
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-violet-600 hover:bg-violet-700 text-white rounded-lg font-semibold transition-colors"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex h-screen bg-[#0A0A14] items-center justify-center">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="w-16 h-16 bg-red-500/20 rounded-full flex items-center justify-center mx-auto mb-6">
            <MessageCircle className="w-8 h-8 text-red-400" />
          </div>
          <h3 className="text-xl font-semibold text-white mb-2">Error Loading Chat</h3>
          <p className="text-slate-400 mb-6">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white py-2 px-6 rounded-lg font-semibold hover:from-violet-500 hover:to-fuchsia-500 transition-all duration-200"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-[#0A0A14]">
      {/* Sport Selection Sidebar */}
      <div className={`${isMobile ? (selectedSport ? 'hidden' : 'flex') : 'flex'} flex-col w-80 bg-black/20 backdrop-blur-sm border-r border-white/10`}>
        <div className="p-6 border-b border-white/10">
          <h1 className="text-2xl font-bold text-white mb-2">Sports Chat</h1>
          <p className="text-slate-400 text-sm">Choose a sport to start chatting</p>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-2">
          {chatRooms.map((room) => (
            <button
              key={room.id}
              onClick={() => setSelectedSport(room.sport as SportType)}
              className={`w-full p-4 rounded-xl text-left transition-all duration-200 ${
                selectedSport === room.sport
                  ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white shadow-lg'
                  : 'bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="text-2xl">{room.icon}</div>
                  <div>
                    <h3 className="font-semibold">{room.name}</h3>
                    <p className="text-sm opacity-80">{room.description}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-1 text-xs">
                    <Users className="w-3 h-3" />
                    <span>{room.participantCount}</span>
                  </div>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
              
              {room.lastMessage && (
                <div className="mt-2 text-xs opacity-70 truncate">
                  {room.lastMessage.sender === 'ai' ? 'AI: ' : `${room.lastMessage.userName}: `}
                  {room.lastMessage.content.substring(0, 50)}...
                </div>
              )}
            </button>
          ))}
        </div>

        <div className="p-4 border-t border-white/10">
          <div className="flex items-center gap-2 text-slate-400 text-sm">
            <MessageCircle className="w-4 h-4" />
            <span>All chats are moderated</span>
          </div>
        </div>
      </div>

      {/* Chat Window */}
      <div className={`${isMobile ? (selectedSport ? 'flex' : 'hidden') : 'flex'} flex-1 flex-col`}>
        {selectedRoom ? (
          <SportChatWindow
            room={selectedRoom}
            onSendMessage={handleSendMessage}
            onBack={() => setSelectedSport('general')}
            isMobile={isMobile}
          />
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              <MessageCircle className="w-16 h-16 text-slate-400 mx-auto mb-4" />
              <h3 className="text-xl font-semibold text-white mb-2">Select a Sport</h3>
              <p className="text-slate-400">Choose a sport from the sidebar to start chatting</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
