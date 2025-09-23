// Badge system types and logic

export interface Badge {
  id: string;
  title: string;
  description: string;
  iconName: string; // Name of the Lucide icon component
  color: string;
  category: 'posting' | 'engagement' | 'social' | 'milestone' | 'special';
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
  unlockedAt?: string;
  progress?: number; // 0-100 for progress towards unlocking
  requirements: {
    type: 'posts' | 'likes' | 'comments' | 'followers' | 'following' | 'streak' | 'engagement_rate' | 'views' | 'days_active';
    value: number;
    timeframe?: 'daily' | 'weekly' | 'monthly' | 'all_time';
  }[];
}

export interface UserBadgeData {
  userId: string;
  badges: Badge[];
  totalPoints: number;
  level: number;
  lastUpdated: string;
}

// Badge definitions
export const BADGE_DEFINITIONS: Badge[] = [
  // POSTING BADGES
  {
    id: 'first_post',
    title: 'First Steps',
    description: 'Created your first post',
    iconName: 'MessageSquare',
    color: 'blue',
    category: 'posting',
    rarity: 'common',
    requirements: [{ type: 'posts', value: 1 }]
  },
  {
    id: 'regular_poster',
    title: 'Regular Poster',
    description: 'Posted 10 times',
    iconName: 'Activity',
    color: 'green',
    category: 'posting',
    rarity: 'common',
    requirements: [{ type: 'posts', value: 10 }]
  },
  {
    id: 'frequent_poster',
    title: 'Frequent Poster',
    description: 'Posted 50 times',
    iconName: 'TrendingUp',
    color: 'purple',
    category: 'posting',
    rarity: 'uncommon',
    requirements: [{ type: 'posts', value: 50 }]
  },
  {
    id: 'prolific_writer',
    title: 'Prolific Writer',
    description: 'Posted 100 times',
    iconName: 'Zap',
    color: 'orange',
    category: 'posting',
    rarity: 'rare',
    requirements: [{ type: 'posts', value: 100 }]
  },
  {
    id: 'content_creator',
    title: 'Content Creator',
    description: 'Posted 500 times',
    iconName: 'Crown',
    color: 'gold',
    category: 'posting',
    rarity: 'epic',
    requirements: [{ type: 'posts', value: 500 }]
  },
  {
    id: 'daily_poster',
    title: 'Daily Poster',
    description: 'Posted every day for 7 days',
    iconName: 'Calendar',
    color: 'emerald',
    category: 'posting',
    rarity: 'uncommon',
    requirements: [{ type: 'streak', value: 7 }]
  },
  {
    id: 'weekly_warrior',
    title: 'Weekly Warrior',
    description: 'Posted every day for 30 days',
    iconName: 'Flame',
    color: 'red',
    category: 'posting',
    rarity: 'rare',
    requirements: [{ type: 'streak', value: 30 }]
  },

  // ENGAGEMENT BADGES
  {
    id: 'first_like',
    title: 'First Like',
    description: 'Received your first like',
    iconName: 'Heart',
    color: 'pink',
    category: 'engagement',
    rarity: 'common',
    requirements: [{ type: 'likes', value: 1 }]
  },
  {
    id: 'popular_post',
    title: 'Popular Post',
    description: 'Received 100 total likes',
    iconName: 'ThumbsUp',
    color: 'blue',
    category: 'engagement',
    rarity: 'common',
    requirements: [{ type: 'likes', value: 100 }]
  },
  {
    id: 'viral_content',
    title: 'Viral Content',
    description: 'Received 1,000 total likes',
    iconName: 'Star',
    color: 'purple',
    category: 'engagement',
    rarity: 'uncommon',
    requirements: [{ type: 'likes', value: 1000 }]
  },
  {
    id: 'engagement_master',
    title: 'Engagement Master',
    description: 'Received 10,000 total likes',
    iconName: 'Award',
    color: 'gold',
    category: 'engagement',
    rarity: 'epic',
    requirements: [{ type: 'likes', value: 10000 }]
  },
  {
    id: 'commenter',
    title: 'Commenter',
    description: 'Made 10 comments',
    iconName: 'MessageSquare',
    color: 'green',
    category: 'engagement',
    rarity: 'common',
    requirements: [{ type: 'comments', value: 10 }]
  },
  {
    id: 'active_commenter',
    title: 'Active Commenter',
    description: 'Made 100 comments',
    iconName: 'Target',
    color: 'blue',
    category: 'engagement',
    rarity: 'uncommon',
    requirements: [{ type: 'comments', value: 100 }]
  },
  {
    id: 'high_engagement',
    title: 'High Engagement',
    description: 'Achieved 80% engagement rate',
    iconName: 'TrendingUp',
    color: 'emerald',
    category: 'engagement',
    rarity: 'rare',
    requirements: [{ type: 'engagement_rate', value: 80 }]
  },
  {
    id: 'view_magnet',
    title: 'View Magnet',
    description: 'Received 10,000 total views',
    iconName: 'Eye',
    color: 'purple',
    category: 'engagement',
    rarity: 'uncommon',
    requirements: [{ type: 'views', value: 10000 }]
  },

  // SOCIAL BADGES
  {
    id: 'first_follower',
    title: 'First Follower',
    description: 'Gained your first follower',
    iconName: 'Users',
    color: 'blue',
    category: 'social',
    rarity: 'common',
    requirements: [{ type: 'followers', value: 1 }]
  },
  {
    id: 'growing_audience',
    title: 'Growing Audience',
    description: 'Gained 10 followers',
    iconName: 'TrendingUp',
    color: 'green',
    category: 'social',
    rarity: 'common',
    requirements: [{ type: 'followers', value: 10 }]
  },
  {
    id: 'influencer',
    title: 'Influencer',
    description: 'Gained 100 followers',
    iconName: 'Star',
    color: 'purple',
    category: 'social',
    rarity: 'uncommon',
    requirements: [{ type: 'followers', value: 100 }]
  },
  {
    id: 'thought_leader',
    title: 'Thought Leader',
    description: 'Gained 1,000 followers',
    iconName: 'Crown',
    color: 'gold',
    category: 'social',
    rarity: 'rare',
    requirements: [{ type: 'followers', value: 1000 }]
  },
  {
    id: 'community_builder',
    title: 'Community Builder',
    description: 'Following 50 people',
    iconName: 'Users',
    color: 'blue',
    category: 'social',
    rarity: 'common',
    requirements: [{ type: 'following', value: 50 }]
  },

  // MILESTONE BADGES
  {
    id: 'week_active',
    title: 'Week Active',
    description: 'Active for 7 days',
    iconName: 'Calendar',
    color: 'green',
    category: 'milestone',
    rarity: 'common',
    requirements: [{ type: 'days_active', value: 7 }]
  },
  {
    id: 'month_active',
    title: 'Month Active',
    description: 'Active for 30 days',
    iconName: 'Clock',
    color: 'blue',
    category: 'milestone',
    rarity: 'uncommon',
    requirements: [{ type: 'days_active', value: 30 }]
  },
  {
    id: 'year_active',
    title: 'Year Active',
    description: 'Active for 365 days',
    iconName: 'Trophy',
    color: 'gold',
    category: 'milestone',
    rarity: 'epic',
    requirements: [{ type: 'days_active', value: 365 }]
  },

  // SPECIAL BADGES
  {
    id: 'early_adopter',
    title: 'Early Adopter',
    description: 'Joined in the first month',
    iconName: 'Zap',
    color: 'purple',
    category: 'special',
    rarity: 'legendary',
    requirements: [{ type: 'days_active', value: 0 }] // Special logic needed
  },
  {
    id: 'verified_expert',
    title: 'Verified Expert',
    description: 'Verified sports analyst status',
    iconName: 'CheckCircle',
    color: 'emerald',
    category: 'special',
    rarity: 'epic',
    requirements: [] // Manual assignment
  }
];

