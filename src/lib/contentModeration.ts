// Content Moderation System
export interface ModerationResult {
  isApproved: boolean;
  reason?: string;
  confidence: number;
  flaggedWords?: string[];
  suggestions?: string[];
}

export interface ModerationRule {
  id: string;
  type: 'spam' | 'hate' | 'harassment' | 'inappropriate' | 'off-topic' | 'duplicate';
  pattern: RegExp | string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  action: 'flag' | 'block' | 'review';
  message: string;
}

// Basic content moderation rules
const MODERATION_RULES: ModerationRule[] = [
  // Spam detection
  {
    id: 'spam-urls',
    type: 'spam',
    pattern: /(https?:\/\/[^\s]+)/g,
    severity: 'medium',
    action: 'flag',
    message: 'Please avoid posting external links without context'
  },
  {
    id: 'spam-repeated-chars',
    type: 'spam',
    pattern: /(.)\1{4,}/g,
    severity: 'low',
    action: 'flag',
    message: 'Please avoid excessive repetition of characters'
  },
  {
    id: 'spam-caps',
    type: 'spam',
    pattern: /[A-Z]{10,}/g,
    severity: 'low',
    action: 'flag',
    message: 'Please avoid excessive use of capital letters'
  },

  // Hate speech detection (basic)
  {
    id: 'hate-racial',
    type: 'hate',
    pattern: /\b(nigger|chink|spic|kike|wetback|towelhead)\b/gi,
    severity: 'critical',
    action: 'block',
    message: 'Content contains racial slurs and will not be tolerated'
  },
  {
    id: 'hate-gender',
    type: 'hate',
    pattern: /\b(whore|slut|bitch|cunt)\b/gi,
    severity: 'high',
    action: 'block',
    message: 'Content contains gender-based slurs and will not be tolerated'
  },

  // Harassment detection
  {
    id: 'harassment-threats',
    type: 'harassment',
    pattern: /\b(kill|murder|hurt|harm|beat|attack)\s+(you|them|him|her)\b/gi,
    severity: 'critical',
    action: 'block',
    message: 'Threats of violence are not allowed'
  },
  {
    id: 'harassment-bullying',
    type: 'harassment',
    pattern: /\b(stupid|idiot|moron|dumb|retard)\b/gi,
    severity: 'medium',
    action: 'flag',
    message: 'Please be respectful in your discussions'
  },

  // Inappropriate content
  {
    id: 'inappropriate-sexual',
    type: 'inappropriate',
    pattern: /\b(sex|porn|nude|naked|fuck|shit|damn|hell)\b/gi,
    severity: 'medium',
    action: 'flag',
    message: 'Please keep content appropriate for all audiences'
  },

  // Off-topic detection
  {
    id: 'off-topic-politics',
    type: 'off-topic',
    pattern: /\b(trump|biden|election|politics|democrat|republican|liberal|conservative)\b/gi,
    severity: 'high',
    action: 'block',
    message: 'This is a sports-only platform. Political discussions are not allowed'
  },
  {
    id: 'off-topic-religion',
    type: 'off-topic',
    pattern: /\b(god|jesus|christ|allah|buddha|hindu|religion|church|mosque|temple)\b/gi,
    severity: 'high',
    action: 'block',
    message: 'This is a sports-only platform. Religious discussions are not allowed'
  }
];

// Sports-related positive patterns (to help with context)
const SPORTS_PATTERNS = [
  /\b(football|soccer|basketball|tennis|baseball|hockey|cricket|golf|boxing|mma|rugby|volleyball|badminton|table tennis|snooker|darts|cycling|formula 1|motogp|nba|mlb|nhl|nfl|premier league|champions league|world cup|olympics)\b/gi,
  /\b(team|player|coach|referee|stadium|arena|field|court|pitch|match|game|season|league|tournament|championship|final|semifinal|quarterfinal|playoff)\b/gi,
  /\b(score|goal|point|win|loss|draw|tie|victory|defeat|champion|winner|loser|mvp|player of the match)\b/gi
];

export class ContentModerator {
  private rules: ModerationRule[];

  constructor(customRules: ModerationRule[] = []) {
    this.rules = [...MODERATION_RULES, ...customRules];
  }

  /**
   * Moderate text content
   */
  moderateText(content: string, title?: string): ModerationResult {
    const fullText = `${title || ''} ${content}`.toLowerCase();
    const flaggedWords: string[] = [];
    const suggestions: string[] = [];
    let maxSeverity: 'low' | 'medium' | 'high' | 'critical' = 'low';
    let shouldBlock = false;

    // Check against moderation rules
    for (const rule of this.rules) {
      const pattern = typeof rule.pattern === 'string' 
        ? new RegExp(rule.pattern, 'gi') 
        : rule.pattern;
      
      const matches = fullText.match(pattern);
      if (matches) {
        flaggedWords.push(...matches);
        
        // Update severity
        if (this.getSeverityLevel(rule.severity) > this.getSeverityLevel(maxSeverity)) {
          maxSeverity = rule.severity;
        }

        // Check if should block
        if (rule.action === 'block') {
          shouldBlock = true;
        }

        // Add suggestion
        if (rule.action === 'flag') {
          suggestions.push(rule.message);
        }
      }
    }

    // Check if content is sports-related
    const isSportsRelated = SPORTS_PATTERNS.some(pattern => pattern.test(fullText));
    
    // Calculate confidence based on various factors
    const confidence = this.calculateConfidence(fullText, flaggedWords, isSportsRelated);

    return {
      isApproved: !shouldBlock && (isSportsRelated || confidence > 0.3),
      reason: shouldBlock ? 'Content violates community guidelines' : 
              !isSportsRelated ? 'Content appears to be off-topic for a sports platform' : undefined,
      confidence,
      flaggedWords: flaggedWords.length > 0 ? Array.from(new Set(flaggedWords)) : undefined,
      suggestions: suggestions.length > 0 ? suggestions : undefined
    };
  }

