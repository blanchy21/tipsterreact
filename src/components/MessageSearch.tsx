'use client';

import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, 
  X, 
  Filter, 
  Calendar, 
  User, 
  MessageSquare, 
  Image, 
  File, 
  Clock,
  ChevronDown,
  ChevronUp,
  RotateCcw
} from 'lucide-react';
import { 
  searchMessages, 
  searchAllMessages, 
  SearchFilters, 
  SearchResult,
  getMessageStats 
} from '@/lib/firebase/realtimeDatabase';
import { useAuth } from '@/lib/hooks/useAuth';
import { useToastHelpers } from './ToastManager';
import LoadingSpinner from './LoadingSpinner';

interface MessageSearchProps {
  isOpen: boolean;
  onClose: () => void;
  currentRoomId?: string;
  onMessageClick?: (roomId: string, messageId: string) => void;
}

const MessageSearch: React.FC<MessageSearchProps> = ({
  isOpen,
  onClose,
  currentRoomId,
  onMessageClick
}) => {
  const { user } = useAuth();
  const { error: showError } = useToastHelpers();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [searchScope, setSearchScope] = useState<'current' | 'all'>('current');
  const [stats, setStats] = useState<{
    totalMessages: number;
    userMessages: number;
    aiMessages: number;
    lastMessageTime: number;
    uniqueUsers: number;
  } | null>(null);

  // Filters
  const [filters, setFilters] = useState<SearchFilters>({
    query: '',
    sender: 'all',
    messageType: 'all',
    dateFrom: undefined,
    dateTo: undefined,
    userId: undefined
  });

  const searchInputRef = useRef<HTMLInputElement>(null);

  // Focus search input when modal opens
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  // Load stats when modal opens
  useEffect(() => {
    if (isOpen && currentRoomId) {
      loadStats();
    }
  }, [isOpen, currentRoomId]);

  const loadStats = async () => {
    if (!currentRoomId) return;

    try {
      const roomStats = await getMessageStats(currentRoomId);
      setStats(roomStats);
    } catch (err) {
      console.error('Error loading stats:', err);
    }
  };

  const handleSearch = async () => {
    if (!query.trim() && !filters.sender && !filters.messageType && !filters.dateFrom && !filters.dateTo && !filters.userId) {
      setResults([]);
      return;
    }

    try {
      setLoading(true);
      const searchFilters: SearchFilters = {
        ...filters,
        query: query.trim() || undefined
      };

      let searchResults: SearchResult[] = [];
      
      if (searchScope === 'current' && currentRoomId) {
        searchResults = await searchMessages(currentRoomId, searchFilters, 50);
      } else {
        searchResults = await searchAllMessages(searchFilters, 100);
      }

      setResults(searchResults);
    } catch (err) {
      console.error('Error searching messages:', err);
      showError('Search Failed', 'Failed to search messages. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleClearSearch = () => {
    setQuery('');
    setResults([]);
    setFilters({
      query: '',
      sender: 'all',
      messageType: 'all',
      dateFrom: undefined,
      dateTo: undefined,
      userId: undefined
    });
  };

  const handleFilterChange = (key: keyof SearchFilters, value: any) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleMessageClick = (result: SearchResult) => {
    if (onMessageClick) {
      onMessageClick(result.roomId, result.message.id);
    }
    onClose();
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleString();
  };

  const getSenderIcon = (sender: string) => {
    switch (sender) {
      case 'user': return <User className="w-4 h-4" />;
      case 'ai': return <MessageSquare className="w-4 h-4" />;
      default: return <MessageSquare className="w-4 h-4" />;
    }
  };

  const getMessageTypeIcon = (type: string) => {
    switch (type) {
      case 'image': return <Image className="w-4 h-4" />;
      case 'file': return <File className="w-4 h-4" />;
      default: return <MessageSquare className="w-4 h-4" />;
    }
  };

  const highlightText = (text: string, query: string) => {
    if (!query.trim()) return text;
    
    const regex = new RegExp(`(${query})`, 'gi');
    const parts = text.split(regex);
    
    return parts.map((part, index) => 
      regex.test(part) ? (
        <mark key={index} className="bg-yellow-200 text-yellow-900 px-1 rounded">
          {part}
        </mark>
      ) : part
    );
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
      <div className="relative w-full max-w-4xl bg-slate-900 rounded-2xl border border-white/10 shadow-2xl max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-blue-500/20 rounded-lg">
              <Search className="w-5 h-5 text-blue-400" />
            </div>
            <div>
              <h2 className="text-lg font-semibold text-white">Search Messages</h2>
              <p className="text-sm text-slate-400">
                {searchScope === 'current' ? 'Search in current room' : 'Search all rooms'}
              </p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button
              onClick={() => setSearchScope(searchScope === 'current' ? 'all' : 'current')}
              className="px-3 py-1 text-sm bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
            >
              {searchScope === 'current' ? 'All Rooms' : 'Current Room'}
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-lg hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5 text-slate-400" />
            </button>
          </div>
        </div>

        {/* Search Bar */}
        <div className="p-6 border-b border-white/10">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
                placeholder="Search messages..."
                className="w-full pl-10 pr-4 py-3 bg-white/10 border border-white/20 rounded-lg text-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-500/50 focus:border-violet-500/50"
              />
            </div>
            <button
              onClick={handleSearch}
              disabled={loading}
              className="px-6 py-3 bg-violet-600 text-white rounded-lg hover:bg-violet-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              Search
            </button>
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="px-3 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg transition-colors"
            >
              <Filter className="w-4 h-4" />
            </button>
          </div>

          {/* Filters */}
          {showFilters && (
            <div className="mt-4 p-4 bg-white/5 rounded-lg border border-white/10">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Sender Filter */}
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Sender</label>
                  <select
                    value={filters.sender || 'all'}
                    onChange={(e) => handleFilterChange('sender', e.target.value)}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                  >
                    <option value="all">All Senders</option>
                    <option value="user">Users Only</option>
                    <option value="ai">AI Only</option>
                  </select>
                </div>

                {/* Message Type Filter */}
                <div>
                  <label className="block text-sm text-slate-400 mb-2">Message Type</label>
                  <select
                    value={filters.messageType || 'all'}
                    onChange={(e) => handleFilterChange('messageType', e.target.value)}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                  >
                    <option value="all">All Types</option>
                    <option value="text">Text Only</option>
                    <option value="image">Images Only</option>
                    <option value="file">Files Only</option>
                  </select>
                </div>

                {/* Date From */}
                <div>
                  <label className="block text-sm text-slate-400 mb-2">From Date</label>
                  <input
                    type="date"
                    value={filters.dateFrom ? new Date(filters.dateFrom).toISOString().split('T')[0] : ''}
                    onChange={(e) => handleFilterChange('dateFrom', e.target.value ? new Date(e.target.value).getTime() : undefined)}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                  />
                </div>

                {/* Date To */}
                <div>
                  <label className="block text-sm text-slate-400 mb-2">To Date</label>
                  <input
                    type="date"
                    value={filters.dateTo ? new Date(filters.dateTo).toISOString().split('T')[0] : ''}
                    onChange={(e) => handleFilterChange('dateTo', e.target.value ? new Date(e.target.value).getTime() : undefined)}
                    className="w-full px-3 py-2 bg-white/10 border border-white/20 rounded-lg text-white focus:outline-none focus:ring-2 focus:ring-violet-500/50"
                  />
                </div>
              </div>

              <div className="flex gap-2 mt-4">
                <button
                  onClick={handleSearch}
                  className="px-4 py-2 bg-violet-600 text-white rounded-lg hover:bg-violet-500 transition-colors"
                >
                  Apply Filters
                </button>
                <button
                  onClick={handleClearSearch}
                  className="px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-colors flex items-center gap-2"
                >
                  <RotateCcw className="w-4 h-4" />
                  Clear
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Stats */}
        {stats && (
          <div className="px-6 py-3 bg-white/5 border-b border-white/10">
            <div className="flex items-center gap-6 text-sm text-slate-400">
              <span className="flex items-center gap-1">
                <MessageSquare className="w-4 h-4" />
                {stats.totalMessages} total messages
              </span>
              <span className="flex items-center gap-1">
                <User className="w-4 h-4" />
                {stats.uniqueUsers} users
              </span>
              <span className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                Last: {stats.lastMessageTime ? formatDate(stats.lastMessageTime) : 'Never'}
              </span>
            </div>
          </div>
        )}

        {/* Results */}
        <div className="flex-1 overflow-y-auto p-6">
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <LoadingSpinner size="lg" text="Searching messages..." />
            </div>
          ) : results.length === 0 ? (
            <div className="text-center py-12">
              <Search className="w-12 h-12 text-slate-400 mx-auto mb-4" />
              <h3 className="text-lg font-semibold text-white mb-2">No messages found</h3>
              <p className="text-slate-400">Try adjusting your search terms or filters</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-white font-medium">
                  {results.length} result{results.length !== 1 ? 's' : ''} found
                </h3>
                <button
                  onClick={handleClearSearch}
                  className="text-sm text-slate-400 hover:text-white transition-colors"
                >
                  Clear results
                </button>
              </div>

              {results.map((result, index) => (
                <div
                  key={`${result.roomId}-${result.message.id}`}
                  onClick={() => handleMessageClick(result)}
                  className="p-4 bg-white/5 rounded-lg border border-white/10 hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <div className="flex items-start gap-3">
                    <div className="flex-shrink-0 mt-1">
                      {getSenderIcon(result.message.sender)}
                    </div>
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-white font-medium">
                          {result.message.userName || 'Anonymous'}
                        </span>
                        <span className="text-slate-400 text-sm">
                          in {result.roomName}
                        </span>
                        <span className="text-slate-500 text-xs">
                          {formatDate(result.message.timestamp)}
                        </span>
                        <div className="flex items-center gap-1 text-slate-400">
                          {getMessageTypeIcon(result.message.type)}
                        </div>
                      </div>
                      
                      <div className="text-slate-300 text-sm">
                        {highlightText(result.message.content, query)}
                      </div>
                      
                      {result.highlights.length > 0 && (
                        <div className="mt-2 text-xs text-slate-500">
                          ...{result.highlights[0]}...
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessageSearch;