export interface UserStats {
  totalPosts: number;
  totalLikes: number;
  totalComments: number;
  totalViews: number;
  followers: number;
  following: number;
  engagementRate: number;
  streak: number;
  daysActive: number;
  memberSince: string;
}

export class BadgeSystem {

  static calculateUserBadges(userStats: UserStats, userId: string): Badge[] {
    const unlockedBadges: Badge[] = [];
    
    for (const badge of BADGE_DEFINITIONS) {
      if (this.isBadgeUnlocked(badge, userStats)) {
        unlockedBadges.push({
          ...badge,
          unlockedAt: new Date().toISOString()
        });
      }
    }
    
    return unlockedBadges;
  }

  static calculateBadgeProgress(badge: Badge, userStats: UserStats): number {
    if (this.isBadgeUnlocked(badge, userStats)) {
      return 100;
    }

    let totalProgress = 0;
    let totalRequirements = badge.requirements.length;

    for (const requirement of badge.requirements) {
      const currentValue = this.getStatValue(userStats, requirement.type);
      const requiredValue = requirement.value;
      const progress = Math.min((currentValue / requiredValue) * 100, 100);
      totalProgress += progress;
    }

    return Math.round(totalProgress / totalRequirements);
  }

  static getUpcomingBadges(userStats: UserStats, limit: number = 5): Badge[] {
    const allBadges = BADGE_DEFINITIONS.map(badge => ({
      ...badge,
      progress: this.calculateBadgeProgress(badge, userStats)
    }));

    return allBadges
      .filter(badge => badge.progress < 100)
      .sort((a, b) => b.progress - a.progress)
      .slice(0, limit);
  }

