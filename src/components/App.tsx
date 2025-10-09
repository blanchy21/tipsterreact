'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { Post, FollowingUser } from '@/lib/types';
// Using Hive blockchain for data storage
import { createPost as createHivePost, createHiveBlogPost, getFeedPosts, likePost } from '@/lib/hive/hiveUtils';
import Sidebar from './Sidebar';
import SportsSubmenu from './SportsSubmenu';
import MobileHeader from './MobileHeader';
import Feed from './Feed';
import RightSidebar from './RightSidebar';
import PostModal from './PostModal';
import ProfilePage from './ProfilePage';
import MessagesPage from './MessagesPage';
import SportChatPage from './SportChatPage';
import NotificationsPage from './NotificationsPage';
import FollowingPage from './FollowingPage';
import AdminPage from './AdminPage';
import WalletPage from './WalletPage';
import LandingPage from './LandingPage';
import AuthModal from './AuthModal';
import { NotificationsProvider } from '@/lib/contexts/NotificationsContext';
import { HiveAuthProvider } from '@/lib/contexts/HiveAuthContext';
import { ProfileProvider } from '@/lib/contexts/ProfileContext';
import { FollowingProvider } from '@/lib/contexts/FollowingContext';
import { ToastProvider } from './ToastManager';
import { NotificationProvider } from '@/lib/contexts/NotificationContext';
import { useHiveAuth } from '@/lib/hooks/useHiveAuth';
import NotificationToastManager from './NotificationToastManager';
import ErrorBoundary from './ErrorBoundary';

