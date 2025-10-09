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
import { getResourceCredits, getVotingMana } from '@/lib/hive/hiveUtils';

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
  const [showUserMenu, setShowUserMenu] = useState(false); // User menu expanded state
  const [resourceCredits, setResourceCredits] = useState({ current: 0, max: 0, percentage: 0 });
  const [votingMana, setVotingMana] = useState(0); // Voting mana percentage
  const submenuRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const { unreadCount } = useNotifications();
  const { user, signOut } = useAuth();
  const { hiveUser } = useHiveAuth();

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      
      // Check if click is outside sports submenu
      if (submenuRef.current && !submenuRef.current.contains(target)) {
        // Don't close if clicking the sports button itself
        const sportsButton = document.querySelector('[data-sports-button]');
        if (!sportsButton?.contains(target)) {
          setShowSportsSubmenu(false);
        }
      }
      
      // Check if click is outside user menu
      if (userMenuRef.current && !userMenuRef.current.contains(target)) {
        setShowUserMenu(false);
      }
    };

    if (showSportsSubmenu || showUserMenu) {
      document.addEventListener('mousedown', handleClickOutside);
    }

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [showSportsSubmenu, showUserMenu]);

  // Fetch Resource Credits and Voting Mana when user changes
  useEffect(() => {
    const fetchUserStats = async () => {
      if (hiveUser?.username) {
        try {
          const [rc, mana] = await Promise.all([
            getResourceCredits(hiveUser.username),
            getVotingMana(hiveUser.username)
          ]);
          setResourceCredits(rc);
          setVotingMana(mana.percentage);
        } catch (error) {
          console.error('Error fetching user stats:', error);
        }
      }
    };

    fetchUserStats();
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
              `delay-[${idx * 40}ms]`
            ].join(' ')}
          >
            <div data-sports-button={item.key === 'top' ? 'true' : undefined}>
              <SidebarItem
                icon={item.icon}
                label={item.key === 'top' && selectedSport !== 'All Sports' ? `${item.label} (${selectedSport})` : item.label}
                active={selected === item.key}
                badge={item.key === 'notifications' ? unreadCount : undefined}
                onClick={() => {
                  if (item.key === 'top') {
                    console.log('Sports button clicked, toggling from', showSportsSubmenu, 'to', !showSportsSubmenu);
                    setShowSportsSubmenu(!showSportsSubmenu);
                  } else {
                    onSelect(item.key);
                  }
                }}
              />
            </div>
          </div>
        ))}
      </nav>
      
      {/* Sports Submenu - Fixed Position Popup */}
      <div ref={submenuRef}>
        {console.log('Sidebar rendering SportsSubmenu with isOpen:', showSportsSubmenu)}
        <SportsSubmenu
          isOpen={showSportsSubmenu}
          selectedSport={selectedSport}
          onSportSelect={onSportSelect}
          onClose={() => setShowSportsSubmenu(false)}
        />
      </div>

      <div className="mt-3 pt-3 border-t border-white/5 space-y-2">
        {/* Collapsible User Profile Section */}
        {user && (
          <div ref={userMenuRef} className="relative mb-4">
            {/* Clickable User Profile Header */}
            <button
              onClick={() => setShowUserMenu(!showUserMenu)}
              className="w-full p-3 rounded-xl bg-black/40 border border-gray-800/50 backdrop-blur-sm hover:bg-black/60 transition-all"
            >
              <div className="flex items-center gap-3">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-violet-500 to-fuchsia-500 flex items-center justify-center text-white font-semibold overflow-hidden relative">
                    {user.avatar ? (
                      <Image 
                        src={user.avatar} 
                        alt={user.name} 
                        fill
                        className="object-cover"
                        sizes="48px"
                      />
                    ) : (
                      user.name?.charAt(0)?.toUpperCase() || 'U'
                    )}
                  </div>
                  {/* Reputation Badge */}
                  <div className="absolute -bottom-1 -right-1 w-6 h-6 rounded-full bg-black border-2 border-white flex items-center justify-center">
                    <span className="text-xs font-bold text-white">
                      {hiveUser?.reputation ? Math.round(hiveUser.reputation) : 25}
                    </span>
                  </div>
                </div>
                <div className="flex-1 min-w-0 text-left">
                  <div className="text-base font-bold text-white truncate">{user.name}</div>
                  <div className="text-sm text-gray-400 truncate">{user.handle}</div>
                </div>
              </div>
            </button>

            {/* Expandable Menu */}
            {showUserMenu && (
              <div className="absolute bottom-full left-0 right-0 mb-2 p-4 rounded-xl bg-black/95 border border-gray-800/80 backdrop-blur-md shadow-2xl z-50">
                {/* Resource Credits */}
                <div className="flex items-center justify-around mb-4 pb-4 border-b border-gray-700/50">
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-10 h-10 rounded-full bg-red-500 border-2 border-white flex items-center justify-center">
                      <span className="text-sm font-bold text-white">{votingMana}</span>
                    </div>
                    <span className="text-xs font-medium text-gray-300">HIVE</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-10 h-10 rounded-full bg-yellow-500 border-2 border-white flex items-center justify-center">
                      <span className="text-sm font-bold text-white">0</span>
                    </div>
                    <span className="text-xs font-medium text-gray-300">SB</span>
                  </div>
                  <div className="flex flex-col items-center gap-1">
                    <div className="w-10 h-10 rounded-full bg-blue-500 border-2 border-white flex items-center justify-center">
                      <span className="text-sm font-bold text-white">{Math.round(resourceCredits.percentage)}</span>
                    </div>
                    <span className="text-xs font-medium text-gray-300">RC</span>
                  </div>
                </div>

                {/* Account Management */}
                <div className="space-y-1">
                  <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/10 transition-colors">
                    <Users className="w-5 h-5 text-gray-400" />
                    <span className="text-sm text-gray-300">Switch accounts</span>
                  </button>
                  <button className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-white/10 transition-colors">
                    <PlusCircle className="w-5 h-5 text-green-400" />
                    <span className="text-sm text-green-400">Add account</span>
                  </button>
                  <button 
                    onClick={signOut}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-red-900/30 transition-colors"
                  >
                    <LogOut className="w-5 h-5 text-red-400" />
                    <span className="text-sm text-red-400">Logout {user.handle}</span>
                  </button>
                </div>
              </div>
            )}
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