  static calculateUserLevel(totalPoints: number): number {
    // Level calculation: every 100 points = 1 level
    return Math.floor(totalPoints / 100) + 1;
  }

  static calculateBadgePoints(badge: Badge): number {
    const rarityPoints = {
      'common': 10,
      'uncommon': 25,
      'rare': 50,
      'epic': 100,
      'legendary': 250
    };
    
    return rarityPoints[badge.rarity] || 10;
  }

  private static isBadgeUnlocked(badge: Badge, userStats: UserStats): boolean {
    // Special cases
    if (badge.id === 'early_adopter') {
      const daysSinceJoin = Math.floor(
        (Date.now() - new Date(userStats.memberSince).getTime()) / (1000 * 60 * 60 * 24)
      );
      return daysSinceJoin <= 30;
    }

    if (badge.id === 'verified_expert') {
      // This would be manually assigned, not calculated
      return false;
    }

    // Check all requirements
    return badge.requirements.every(requirement => {
      const currentValue = this.getStatValue(userStats, requirement.type);
      return currentValue >= requirement.value;
    });
  }

  private static getStatValue(userStats: UserStats, type: string): number {
    switch (type) {
      case 'posts':
        return userStats.totalPosts;
      case 'likes':
        return userStats.totalLikes;
      case 'comments':
        return userStats.totalComments;
      case 'followers':
        return userStats.followers;
      case 'following':
        return userStats.following;
      case 'streak':
        return userStats.streak;
      case 'engagement_rate':
        return userStats.engagementRate;
      case 'views':
        return userStats.totalViews;
      case 'days_active':
        return userStats.daysActive;
      default:
        return 0;
    }
  }

  static getBadgesByCategory(badges: Badge[]): Record<string, Badge[]> {
    return badges.reduce((acc, badge) => {
      if (!acc[badge.category]) {
        acc[badge.category] = [];
      }
      acc[badge.category].push(badge);
      return acc;
    }, {} as Record<string, Badge[]>);
  }

  static getRarityColor(rarity: string): string {
    const colors = {
      'common': 'text-gray-400',
      'uncommon': 'text-green-400',
      'rare': 'text-blue-400',
      'epic': 'text-purple-400',
      'legendary': 'text-yellow-400'
    };
    return colors[rarity as keyof typeof colors] || 'text-gray-400';
  }

  static getRarityBackground(rarity: string): string {
    const backgrounds = {
      'common': 'bg-gray-500/20 border-gray-500/30',
      'uncommon': 'bg-green-500/20 border-green-500/30',
      'rare': 'bg-blue-500/20 border-blue-500/30',
      'epic': 'bg-purple-500/20 border-purple-500/30',
      'legendary': 'bg-yellow-500/20 border-yellow-500/30'
    };
    return backgrounds[rarity as keyof typeof backgrounds] || 'bg-gray-500/20 border-gray-500/30';
  }
}