  /**
   * Moderate post data
   */
  moderatePost(postData: {
    title: string;
    content: string;
    tags: string[];
    sport: string;
  }): ModerationResult {
    const textResult = this.moderateText(postData.content, postData.title);
    
    // Additional checks for post-specific data
    const tagResult = this.moderateTags(postData.tags);
    const sportResult = this.moderateSport(postData.sport);

    // Combine results
    const isApproved = textResult.isApproved && tagResult.isApproved && sportResult.isApproved;
    const allFlaggedWords = [
      ...(textResult.flaggedWords || []),
      ...(tagResult.flaggedWords || []),
      ...(sportResult.flaggedWords || [])
    ];
    const allSuggestions = [
      ...(textResult.suggestions || []),
      ...(tagResult.suggestions || []),
      ...(sportResult.suggestions || [])
    ];

    return {
      isApproved,
      reason: !isApproved ? (textResult.reason || tagResult.reason || sportResult.reason) : undefined,
      confidence: Math.min(textResult.confidence, tagResult.confidence, sportResult.confidence),
      flaggedWords: allFlaggedWords.length > 0 ? Array.from(new Set(allFlaggedWords)) : undefined,
      suggestions: allSuggestions.length > 0 ? allSuggestions : undefined
    };
  }

  /**
   * Moderate comment content
   */
  moderateComment(content: string): ModerationResult {
    return this.moderateText(content);
  }

  /**
   * Moderate user profile data
   */
  moderateProfile(profileData: {
    name: string;
    bio: string;
    location: string;
  }): ModerationResult {
    const fullText = `${profileData.name} ${profileData.bio} ${profileData.location}`;
    return this.moderateText(fullText);
  }

  private moderateTags(tags: string[]): ModerationResult {
    const tagText = tags.join(' ');
    return this.moderateText(tagText);
  }

  private moderateSport(sport: string): ModerationResult {
    // Check if sport is in our allowed list
    const allowedSports = [
      'Football', 'Basketball', 'Tennis', 'Baseball', 'Hockey', 'Cricket',
      'Golf', 'Boxing', 'MMA', 'Rugby', 'Volleyball', 'Badminton',
      'Table Tennis', 'Snooker', 'Darts', 'Cycling', 'Formula 1', 'MotoGP',
      'American Football', 'NBA', 'MLB', 'NHL', 'NFL', 'All Sports'
    ];

    const isAllowed = allowedSports.some(allowed => 
      allowed.toLowerCase() === sport.toLowerCase()
    );

    return {
      isApproved: isAllowed,
      reason: !isAllowed ? 'Sport not recognized or not allowed' : undefined,
      confidence: isAllowed ? 1.0 : 0.0
    };
  }

  private getSeverityLevel(severity: string): number {
    const levels = { low: 1, medium: 2, high: 3, critical: 4 };
    return levels[severity as keyof typeof levels] || 0;
  }

  private calculateConfidence(text: string, flaggedWords: string[], isSportsRelated: boolean): number {
    let confidence = 0.5; // Base confidence

    // Increase confidence for sports-related content
    if (isSportsRelated) {
      confidence += 0.3;
    }

    // Decrease confidence for flagged content
    if (flaggedWords.length > 0) {
      confidence -= Math.min(0.4, flaggedWords.length * 0.1);
    }

    // Increase confidence for longer, more detailed content
    if (text.length > 100) {
      confidence += 0.1;
    }

    // Increase confidence for content with proper structure
    if (text.includes('.') && text.includes(' ')) {
      confidence += 0.1;
    }

    return Math.max(0, Math.min(1, confidence));
  }

  /**
   * Add custom moderation rule
   */
  addRule(rule: ModerationRule): void {
    this.rules.push(rule);
  }

  /**
   * Remove moderation rule
   */
  removeRule(ruleId: string): void {
    this.rules = this.rules.filter(rule => rule.id !== ruleId);
  }

  /**
   * Get all moderation rules
   */
  getRules(): ModerationRule[] {
    return [...this.rules];
  }
}

// Default content moderator instance
export const contentModerator = new ContentModerator();

// Helper functions for easy use
export const moderatePost = (postData: any) => contentModerator.moderatePost(postData);
export const moderateComment = (content: string) => contentModerator.moderateComment(content);
export const moderateProfile = (profileData: any) => contentModerator.moderateProfile(profileData);
