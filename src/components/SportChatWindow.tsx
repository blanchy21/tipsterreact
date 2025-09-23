'use client';

import { useState, useRef, useEffect } from 'react';
import { Send, Bot, User, ArrowLeft, Users, Phone, Video, MoreVertical, Smile, Paperclip } from 'lucide-react';
import { SportChatRoom, SportChatMessage, SportType } from '@/lib/types';

interface SportChatWindowProps {
  room: SportChatRoom;
  onSendMessage: (content: string) => void;
  onBack: () => void;
  isMobile: boolean;
}

const generateAIResponse = (userMessage: string, sport: SportType): string => {
  const message = userMessage.toLowerCase();
  
  switch (sport) {
    case 'football':
      if (message.includes('arsenal') || message.includes('man united') || message.includes('premier league')) {
        return "⚽ **Premier League Analysis**\n\n**Arsenal's Current Form:**\n• 8 wins in last 10 matches\n• Saka leading with 8 goals, 7 assists\n• Home record: 85% win rate at Emirates\n\n**Key Talking Points:**\n• Title race heating up with City and Liverpool\n• Champions League knockout stages approaching\n• January transfer window impact\n\n**Prediction:** Arsenal to finish top 3, strong Champions League run expected!";
      }
      if (message.includes('champions league') || message.includes('europe')) {
        return "🏆 **Champions League Insights**\n\n**Current Favorites:**\n• Real Madrid - Experience in big games\n• Manchester City - Pep's tactical mastery\n• Bayern Munich - Consistent performers\n\n**Dark Horses:**\n• Arsenal - Young, hungry squad\n• PSG - Mbappe's final season\n• Inter Milan - Defensive solidity\n\n**Key Factors:**\n• Home advantage in knockout rounds\n• Squad depth for multiple competitions\n• Manager experience in Europe";
      }
      return "⚽ **Football Chat**\n\nI'm here to discuss all things football! I can help with:\n• Match analysis and predictions\n• Transfer news and rumors\n• Tactical breakdowns\n• Player performance insights\n• League standings and fixtures\n\nWhat would you like to talk about?";
      
    case 'horse-racing':
      if (message.includes('cheltenham') || message.includes('gold cup') || message.includes('festival')) {
        return "🐎 **Cheltenham Festival Preview**\n\n**Gold Cup Contenders:**\n• Galopin Des Champs - Defending champion\n• Bravemansgame - Strong form this season\n• Shishkin - Classy but inconsistent\n\n**Key Factors:**\n• Course form crucial at Cheltenham\n• Weather conditions impact heavily\n• Jockey bookings make a difference\n\n**My Pick:** Galopin Des Champs to retain his crown - class act!";
      }
      if (message.includes('tips') || message.includes('betting') || message.includes('form')) {
        return "📊 **Racing Analysis**\n\n**Form Reading Tips:**\n• Look for horses with recent runs\n• Check jockey/trainer combinations\n• Consider ground conditions\n• Watch for step up in class\n\n**Today's Races:**\n• Focus on horses with course form\n• Value often found in handicaps\n• Don't ignore the draw in sprints\n\n**Remember:** Always bet responsibly!";
      }
      return "🐎 **Horse Racing Chat**\n\nWelcome to the racing community! I can help with:\n• Race analysis and form study\n• Jockey and trainer insights\n• Course and ground conditions\n• Betting strategies and tips\n• Upcoming meetings and festivals\n\nWhat race or meeting interests you?";
      
    case 'golf':
      if (message.includes('masters') || message.includes('augusta') || message.includes('green jacket')) {
        return "⛳ **Masters Tournament Preview**\n\n**Top Contenders:**\n• Scottie Scheffler - World #1, course form\n• Jon Rahm - Defending champion\n• Rory McIlroy - Chasing career grand slam\n• Tiger Woods - Experience at Augusta\n\n**Course Analysis:**\n• Augusta National favors long hitters\n• Greens are lightning fast\n• Pin positions crucial on Sunday\n\n**My Pick:** Scottie Scheffler - consistent and course suits his game!";
      }
      if (message.includes('pga') || message.includes('tour') || message.includes('tournament')) {
        return "🏌️ **PGA Tour Insights**\n\n**Current Season Highlights:**\n• Scheffler dominating with multiple wins\n• Young guns making their mark\n• LIV Golf impact on traditional tours\n\n**Key Tournaments Coming Up:**\n• The Players Championship\n• Masters Tournament\n• PGA Championship\n• US Open\n• The Open Championship\n\n**Player to Watch:** Ludvig Aberg - Swedish sensation!";
      }
      return "⛳ **Golf Chat**\n\nGreat to have you in the golf community! I can discuss:\n• Tournament analysis and predictions\n• Course strategy and conditions\n• Equipment reviews and recommendations\n• Player form and rankings\n• Major championship insights\n\nWhat aspect of golf interests you most?";
      
    case 'general':
    default:
      if (message.includes('prediction') || message.includes('analysis')) {
        return "🏆 **Sports Analysis Ready**\n\nI can provide expert analysis on:\n• **Football:** Premier League, Champions League, La Liga\n• **Horse Racing:** Cheltenham, Royal Ascot, Grand National\n• **Golf:** PGA Tour, Majors, Ryder Cup\n• **Other Sports:** Tennis, F1, Boxing, Cricket\n\nWhat specific sport or event would you like me to analyze?";
      }
      return "🏆 **General Sports Chat**\n\nWelcome to our sports community! I'm here to help with:\n• Multi-sport analysis and predictions\n• Breaking sports news and updates\n• Discussion on any sport or topic\n• Connecting you with fellow sports fans\n\nWhat sport or topic would you like to discuss?";
  }
};

