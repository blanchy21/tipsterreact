'use client';

import React, { useState, useEffect } from 'react';
import { ArrowLeft, User, Calendar, MessageCircle, Heart, Share2, MoreHorizontal } from 'lucide-react';
import { useHiveAuth } from '@/lib/contexts/HiveAuthContext';
import { getHiveAccount, getAllFollowers, getAllFollowing } from '@/lib/hive/hiveUtils';
import RightSidebar from './RightSidebar';
import Image from 'next/image';

interface HivePost {
  id: string;
  title: string;
  body: string;
  author: string;
  permlink: string;
  created: string;
  net_votes: number;
  children: number;
  pending_payout_value: string;
  json_metadata: string;
}

export default function ProfilePage() {
  const { hiveUser } = useHiveAuth();
  const [userPosts, setUserPosts] = useState<HivePost[]>([]);
  const [loading, setLoading] = useState(true);
  const [userStats, setUserStats] = useState({
    followers: 0,
    following: 0,
    posts: 0
  });

  useEffect(() => {
    if (hiveUser?.username) {
      fetchUserData();
    }
  }, [hiveUser?.username]);

  const fetchUserData = async () => {
    if (!hiveUser?.username) return;

    try {
      setLoading(true);
      
      // Get user account data for posts count
      const account = await getHiveAccount(hiveUser.username);
      
      // Get actual follower and following counts from Hive blockchain
      const [followers, following] = await Promise.all([
        getAllFollowers(hiveUser.username), // Get ALL followers (handles pagination)
        getAllFollowing(hiveUser.username)  // Get ALL following (handles pagination)
      ]);
      
      // Debug logging
      console.log('Profile Stats for', hiveUser.username, ':');
      console.log('Followers:', followers.length, 'users');
      console.log('Following:', following.length, 'users');
      console.log('Posts:', account?.post_count || 0);
      
      setUserStats({
        followers: followers.length,
        following: following.length,
        posts: account?.post_count || 0
      });

      // For now, we'll use mock data for posts since we need to implement Hive post fetching
      // TODO: Implement actual Hive post fetching
      setUserPosts([
        {
          id: '1',
          title: 'Welcome to Sports Arena!',
          body: 'Excited to be part of the Sports Arena community. Looking forward to sharing insights and connecting with fellow sports enthusiasts!',
          author: hiveUser.username,
          permlink: 'welcome-to-sports-arena',
          created: new Date().toISOString(),
          net_votes: 5,
          children: 2,
          pending_payout_value: '0.000 HBD',
          json_metadata: '{}'
        }
      ]);
    } catch (error) {
      console.error('Error fetching user data:', error);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 1) return '1 day ago';
    if (diffDays < 7) return `${diffDays} days ago`;
    if (diffDays < 30) return `${Math.ceil(diffDays / 7)} weeks ago`;
    return `${Math.ceil(diffDays / 30)} months ago`;
  };

  const getBannerImage = () => {
    // Try to get banner from user metadata
    if (hiveUser?.metadata?.profile?.cover_image) {
      return hiveUser.metadata.profile.cover_image;
    }
    // Fallback to a default banner
    return 'https://images.hive.blog/0x0/https://files.peakd.com/file/peakd-hive/cover/cover.jpg';
  };

  const getAvatarImage = () => {
    // Try to get avatar from user metadata
    if (hiveUser?.metadata?.profile?.profile_image) {
      return hiveUser.metadata.profile.profile_image;
    }
    // Fallback to a default avatar
    return 'https://images.hive.blog/0x0/https://files.peakd.com/file/peakd-hive/avatar/avatar.jpg';
  };

  if (!hiveUser) {
    return (
      <div className="flex-1 overflow-y-auto bg-[#0A0A14]">
        <div className="max-w-4xl mx-auto p-6">
          <div className="text-center py-12">
            <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h2 className="text-xl font-semibold text-gray-600 mb-2">No Profile Found</h2>
            <p className="text-gray-500">Please log in to view your profile.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-[#0A0A14]">
      <div className="flex">
        {/* Main Content */}
        <div className="flex-1 max-w-6xl mx-auto">
          {/* Header */}
          <div className="flex items-center gap-4 p-6 border-b border-white/10">
            <button className="p-2 hover:bg-white/10 rounded-full transition-colors">
              <ArrowLeft className="w-5 h-5 text-white/70" />
            </button>
            <h1 className="text-xl font-semibold text-white">{hiveUser.username}</h1>
          </div>

          {/* Profile Banner */}
          <div className="relative h-48 bg-gradient-to-r from-blue-500 to-purple-600">
            <Image 
              src={getBannerImage()}
              alt="Profile banner"
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
            />
          </div>

          {/* Profile Info */}
          <div className="relative px-6 pb-6">
            {/* Avatar */}
            <div className="relative -mt-16 mb-4">
              <div className="w-32 h-32 rounded-full border-4 border-white overflow-hidden bg-gray-100">
                <Image 
                  src={getAvatarImage()}
                  alt={`${hiveUser.username} avatar`}
                  width={128}
                  height={128}
                  className="w-full h-full object-cover"
                />
              </div>
              {/* Reputation Badge */}
              <div className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-black border-2 border-white flex items-center justify-center">
                <span className="text-sm font-bold text-white">
                  {hiveUser.reputation || 25}
                </span>
              </div>
            </div>

            {/* User Info */}
            <div className="mb-6">
              <h2 className="text-2xl font-bold text-white mb-1">
                {hiveUser.metadata?.profile?.name || hiveUser.username}
              </h2>
              <p className="text-white/70 mb-4">@{hiveUser.username}</p>
              
              {hiveUser.metadata?.profile?.about && (
                <p className="text-white/80 mb-4">{hiveUser.metadata.profile.about}</p>
              )}

              {/* Stats */}
              <div className="flex gap-6 text-sm">
                <div className="text-center">
                  <div className="font-semibold text-white">{userStats.following}</div>
                  <div className="text-white/60">Following</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-white">{userStats.followers}</div>
                  <div className="text-white/60">Followers</div>
                </div>
                <div className="text-center">
                  <div className="font-semibold text-white">{userStats.posts}</div>
                  <div className="text-white/60">Posts</div>
                </div>
              </div>
            </div>

            {/* Content Tabs */}
            <div className="border-b border-white/10 mb-6">
              <nav className="flex space-x-8">
                <button className="py-2 px-1 border-b-2 border-orange-500 text-orange-400 font-medium">
                  Posts
                </button>
                <button className="py-2 px-1 border-b-2 border-transparent text-white/60 hover:text-white/80">
                  Comments
                </button>
                <button className="py-2 px-1 border-b-2 border-transparent text-white/60 hover:text-white/80">
                  Wallet
                </button>
              </nav>
            </div>

            {/* Posts List */}
            <div className="space-y-4">
              {loading ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="bg-white/5 border border-white/10 rounded-lg p-6">
                      <div className="animate-pulse">
                        <div className="flex items-center gap-3 mb-4">
                          <div className="w-10 h-10 bg-white/10 rounded-full"></div>
                          <div className="flex-1">
                            <div className="h-4 bg-white/10 rounded w-1/4 mb-2"></div>
                            <div className="h-3 bg-white/10 rounded w-1/6"></div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="h-4 bg-white/10 rounded w-3/4"></div>
                          <div className="h-4 bg-white/10 rounded w-1/2"></div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : userPosts.length > 0 ? (
                userPosts.map((post) => (
                  <div key={post.id} className="bg-white/5 border border-white/10 rounded-lg p-6 hover:bg-white/10 transition-colors">
                    <div className="flex items-start gap-3 mb-4">
                      <div className="w-10 h-10 rounded-full overflow-hidden bg-white/10">
                        <Image
                          src={getAvatarImage()}
                          alt={`${post.author} avatar`}
                          width={40}
                          height={40}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-white">{post.author}</span>
                          <span className="text-white/70">@{post.author}</span>
                          <span className="text-white/50">•</span>
                          <span className="text-white/70 text-sm">{formatDate(post.created)}</span>
                        </div>
                        <h3 className="font-semibold text-white mb-2">{post.title}</h3>
                        <p className="text-white/80 mb-4">{post.body}</p>
                        
                        {/* Post Actions */}
                        <div className="flex items-center gap-6 text-white/60">
                          <button className="flex items-center gap-2 hover:text-red-400 transition-colors">
                            <Heart className="w-4 h-4" />
                            <span className="text-sm">{post.net_votes}</span>
                          </button>
                          <button className="flex items-center gap-2 hover:text-blue-400 transition-colors">
                            <MessageCircle className="w-4 h-4" />
                            <span className="text-sm">{post.children}</span>
                          </button>
                          <button className="flex items-center gap-2 hover:text-green-400 transition-colors">
                            <Share2 className="w-4 h-4" />
                            <span className="text-sm">Share</span>
                          </button>
                          <button className="ml-auto p-1 hover:bg-white/10 rounded-full transition-colors">
                            <MoreHorizontal className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="text-center py-12">
                  <MessageCircle className="w-16 h-16 text-white/40 mx-auto mb-4" />
                  <h3 className="text-lg font-semibold text-white/80 mb-2">No posts yet</h3>
                  <p className="text-white/60">Start sharing your insights with the Sports Arena community!</p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Sidebar */}
        <RightSidebar 
          posts={[]} 
          isLoaded={!loading}
          onNavigateToProfile={() => {}}
        />
      </div>
    </div>
  );
}