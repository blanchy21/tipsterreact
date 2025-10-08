// Adapter to convert Hive user data to app's User interface
import { HiveUser, HiveUserMetadata } from './types';
import { User } from '../types';

/**
 * Convert Hive user to app User format
 * This makes Hive users compatible with existing components
 */
export function hiveUserToAppUser(hiveUser: HiveUser, metadata?: HiveUserMetadata | null): User {
  const profileImage = metadata?.profile?.profile_image || 
                       `https://images.hive.blog/u/${hiveUser.username}/avatar`;
  
  // Use @username as the primary identifier
  const handle = `@${hiveUser.username}`;
  
  return {
    id: hiveUser.username, // Use username as ID for Hive users
    name: handle, // Use handle as name for simplicity
    handle: handle,
    avatar: profileImage,
    // Optional extended fields
    bio: metadata?.profile?.about || metadata?.sportsarena?.bio,
    location: metadata?.profile?.location,
    website: metadata?.profile?.website,
    coverPhoto: metadata?.profile?.cover_image,
    memberSince: metadata?.sportsarena?.createdAt || new Date().toISOString(),
    followers: metadata?.sportsarena?.followers || [],
    following: metadata?.sportsarena?.following || [],
    followersCount: metadata?.sportsarena?.followers?.length || 0,
    followingCount: metadata?.sportsarena?.following?.length || 0,
    specializations: metadata?.sportsarena?.favoriteSports || [],
  };
}

/**
 * Get user avatar URL from Hive
 * Handles various Hive image hosting services
 */
export function getHiveAvatarUrl(username: string, metadata?: HiveUserMetadata | null): string {
  // Try to get from metadata first
  if (metadata?.profile?.profile_image) {
    return metadata.profile.profile_image;
  }
  
  // Fallback to Hive's default avatar service
  return `https://images.hive.blog/u/${username}/avatar`;
}

/**
 * Get user cover image from Hive
 */
export function getHiveCoverUrl(metadata?: HiveUserMetadata | null): string {
  if (metadata?.profile?.cover_image) {
    return metadata.profile.cover_image;
  }
  
  // Default cover image
  return 'https://images.unsplash.com/photo-1579546929518-9e396f3cc809?w=800&h=200&fit=crop';
}

/**
 * Get display name for Hive user
 */
export function getHiveDisplayName(username: string, metadata?: HiveUserMetadata | null): string {
  return metadata?.profile?.name || username;
}

