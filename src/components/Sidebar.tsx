'use client';

import React, { useState, useEffect, useRef } from 'react';
import Image from 'next/image';
import { 
  Home, 
  Bell, 
  Trophy, 
  MessageCircle, 
  Mail, 
  User, 
  Star, 
  PlusCircle,
  ExternalLink,
  LogOut,
  Users,
  Settings,
  Wallet
} from 'lucide-react';
import Logo from './Logo';
import SidebarItem from './SidebarItem';
import SportsSubmenu from './SportsSubmenu';
import { SidebarItem as SidebarItemType } from '@/lib/types';
import { useNotifications } from '@/lib/contexts/NotificationsContext';
import { useAuth } from '@/lib/hooks/useAuth';
import { useHiveAuth } from '@/lib/contexts/HiveAuthContext';
import { getResourceCredits } from '@/lib/hive/hiveUtils';

interface SidebarProps {
  selected: string;
  onSelect: (key: string) => void;
  onOpenPost: () => void;
  isLoaded: boolean;
  selectedSport: string;
  onSportSelect: (sport: string) => void;
  onShowLandingPage?: () => void;
  onShowAuthModal?: (mode: 'login' | 'signup') => void;
}

const items: SidebarItemType[] = [
  { icon: Home, label: 'Home', key: 'home' },
  { icon: Bell, label: 'Notifications', key: 'notifications' },
  { icon: Star, label: 'Top Articles', key: 'top-articles' },
  { icon: Users, label: 'People', key: 'following' },
  { icon: MessageCircle, label: 'Chat', key: 'chat' },
  { icon: Mail, label: 'Messages', key: 'messages' },
  { icon: User, label: 'Profile', key: 'profile' },
  { icon: Trophy, label: 'Sport', key: 'top' },
  { icon: Wallet, label: 'Wallet', key: 'wallet' },
  { icon: Settings, label: 'Admin', key: 'admin' },
];

