// Hive Authentication Types
export interface HiveUser {
  username: string;
  publicKeys?: {
    posting: string;
    active?: string;
  };
  metadata?: HiveUserMetadata;
  authMethod: 'keychain' | 'hivesigner';
  reputation?: number;
}

export interface HiveUserMetadata {
  profile?: {
    name?: string;
    about?: string;
    profile_image?: string;
    cover_image?: string;
    website?: string;
    location?: string;
  };
  // Custom metadata for our app
  sportsarena?: {
    bio?: string;
    favoriteSports?: string[];
    followers?: string[];
    following?: string[];
    createdAt?: string;
  };
}

// Hive Post Types (for custom_json operations)
export interface HiveSportsArenaPost {
  author: string;
  permlink: string;
  content: string;
  imageUrl?: string;
  sport?: string;
  createdAt: number;
  likes: string[]; // Array of usernames who liked
  comments: HiveSportsArenaComment[];
}

export interface HiveSportsArenaComment {
  id: string;
  author: string;
  content: string;
  createdAt: number;
  parentId?: string; // For nested comments
}

// Hive Follow operation
export interface HiveFollowOperation {
  follower: string;
  following: string;
  what: string[]; // ['blog'] for follow, [] for unfollow
}

// Hive Notification
export interface HiveNotification {
  id: string;
  type: 'like' | 'comment' | 'follow' | 'mention';
  fromUser: string;
  toUser: string;
  postPermlink?: string;
  content?: string;
  createdAt: number;
  read: boolean;
}

// Custom JSON operation types
export type HiveCustomJsonId = 
  | 'sportsarena_post' 
  | 'sportsarena_comment' 
  | 'sportsarena_like' 
  | 'sportsarena_notification'
  | 'sportsarena_profile';

export interface HiveKeychainResponse {
  success: boolean;
  result?: any;
  error?: string;
  message?: string;
}

