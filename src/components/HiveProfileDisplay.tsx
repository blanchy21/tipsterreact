'use client';

import { useEffect, useState } from 'react';
import { useHiveAuth } from '@/lib/hooks/useHiveAuth';
import { getUserMetadata, getFollowers, getFollowing, getVotingPower } from '@/lib/hive/hiveUtils';
import { HiveUserMetadata } from '@/lib/hive/types';
import Image from 'next/image';

export default function HiveProfileDisplay() {
  const { user, signOut } = useHiveAuth();
  const [metadata, setMetadata] = useState<HiveUserMetadata | null>(null);
  const [followers, setFollowers] = useState<string[]>([]);
  const [following, setFollowing] = useState<string[]>([]);
  const [votingPower, setVotingPower] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const loadUserData = async () => {
      try {
        setLoading(true);
        
        // Load user metadata and stats in parallel
        const [meta, followersList, followingList, vp] = await Promise.all([
          getUserMetadata(user.username),
          getFollowers(user.username, 100),
          getFollowing(user.username, 100),
          getVotingPower(user.username),
        ]);

        setMetadata(meta);
        setFollowers(followersList);
        setFollowing(followingList);
        setVotingPower(vp);
      } catch (error) {
        console.error('Error loading user data:', error);
      } finally {
        setLoading(false);
      }
    };

    loadUserData();
  }, [user]);

  if (!user) {
    return null;
  }

  if (loading) {
    return (
      <div className="w-full max-w-2xl mx-auto p-6 bg-white/5 rounded-lg border border-white/10">
        <div className="flex items-center justify-center py-12">
          <div className="w-8 h-8 border-2 border-violet-500 border-t-transparent rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  const profileImage = metadata?.profile?.profile_image || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=200&h=200&fit=crop&crop=face';
  const coverImage = metadata?.profile?.cover_image || 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800&h=200&fit=crop';
  const displayName = metadata?.profile?.name || user.username;
  const bio = metadata?.profile?.about || 'No bio available';
  const website = metadata?.profile?.website;
  const location = metadata?.profile?.location;

  return (
    <div className="w-full max-w-2xl mx-auto bg-white/5 rounded-lg border border-white/10 overflow-hidden">
      {/* Cover Image */}
      <div className="relative h-48 bg-gradient-to-r from-violet-600 to-fuchsia-600">
        <Image
          src={coverImage}
          alt="Cover"
          fill
          className="object-cover"
        />
      </div>

      {/* Profile Info */}
      <div className="relative px-6 pb-6">
        {/* Avatar */}
        <div className="relative -mt-16 mb-4">
          <div className="relative w-32 h-32 rounded-full border-4 border-[#0A0A14] overflow-hidden bg-white/10">
            <Image
              src={profileImage}
              alt={displayName}
              fill
              className="object-cover"
            />
          </div>
          {/* Auth Method Badge */}
          <div className="absolute bottom-2 right-2 bg-red-600 text-white text-xs px-2 py-1 rounded-full flex items-center gap-1">
            {user.authMethod === 'keychain' ? (
              <>
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" />
                </svg>
                <span>Keychain</span>
              </>
            ) : (
              <span>Hivesigner</span>
            )}
          </div>
        </div>

        {/* User Info */}
        <div className="mb-4">
          <h2 className="text-2xl font-bold text-white mb-1">{displayName}</h2>
          <p className="text-white/60">@{user.username}</p>
        </div>

        {/* Bio */}
        {bio && (
          <p className="text-white/80 mb-4">{bio}</p>
        )}

        {/* Additional Info */}
        <div className="flex flex-wrap gap-4 mb-4 text-sm text-white/60">
          {location && (
            <div className="flex items-center gap-1">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>{location}</span>
            </div>
          )}
          {website && (
            <a
              href={website}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1 hover:text-violet-400 transition-colors"
            >
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              <span>{website.replace(/^https?:\/\//, '')}</span>
            </a>
          )}
        </div>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-4 mb-6">
          <div className="text-center p-3 bg-white/5 rounded-lg">
            <div className="text-2xl font-bold text-white">{followers.length}</div>
            <div className="text-sm text-white/60">Followers</div>
          </div>
          <div className="text-center p-3 bg-white/5 rounded-lg">
            <div className="text-2xl font-bold text-white">{following.length}</div>
            <div className="text-sm text-white/60">Following</div>
          </div>
          <div className="text-center p-3 bg-white/5 rounded-lg">
            <div className="text-2xl font-bold text-white">{votingPower.toFixed(0)}%</div>
            <div className="text-sm text-white/60">Voting Power</div>
          </div>
        </div>

        {/* Hive Account Info */}
        <div className="p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg mb-4">
          <div className="flex items-start gap-2">
            <svg className="w-5 h-5 text-blue-400 mt-0.5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" />
            </svg>
            <div className="flex-1">
              <p className="text-blue-300 text-sm font-medium mb-1">Hive Blockchain Account</p>
              <p className="text-blue-200/80 text-xs">
                Your data is stored on the Hive blockchain, giving you full ownership and control.
              </p>
              <a
                href={`https://peakd.com/@${user.username}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-2 text-xs text-blue-300 hover:text-blue-200 underline"
              >
                View on PeakD →
              </a>
            </div>
          </div>
        </div>

        {/* Sign Out Button */}
        <button
          onClick={() => signOut()}
          className="w-full border border-red-500/50 bg-red-500/10 text-red-400 py-3 px-6 rounded-lg font-semibold hover:bg-red-500/20 transition-all duration-200"
        >
          Sign Out
        </button>
      </div>
    </div>
  );
}