export default function Sidebar({ selected, onSelect, onOpenPost, isLoaded, selectedSport, onSportSelect, onShowLandingPage, onShowAuthModal }: SidebarProps) {
  const [showSportsSubmenu, setShowSportsSubmenu] = useState(false);
  const [resourceCredits, setResourceCredits] = useState({ current: 0, max: 0, percentage: 0 });
  const submenuRef = useRef<HTMLDivElement>(null);
  const { unreadCount } = useNotifications();
  const { user, signOut } = useAuth();
  const { hiveUser, refreshReputation } = useHiveAuth();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (submenuRef.current && !submenuRef.current.contains(event.target as Node)) {
        setShowSportsSubmenu(false);
      }
    };

    if (showSportsSubmenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSportsSubmenu]);

  // Fetch Resource Credits when user changes
  useEffect(() => {
    console.log('Sidebar useEffect triggered for RC fetch, hiveUser:', hiveUser?.username);
    const fetchResourceCredits = async () => {
      if (hiveUser?.username) {
        console.log('Fetching RC for user:', hiveUser.username);
        try {
          const rc = await getResourceCredits(hiveUser.username);
          console.log('RC fetched successfully:', rc);
          setResourceCredits(rc);
        } catch (error) {
          console.error('Error fetching resource credits:', error);
        }
      } else {
        console.log('No hiveUser.username, skipping RC fetch');
      }
    };

    fetchResourceCredits();
  }, [hiveUser?.username]);
  return (
    <aside className={[
        "hidden md:flex md:flex-col shrink-0",
        "border-r border-white/5",
        "backdrop-blur",
        "px-3 py-4",
        "h-screen overflow-y-auto",
        "transition-all duration-700",
        isLoaded ? "opacity-100 translate-y-0" : "opacity-0 translate-y-2"
      ].join(' ')}
      style={{ width: '380px' }}
    >
      <div className="px-1 mb-4">
        <Logo />
      </div>

      <nav className="flex-1 flex flex-col gap-1">
        {items.map((item, idx) => (
          <div 
            key={item.key} 
            className={[
              "transition duration-700", 
              isLoaded ? "opacity-100 translate-x-0" : "opacity-0 translate-x-2", 
              `delay-[${idx * 40}ms]`,
              item.key === 'top' ? 'relative' : ''
            ].join(' ')}
          >
            <SidebarItem
              icon={item.icon}
              label={item.key === 'top' && selectedSport !== 'All Sports' ? `${item.label} (${selectedSport})` : item.label}
              active={selected === item.key}
              badge={item.key === 'notifications' ? unreadCount : undefined}
              onClick={() => {
                if (item.key === 'top') {
                  setShowSportsSubmenu(!showSportsSubmenu);
                } else {
                  onSelect(item.key);
                }
              }}
            />
            {item.key === 'top' && (
              <div ref={submenuRef} className="relative" style={{ position: 'relative', zIndex: 9999 }}>
                <SportsSubmenu
                  isOpen={showSportsSubmenu}
                  selectedSport={selectedSport}
                  onSportSelect={onSportSelect}
                  onClose={() => setShowSportsSubmenu(false)}
                />
              </div>
            )}
          </div>
        ))}
      </nav>

      <div className="mt-3 pt-3 border-t border-white/5 space-y-2">
        {/* Enhanced User Profile Section */}
        {user && (
          <div className="mb-4 p-4 rounded-xl bg-black/40 border border-gray-800/50 backdrop-blur-sm">
            {/* User Profile Header */}
            <div className="flex items-center gap-3 mb-4">
              <div className="relative">
                <div className="w-16 h-16 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-semibold overflow-hidden relative">
                  {user.avatar ? (
                    <Image 
                      src={user.avatar} 
                      alt={user.name} 
                      fill
                      className="object-cover" 
                    />
                  ) : (
                    user.name?.charAt(0)?.toUpperCase() || 'U'
                  )}
                </div>
                {/* Reputation Badge */}
                <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-black border-2 border-white flex items-center justify-center">
                  <span className="text-sm font-bold text-white">
                    {(() => {
                      console.log('Sidebar - hiveUser:', hiveUser);
                      console.log('Sidebar - reputation:', hiveUser?.reputation);
                      return hiveUser?.reputation ? hiveUser.reputation : 25;
                    })()}
                  </span>
                </div>
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-xl font-bold text-white truncate">{user.name}</div>
                <div className="text-base text-gray-400 truncate">{user.handle}</div>
              </div>
            </div>

            {/* Resource Credits */}
            <div className="flex items-center gap-4 mb-4">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-red-500 border-2 border-white flex items-center justify-center">
                  <span className="text-sm font-bold text-white">100</span>
                </div>
                <span className="text-base font-medium text-white">HIVE</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-yellow-500 border-2 border-white flex items-center justify-center">
                  <span className="text-sm font-bold text-white">100</span>
                </div>
                <span className="text-base font-medium text-white">SB</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-full bg-blue-500 border-2 border-white flex items-center justify-center">
                  <span className="text-sm font-bold text-white">{Math.round(resourceCredits.percentage)}</span>
                </div>
                <span className="text-base font-medium text-white">RC</span>
              </div>
            </div>

            {/* Account Management */}
            <div className="space-y-2">
              <div className="border-t border-gray-700/50 pt-3">
                <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-800/50 transition-colors">
                  <div className="w-7 h-7 rounded-full bg-gray-600 flex items-center justify-center">
                    <span className="text-sm font-bold text-white">1</span>
                  </div>
                  <span className="text-base text-gray-300">Switch accounts (1)</span>
                </button>
                <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-gray-800/50 transition-colors">
                  <div className="w-7 h-7 rounded-full bg-gray-600 flex items-center justify-center">
                    <span className="text-sm font-bold text-white">+</span>
                  </div>
                  <span className="text-base text-gray-300">Add account</span>
                </button>
                <button 
                  onClick={refreshReputation}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-blue-900/30 transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-blue-600 flex items-center justify-center">
                    <span className="text-sm font-bold text-white">↻</span>
                  </div>
                  <span className="text-base text-blue-400">Refresh Reputation</span>
                </button>
                <button 
                  onClick={signOut}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-red-900/30 transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-red-600 flex items-center justify-center">
                    <span className="text-sm font-bold text-white">↗</span>
                  </div>
                  <span className="text-base text-red-400">Logout {user.handle}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        <button
          onClick={onOpenPost}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-sky-500/20 text-sky-300 hover:bg-sky-500/30 hover:text-sky-200 transition ring-1 ring-inset ring-sky-500/30 hover:ring-sky-500/40"
          title="Share Insight"
        >
          <PlusCircle className="w-5 h-5" />
          <span className="font-medium">Share Insight</span>
        </button>
        
        {onShowLandingPage && (
          <button
            onClick={onShowLandingPage}
            className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-gradient-to-r from-emerald-500/20 to-blue-500/20 text-emerald-300 hover:from-emerald-500/30 hover:to-blue-500/30 hover:text-emerald-200 transition ring-1 ring-inset ring-emerald-500/30 hover:ring-emerald-500/40"
            title="View Landing Page"
          >
            <ExternalLink className="w-5 h-5" />
            <span className="font-medium">About Sports Arena</span>
          </button>
        )}

      </div>
    </aside>
  );
}
