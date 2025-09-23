import React from 'react';
import { 
  Trophy, 
  Award, 
  Users, 
  TrendingUp, 
  MessageSquare, 
  Heart, 
  Calendar, 
  Star, 
  Zap, 
  Target,
  Crown,
  Flame,
  Activity,
  ThumbsUp,
  Eye,
  Clock,
  CheckCircle
} from 'lucide-react';

interface BadgeIconProps {
  iconName: string;
  className?: string;
}

export const BadgeIcon: React.FC<BadgeIconProps> = ({ iconName, className = "w-4 h-4" }) => {
  const iconMap: Record<string, React.ReactNode> = {
    'MessageSquare': <MessageSquare className={className} />,
    'Activity': <Activity className={className} />,
    'TrendingUp': <TrendingUp className={className} />,
    'Zap': <Zap className={className} />,
    'Crown': <Crown className={className} />,
    'Calendar': <Calendar className={className} />,
    'Flame': <Flame className={className} />,
    'Heart': <Heart className={className} />,
    'ThumbsUp': <ThumbsUp className={className} />,
    'Star': <Star className={className} />,
    'Award': <Award className={className} />,
    'Target': <Target className={className} />,
    'Eye': <Eye className={className} />,
    'Users': <Users className={className} />,
    'Clock': <Clock className={className} />,
    'Trophy': <Trophy className={className} />,
    'CheckCircle': <CheckCircle className={className} />
  };
  
  return <>{iconMap[iconName] || <Trophy className={className} />}</>;
};
