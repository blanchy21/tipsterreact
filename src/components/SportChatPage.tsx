'use client';

import { useState, useEffect } from 'react';
import { MessageCircle, Users, Clock, ChevronRight } from 'lucide-react';
import { SportChatRoom, SportChatMessage, SportType } from '@/lib/types';
import SportChatWindow from './SportChatWindow';

const sportChatRooms: SportChatRoom[] = [
  {
    id: 'general',
    sport: 'general',
    name: 'General Sports Chat',
    description: 'Discuss all sports and general topics',
    icon: '🏆',
    messages: [],
    participantCount: 1247,
    isActive: true
  },
  {
    id: 'football',
    sport: 'football',
    name: 'Football Chat',
    description: 'Premier League, Champions League, and more',
    icon: '⚽',
    messages: [],
    participantCount: 892,
    isActive: true
  },
  {
    id: 'horse-racing',
    sport: 'horse-racing',
    name: 'Horse Racing Chat',
    description: 'Racing tips, form analysis, and betting insights',
    icon: '🐎',
    messages: [],
    participantCount: 456,
    isActive: true
  },
  {
    id: 'golf',
    sport: 'golf',
    name: 'Golf Chat',
    description: 'Tournaments, course analysis, and equipment',
    icon: '⛳',
    messages: [],
    participantCount: 234,
    isActive: true
  }
];

// Sample messages for each sport
const sampleMessages: Record<SportType, SportChatMessage[]> = {
  general: [
    {
      id: '1',
      content: "Welcome to the General Sports Chat! 🏆\n\nThis is where we discuss all sports, share insights, and connect with fellow sports enthusiasts. Feel free to ask about any sport or share your thoughts!",
      sender: 'ai',
      timestamp: new Date().toISOString(),
      type: 'text',
      sport: 'general'
    }
  ],
  football: [
    {
      id: '1',
      content: "Welcome to Football Chat! ⚽\n\nDiscuss Premier League, Champions League, transfers, tactics, and everything football-related. Share your predictions and analysis!",
      sender: 'ai',
      timestamp: new Date().toISOString(),
      type: 'text',
      sport: 'football'
    },
    {
      id: '2',
      content: "Arsenal's form has been incredible this season! What do you think about their chances in the Champions League?",
      sender: 'user',
      timestamp: new Date(Date.now() - 300000).toISOString(),
      type: 'text',
      sport: 'football',
      userId: 'user1',
      userName: 'FootballFan',
      userAvatar: '/default-avatar.png'
    }
  ],
  'horse-racing': [
    {
      id: '1',
      content: "Welcome to Horse Racing Chat! 🐎\n\nShare your racing tips, form analysis, and betting insights. Discuss upcoming races, jockeys, and track conditions!",
      sender: 'ai',
      timestamp: new Date().toISOString(),
      type: 'text',
      sport: 'horse-racing'
    },
    {
      id: '2',
      content: "Cheltenham Festival is coming up! Any early tips for the Gold Cup?",
      sender: 'user',
      timestamp: new Date(Date.now() - 600000).toISOString(),
      type: 'text',
      sport: 'horse-racing',
      userId: 'user2',
      userName: 'RacingExpert',
      userAvatar: '/default-avatar.png'
    }
  ],
  golf: [
    {
      id: '1',
      content: "Welcome to Golf Chat! ⛳\n\nDiscuss tournaments, course analysis, equipment, and share your golfing experiences. From PGA Tour to local courses!",
      sender: 'ai',
      timestamp: new Date().toISOString(),
      type: 'text',
      sport: 'golf'
    },
    {
      id: '2',
      content: "The Masters is just around the corner! Who's your pick for the green jacket this year?",
      sender: 'user',
      timestamp: new Date(Date.now() - 900000).toISOString(),
      type: 'text',
      sport: 'golf',
      userId: 'user3',
      userName: 'GolfPro',
      userAvatar: '/default-avatar.png'
    }
  ]
};

export default function SportChatPage() {
  const [selectedSport, setSelectedSport] = useState<SportType>('general');
  const [chatRooms, setChatRooms] = useState<SportChatRoom[]>(sportChatRooms);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };
    
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    // Initialize sample messages for each chat room
    setChatRooms(prev => prev.map(room => ({
      ...room,
      messages: sampleMessages[room.sport as SportType] || [],
      lastMessage: sampleMessages[room.sport as SportType]?.[sampleMessages[room.sport as SportType].length - 1]
    })));
  }, []);

  const handleSendMessage = (content: string) => {
    const newMessage: SportChatMessage = {
      id: Date.now().toString(),
      content,
      sender: 'user',
      timestamp: new Date().toISOString(),
      type: 'text',
      sport: selectedSport,
      userId: 'current-user',
      userName: 'You',
      userAvatar: '/default-avatar.png'
    };

    setChatRooms(prev => prev.map(room => 
      room.sport === selectedSport 
        ? { 
            ...room, 
            messages: [...room.messages, newMessage],
            lastMessage: newMessage
          }
        : room
    ));
  };

  const selectedRoom = chatRooms.find(room => room.sport === selectedSport);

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
