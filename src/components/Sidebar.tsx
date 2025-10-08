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
  const submenuRef = useRef<HTMLDivElement>(null);
  const { unreadCount } = useNotifications();
  const { user, signOut } = useAuth();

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
      style={{ width: '260px' }}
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
        {/* User Profile Section */}
        {user && (
          <div className="mb-3 p-3 rounded-lg bg-white/5 border border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-semibold overflow-hidden relative">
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
              <div className="flex-1 min-w-0">
                <div className="text-sm font-medium text-white truncate">{user.name}</div>
                <div className="text-xs text-white/60 truncate">{user.handle}</div>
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

        <button
          onClick={signOut}
          className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg bg-red-500/20 text-red-300 hover:bg-red-500/30 hover:text-red-200 transition ring-1 ring-inset ring-red-500/30 hover:ring-red-500/40"
          title="Sign Out"
        >
          <LogOut className="w-5 h-5" />
          <span className="font-medium">Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