export default function SportChatWindow({ room, onSendMessage, onBack, isMobile }: SportChatWindowProps) {
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [room.messages]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim()) return;

    const userMessage: SportChatMessage = {
      id: Date.now().toString(),
      content: inputMessage,
      sender: 'user',
      timestamp: new Date().toISOString(),
      type: 'text',
      sport: room.sport,
      userId: 'current-user',
      userName: 'You',
      userAvatar: '/default-avatar.png'
    };

    onSendMessage(inputMessage);
    setInputMessage('');
    setIsTyping(true);

    // Generate AI response
    setTimeout(() => {
      const aiResponse: SportChatMessage = {
        id: (Date.now() + 1).toString(),
        content: generateAIResponse(inputMessage, room.sport as SportType),
        sender: 'ai',
        timestamp: new Date().toISOString(),
        type: 'text',
        sport: room.sport
      };

      // This would normally be handled by the parent component
      // For now, we'll simulate it
      setIsTyping(false);
    }, 1500);
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const formatTime = (timestamp: string) => {
    return new Date(timestamp).toLocaleTimeString([], { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  };

  const getSportColor = (sport: string) => {
    switch (sport) {
      case 'football': return 'from-green-500 to-emerald-600';
      case 'horse-racing': return 'from-amber-500 to-orange-600';
      case 'golf': return 'from-teal-500 to-cyan-600';
      default: return 'from-sky-500 to-blue-600';
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#0A0A14]">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-white/10 bg-black/20 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          {isMobile && (
            <button
              onClick={onBack}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-slate-400" />
            </button>
          )}
          
          <div className={`w-10 h-10 rounded-full bg-gradient-to-r ${getSportColor(room.sport)} flex items-center justify-center`}>
            <span className="text-lg">{room.icon}</span>
          </div>
          
          <div>
            <h1 className="text-lg font-semibold text-white">{room.name}</h1>
            <div className="flex items-center gap-2 text-sm text-slate-400">
              <Users className="w-4 h-4" />
              <span>{room.participantCount} online</span>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <button className="p-2 rounded-lg hover:bg-white/10 transition-colors">
            <Phone className="w-5 h-5 text-slate-400" />
          </button>
          <button className="p-2 rounded-lg hover:bg-white/10 transition-colors">
            <Video className="w-5 h-5 text-slate-400" />
          </button>
          <button className="p-2 rounded-lg hover:bg-white/10 transition-colors">
            <MoreVertical className="w-5 h-5 text-slate-400" />
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="px-4 py-2 border-b border-white/10 bg-black/10">
        <div className="flex gap-2 overflow-x-auto scrollbar-thin">
          {room.sport === 'football' && (
            <>
              <button
                onClick={() => setInputMessage("Arsenal vs Man United analysis")}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-full text-xs text-slate-300 whitespace-nowrap transition-colors"
              >
                ⚽ Arsenal vs Man United
              </button>
              <button
                onClick={() => setInputMessage("Champions League predictions")}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-full text-xs text-slate-300 whitespace-nowrap transition-colors"
              >
                🏆 Champions League
              </button>
            </>
          )}
          {room.sport === 'horse-racing' && (
            <>
              <button
                onClick={() => setInputMessage("Cheltenham Festival tips")}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-full text-xs text-slate-300 whitespace-nowrap transition-colors"
              >
                🐎 Cheltenham Tips
              </button>
              <button
                onClick={() => setInputMessage("Today's racing form")}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-full text-xs text-slate-300 whitespace-nowrap transition-colors"
              >
                📊 Today's Form
              </button>
            </>
          )}
          {room.sport === 'golf' && (
            <>
              <button
                onClick={() => setInputMessage("Masters Tournament preview")}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-full text-xs text-slate-300 whitespace-nowrap transition-colors"
              >
                ⛳ Masters Preview
              </button>
              <button
                onClick={() => setInputMessage("PGA Tour latest news")}
                className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-full text-xs text-slate-300 whitespace-nowrap transition-colors"
              >
                🏌️ PGA Tour News
              </button>
            </>
          )}
          <button
            onClick={() => setInputMessage("What are the latest sports predictions?")}
            className="px-3 py-1.5 bg-white/10 hover:bg-white/20 rounded-full text-xs text-slate-300 whitespace-nowrap transition-colors"
          >
            📊 Latest Predictions
          </button>
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin">
        {room.messages.map((message) => (
          <div
            key={message.id}
            className={`flex gap-3 ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.sender === 'ai' && (
              <div className={`w-8 h-8 rounded-full bg-gradient-to-r ${getSportColor(room.sport)} flex items-center justify-center flex-shrink-0`}>
                <Bot className="w-4 h-4 text-white" />
              </div>
            )}
            
            {message.sender === 'user' && message.userAvatar && (
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-emerald-500 to-green-600 flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4 text-white" />
              </div>
            )}
            
            <div
              className={`max-w-[70%] rounded-2xl px-4 py-3 ${
                message.sender === 'user'
                  ? 'bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white'
                  : 'bg-white/10 backdrop-blur-sm text-slate-100 border border-white/20'
              }`}
            >
              <div className="text-sm leading-relaxed whitespace-pre-wrap">
                {message.content.split('\n').map((line, index) => {
                  if (line.startsWith('**') && line.endsWith('**')) {
                    return (
                      <div key={index} className="font-semibold text-base mb-2">
                        {line.replace(/\*\*/g, '')}
                      </div>
                    );
                  }
                  if (line.startsWith('•')) {
                    return (
                      <div key={index} className="ml-2 mb-1">
                        {line}
                      </div>
                    );
                  }
                  return <div key={index} className="mb-2">{line}</div>;
                })}
              </div>
              <p className={`text-xs mt-2 ${
                message.sender === 'user' ? 'text-violet-100' : 'text-slate-400'
              }`}>
                {formatTime(message.timestamp)}
              </p>
            </div>

            {message.sender === 'user' && !message.userAvatar && (
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-emerald-500 to-green-600 flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4 text-white" />
              </div>
            )}
          </div>
        ))}

        {isTyping && (
          <div className="flex gap-3 justify-start">
            <div className={`w-8 h-8 rounded-full bg-gradient-to-r ${getSportColor(room.sport)} flex items-center justify-center flex-shrink-0`}>
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div className="bg-white/10 backdrop-blur-sm text-slate-100 border border-white/20 rounded-2xl px-4 py-3">
              <div className="flex items-center gap-1">
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                <div className="w-2 h-2 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
              </div>
            </div>
          </div>
        )}
        
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      <div className="p-4 border-t border-white/10 bg-black/20 backdrop-blur-sm">
        <div className="flex items-end gap-3">
          <button className="p-2 rounded-lg hover:bg-white/10 transition-colors flex-shrink-0">
            <Paperclip className="w-5 h-5 text-slate-400" />
          </button>
          
          <div className="flex-1 relative">
            <input
              ref={inputRef}
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              onKeyPress={handleKeyPress}
              placeholder={`Ask about ${room.name.toLowerCase()}...`}
              className="w-full bg-white/10 border border-white/20 rounded-2xl px-4 py-3 pr-12 text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50 transition-all"
            />
            <button className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-lg hover:bg-white/10 transition-colors">
              <Smile className="w-5 h-5 text-slate-400" />
            </button>
          </div>
          
          <button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim()}
            className="p-3 rounded-2xl bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white hover:from-violet-500 hover:to-fuchsia-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex-shrink-0"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
        
        <div className="mt-2 text-xs text-slate-400 text-center">
          Press Enter to send, Shift+Enter for new line
        </div>
      </div>
    </div>
  );
}