function AppContent() {
  const { user, loading } = useHiveAuth();
  const [selected, setSelected] = useState('home');
  const [posts, setPosts] = useState<Post[]>([]);
  // Following data is now managed by FollowingContext
  const [showPost, setShowPost] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedSport, setSelectedSport] = useState('All Sports');
  const [showLandingPage, setShowLandingPage] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [showSportsSubmenu, setShowSportsSubmenu] = useState(false);
  const [authModalMode, setAuthModalMode] = useState<'login' | 'signup'>('login');
  const [viewingUserId, setViewingUserId] = useState<string | null>(null);

  useEffect(() => {
    // Check if user has seen landing page
    const hasSeenLandingPage = localStorage.getItem('hasSeenLandingPage');
    if (!hasSeenLandingPage && !user && !loading) {
      setShowLandingPage(true);
    }

    // Hide landing page when user logs in
    if (user && !loading) {
      setShowLandingPage(false);
      setShowAuthModal(false);
    }

    // Load entrance state
    const timer = setTimeout(() => {
      setIsLoaded(true);
      document.body.classList.add('loaded');
    }, 50);
    return () => clearTimeout(timer);
  }, [user, loading]);

  // Handle URL hash navigation for admin panel
  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#admin') {
        setSelected('admin');
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    handleHashChange(); // Check initial hash

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Load posts from Hive blockchain
  useEffect(() => {
    const loadPosts = async () => {
      try {
        // TODO: Implement Hive post loading
        // For now, posts will be empty until Hive integration is complete
        // const hivePosts = await getFeedPosts([user.username], 50);
        // setPosts(hivePosts as Post[]);
      } catch (error) {
        // Error loading posts from Hive blockchain
      }
    };

    if (user) {
      loadPosts();
    }
  }, [user]);


  const filteredPosts = useMemo(() => {
    let filtered = posts;
    
    // Filter by selected tab
    if (selected === 'top') {
      filtered = filtered.filter(post => post.likes >= 20);
    } else if (selected === 'top-articles') {
      // Sort by views in descending order for top articles
      filtered = filtered.sort((a, b) => b.views - a.views);
    }
    
    // Filter by selected sport
    if (selectedSport !== 'All Sports') {
      filtered = filtered.filter((post: Post) => post.sport === selectedSport);
    }
    
    // Filter by search query
    if (query.trim()) {
      const searchQuery = query.toLowerCase();
      filtered = filtered.filter((post: Post) =>
        post.title.toLowerCase().includes(searchQuery) ||
        post.content.toLowerCase().includes(searchQuery) ||
        post.sport.toLowerCase().includes(searchQuery) ||
        post.tags.some(tag => tag.toLowerCase().includes(searchQuery)) ||
        post.user.name.toLowerCase().includes(searchQuery) ||
        post.user.handle.toLowerCase().includes(searchQuery)
      );
    }
    
    return filtered;
  }, [posts, selected, selectedSport, query]);

  const handleSubmitPost = async (postData: Omit<Post, 'id' | 'user' | 'createdAt' | 'likes' | 'comments' | 'views' | 'likedBy'>) => {
    if (!user) {
      return;
    }

    try {
      // Create proper Hive blog post using comment operation
      // This will make the post visible on other Hive frontends
      const tags = [...(postData.tags || []), postData.sport, 'sports'];
      const result = await createHiveBlogPost(
        user.id, // username
        postData.title,
        postData.content, // Should be markdown formatted
        tags,
        postData.imageUrl
      );

      // Add post to local feed immediately for instant feedback
      const newPost: Post = {
        id: result.permlink || `post-${Date.now()}`,
        user: {
          id: user.id,
          name: user.name,
          handle: user.handle,
          avatar: user.avatar,
        },
        sport: postData.sport,
        title: postData.title,
        content: postData.content,
        imageUrl: postData.imageUrl,
        tags: postData.tags,
        createdAt: new Date().toISOString(),
        likes: 0,
        comments: 0,
        views: 0,
        likedBy: [],
      };
      
      setPosts((prev: Post[]) => [newPost, ...prev]);
      
      // Show success message
      alert('Post published successfully on Hive blockchain!');
    } catch (error) {
      console.error('Error creating post on Hive blockchain:', error);
      alert('Failed to create post. Please make sure Hive Keychain is installed and you are logged in.');
    }
  };

  const handleLikeChange = async (postId: string, newLikes: number, newLikedBy: string[]) => {
    if (!user) {
      return;
    }

    try {
      // Like post on Hive blockchain
      // await likePost(user.username, postAuthor, postPermlink);
      
      // Update local state
      setPosts((prev: Post[]) => 
        prev.map((post: Post) => 
          post.id === postId 
            ? { ...post, likes: newLikes, likedBy: newLikedBy }
            : post
        )
      );
    } catch (error) {
      // Error liking post on Hive blockchain
    }
  };

  // Following functionality is now handled by FollowingContext

  const handleSportSelect = (sport: string) => {
    setSelectedSport(sport);
    setSelected('top');
  };

  const handleGetStarted = () => {
    localStorage.setItem('hasSeenLandingPage', 'true');
    setShowLandingPage(false);
    // Show sign up modal if user is not authenticated
    if (!user) {
      setAuthModalMode('signup');
      setShowAuthModal(true);
    }
  };

  const handleShowAuthModal = (mode: 'login' | 'signup') => {
    setAuthModalMode(mode);
    setShowAuthModal(true);
  };

  const handleCloseAuthModal = () => {
    setShowAuthModal(false);
  };

  const handleNavigateToProfile = (userId: string) => {
    setViewingUserId(userId);
    setSelected('profile');
  };

  const handleProfileNavigation = (page: string) => {
    if (page !== 'profile') {
      setViewingUserId(null);
    }
    setSelected(page);
  };

  const handleShowLandingPage = () => {
    setShowLandingPage(true);
  };

  // Show loading state while checking authentication (with timeout)
  const [loadingTimeout, setLoadingTimeout] = useState(false);
  
  useEffect(() => {
    if (loading) {
      const timeout = setTimeout(() => {
        setLoadingTimeout(true);
      }, 5000); // 5 second timeout
      
      return () => clearTimeout(timeout);
    } else {
      setLoadingTimeout(false);
    }
  }, [loading]);

  if (loading && !loadingTimeout) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#0A0A14]">
        <div className="text-center">
          <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-white/70">Loading...</p>
          <p className="text-white/50 text-sm mt-2">Initializing Sports Arena...</p>
        </div>
      </div>
    );
  }

  // Show timeout message if loading takes too long
  if (loading && loadingTimeout) {
    return (
      <div className="h-screen flex items-center justify-center bg-[#0A0A14]">
        <div className="text-center max-w-md mx-auto p-8">
          <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-full flex items-center justify-center mx-auto mb-6">
            <span className="text-white font-bold text-2xl">SA</span>
          </div>
          <h1 className="text-2xl font-bold text-white mb-4">Loading Timeout</h1>
          <p className="text-white/70 mb-6">The app is taking longer than expected to load. This might be due to network issues or Firebase configuration.</p>
          <div className="space-y-3">
            <button
              onClick={() => window.location.reload()}
              className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-violet-500 hover:to-fuchsia-500 transition-all duration-200"
            >
              Retry Loading
            </button>
            <button
              onClick={() => setLoadingTimeout(false)}
              className="w-full border border-white/20 bg-white/5 text-white py-3 px-6 rounded-lg font-semibold hover:bg-white/10 transition-all duration-200"
            >
              Continue Anyway
            </button>
          </div>
        </div>
      </div>
    );
  }


  // Show landing page for new users or when explicitly requested
  if (showLandingPage) {
    return (
      <>
        <LandingPage onGetStarted={handleGetStarted} onShowAuthModal={handleShowAuthModal} />
        <AuthModal
          isOpen={showAuthModal}
          onClose={handleCloseAuthModal}
          initialMode={authModalMode}
        />
      </>
    );
  }

  // Require authentication for the main app
  if (!user && selected !== 'home') {
    return (
      <>
        <div className="h-screen flex items-center justify-center bg-[#0A0A14]">
          <div className="text-center max-w-md mx-auto p-8">
            <div className="w-16 h-16 bg-gradient-to-br from-violet-500 to-fuchsia-500 rounded-full flex items-center justify-center mx-auto mb-6">
              <span className="text-white font-bold text-2xl">SA</span>
            </div>
            <h1 className="text-3xl font-bold text-white mb-4">Welcome to Sports Arena</h1>
            <p className="text-white/70 mb-8">Please sign in to access the sports discussion platform</p>
            <div className="space-y-4">
              <button
                onClick={() => handleShowAuthModal('login')}
                className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-violet-500 hover:to-fuchsia-500 transition-all duration-200"
              >
                Sign In
              </button>
              <button
                onClick={() => handleShowAuthModal('signup')}
                className="w-full border border-white/20 bg-white/5 text-white py-3 px-6 rounded-lg font-semibold hover:bg-white/10 transition-all duration-200"
              >
                Create Account
              </button>
              <button
                onClick={() => setShowLandingPage(true)}
                className="w-full text-white/60 hover:text-white transition-colors text-sm"
              >
                Learn More
              </button>
            </div>
          </div>
        </div>
        <AuthModal
          isOpen={showAuthModal}
          onClose={handleCloseAuthModal}
          initialMode={authModalMode}
        />
      </>
    );
  }

  return (
    <ErrorBoundary>
      <ToastProvider>
        <NotificationsProvider>
          <div className="h-screen flex flex-col overflow-hidden">
          <MobileHeader 
            onOpenPost={() => setShowPost(true)} 
            onMenu={() => {}} 
            isLoaded={isLoaded} 
          />
          <div className="flex-1 flex overflow-hidden">
            <Sidebar
              selected={selected}
              onSelect={setSelected}
              onOpenPost={() => setShowPost(true)}
              isLoaded={isLoaded}
              selectedSport={selectedSport}
              onSportSelect={handleSportSelect}
              onShowLandingPage={handleShowLandingPage}
              onShowAuthModal={handleShowAuthModal}
              showSportsSubmenu={showSportsSubmenu}
              onToggleSportsSubmenu={() => setShowSportsSubmenu(!showSportsSubmenu)}
            />
            
            {/* Sports Submenu - Rendered outside Sidebar to avoid overflow clipping */}
            <SportsSubmenu
              isOpen={showSportsSubmenu}
              selectedSport={selectedSport}
              onSportSelect={handleSportSelect}
              onClose={() => setShowSportsSubmenu(false)}
            />

            {selected === 'profile' ? (
              <div className="flex-1 overflow-y-auto">
                <ErrorBoundary>
                  <ProfilePage />
                </ErrorBoundary>
              </div>
            ) : selected === 'messages' ? (
              <div className="flex-1">
                <ErrorBoundary>
                  <MessagesPage />
                </ErrorBoundary>
              </div>
            ) : selected === 'chat' ? (
              <div className="flex-1">
                <ErrorBoundary>
                  <SportChatPage />
                </ErrorBoundary>
              </div>
            ) : selected === 'notifications' ? (
              <div className="flex-1">
                <ErrorBoundary>
                  <NotificationsPage />
                </ErrorBoundary>
              </div>
            ) : selected === 'following' ? (
              <div className="flex-1">
                <ErrorBoundary>
                  <FollowingPage onNavigateToProfile={handleNavigateToProfile} />
                </ErrorBoundary>
              </div>
            ) : selected === 'wallet' ? (
              <div className="flex-1 overflow-y-auto">
                <ErrorBoundary>
                  <WalletPage />
                </ErrorBoundary>
              </div>
            ) : selected === 'admin' ? (
              <div className="flex-1">
                <ErrorBoundary>
                  <AdminPage />
                </ErrorBoundary>
              </div>
            ) : (
              <>
                <ErrorBoundary>
                  <Feed
                    posts={filteredPosts}
                    isLoaded={isLoaded}
                    query={query}
                    onQueryChange={setQuery}
                    selectedSport={selectedSport}
                    selected={selected}
                    onLikeChange={handleLikeChange}
                    onNavigateToProfile={handleNavigateToProfile}
                  />
                </ErrorBoundary>

                <ErrorBoundary>
                  <RightSidebar
                    posts={posts}
                    isLoaded={isLoaded}
                    onNavigateToProfile={handleNavigateToProfile}
                  />
                </ErrorBoundary>
              </>
            )}
          </div>

          <PostModal
            open={showPost}
            onClose={() => setShowPost(false)}
            onSubmit={handleSubmitPost}
            selectedSport={selectedSport}
          />

          <AuthModal
            isOpen={showAuthModal}
            onClose={handleCloseAuthModal}
            initialMode={authModalMode}
          />

          <NotificationToastManager />
          </div>
        </NotificationsProvider>
      </ToastProvider>
    </ErrorBoundary>
  );
}

export default function App() {
  return (
    <HiveAuthProvider>
      <ProfileProvider>
        <FollowingProvider>
          <NotificationProvider>
            <AppContent />
          </NotificationProvider>
        </FollowingProvider>
      </ProfileProvider>
    </HiveAuthProvider>
  );
}
