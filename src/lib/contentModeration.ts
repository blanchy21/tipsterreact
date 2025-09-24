// Content moderation utilities
export interface ModerationResult {
  isApproved: boolean;
  reason?: string;
  confidence: number;
  flaggedWords?: string[];
  suggestions?: string[];
}

// Basic profanity filter (in a real app, you'd use a more sophisticated service)
const PROFANITY_WORDS = [
  'spam', 'scam', 'fake', 'hate', 'abuse', 'harassment',
  // Add more as needed
];

// Spam detection patterns
const SPAM_PATTERNS = [
  /(.)\1{4,}/g, // Repeated characters (e.g., "aaaaa")
  /https?:\/\/[^\s]+/g, // URLs (basic detection)
  /@\w+/g, // Mentions (could be spam)
];

// Basic content validation
export const moderateContent = (content: string): ModerationResult => {
  const lowerContent = content.toLowerCase();
  
  // Check for profanity
  const flaggedWords = PROFANITY_WORDS.filter(word => 
    lowerContent.includes(word.toLowerCase())
  );

  // Check for spam patterns
  const spamDetected = SPAM_PATTERNS.some(pattern => pattern.test(content));

  // Check message length (very long messages might be spam)
  const isTooLong = content.length > 1000;

  // Check for excessive repetition
  const hasExcessiveRepetition = /(.)\1{10,}/.test(content);

  // Calculate confidence score
  let confidence = 1.0;
  let reasons: string[] = [];

  if (flaggedWords.length > 0) {
    confidence -= 0.3;
    reasons.push(`Contains flagged words: ${flaggedWords.join(', ')}`);
  }

  if (spamDetected) {
    confidence -= 0.4;
    reasons.push('Contains spam patterns');
  }

  if (isTooLong) {
    confidence -= 0.2;
    reasons.push('Message is too long');
  }

  if (hasExcessiveRepetition) {
    confidence -= 0.3;
    reasons.push('Contains excessive repetition');
  }

  const isApproved = confidence > 0.5;

  return {
    isApproved,
    reason: reasons.length > 0 ? reasons.join('; ') : undefined,
    confidence,
    flaggedWords: flaggedWords.length > 0 ? flaggedWords : undefined,
    suggestions: isApproved ? [] : [
      'Try to be more constructive',
      'Avoid repetitive content',
      'Keep messages concise and relevant'
    ]
  };
};

// Report types
export enum ReportType {
  SPAM = 'spam',
  HARASSMENT = 'harassment',
  INAPPROPRIATE = 'inappropriate',
  OFF_TOPIC = 'off_topic',
  OTHER = 'other'
}

export interface ReportData {
  id: string;
  reporterId: string;
  reporterName: string;
  messageId: string;
  roomId: string;
  type: ReportType;
  reason: string;
  timestamp: number;
  status: 'pending' | 'reviewed' | 'resolved' | 'dismissed';
  adminNotes?: string;
}

// Content scoring for automatic moderation
export const calculateContentScore = (content: string): number => {
  let score = 0;
  const lowerContent = content.toLowerCase();

  // Positive indicators
  if (content.length > 10 && content.length < 200) score += 0.2;
  if (content.includes('?')) score += 0.1; // Questions are good
  if (content.includes('!')) score += 0.05; // Enthusiasm
  if (content.match(/\b(thanks?|thank you|appreciate)\b/)) score += 0.3;

  // Negative indicators
  if (lowerContent.includes('spam')) score -= 0.5;
  if (lowerContent.includes('scam')) score -= 0.5;
  if (content.length > 500) score -= 0.3; // Too long
  if (/(.)\1{5,}/.test(content)) score -= 0.4; // Repetition
  const urlMatches = content.match(/https?:\/\/[^\s]+/g);
  if (urlMatches && urlMatches.length > 2) score -= 0.3; // Multiple URLs

  return Math.max(0, Math.min(1, score));
};

// Auto-moderation based on content score
export const shouldAutoModerate = (content: string): boolean => {
  const score = calculateContentScore(content);
  return score < 0.3; // Auto-moderate if score is below 30%
};

// Generate moderation suggestions
export const generateModerationSuggestions = (content: string): string[] => {
  const suggestions: string[] = [];
  
  if (content.length > 500) {
    suggestions.push('Consider shortening your message');
  }
  
  if (/(.)\1{5,}/.test(content)) {
    suggestions.push('Avoid excessive repetition');
  }
  
  const urlMatches = content.match(/https?:\/\/[^\s]+/g);
  if (urlMatches && urlMatches.length > 1) {
    suggestions.push('Limit the number of links in your message');
  }
  
  if (content.length < 5) {
    suggestions.push('Please provide more context in your message');
  }

  return suggestions;
};