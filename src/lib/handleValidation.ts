// Handle Validation and Security System
export interface HandleValidationResult {
  isValid: boolean;
  error?: string;
  suggestions?: string[];
}

export interface HandleChangeResult {
  success: boolean;
  error?: string;
  canChange: boolean;
  cooldownRemaining?: number;
  suggestions?: string[];
}

export class HandleValidator {
  private static readonly MIN_LENGTH = 3;
  private static readonly MAX_LENGTH = 20;
  private static readonly ALLOWED_CHARS = /^[a-zA-Z0-9_]+$/;
  private static readonly RESERVED_HANDLES = [
    'admin', 'administrator', 'moderator', 'mod', 'support', 'help',
    'api', 'www', 'mail', 'email', 'root', 'system', 'null', 'undefined',
    'sports', 'arena', 'sportsarena', 'tipster', 'betting', 'gambling', 'casino',
    'official', 'verified', 'staff', 'team', 'company', 'corp'
  ];
  private static readonly COOLDOWN_DURATION = 24 * 60 * 60 * 1000; // 24 hours in milliseconds

  /**
   * Validate handle format and content
   */
  static validateHandle(handle: string): HandleValidationResult {
    // Remove @ symbol if present
    const cleanHandle = handle.replace(/^@/, '').toLowerCase();

    // Check minimum length
    if (cleanHandle.length < this.MIN_LENGTH) {
      return {
        isValid: false,
        error: `Handle must be at least ${this.MIN_LENGTH} characters long`
      };
    }

    // Check maximum length
    if (cleanHandle.length > this.MAX_LENGTH) {
      return {
        isValid: false,
        error: `Handle must be no more than ${this.MAX_LENGTH} characters long`
      };
    }

    // Check allowed characters
    if (!this.ALLOWED_CHARS.test(cleanHandle)) {
      return {
        isValid: false,
        error: 'Handle can only contain letters, numbers, and underscores'
      };
    }

    // Check if starts with number
    if (/^\d/.test(cleanHandle)) {
      return {
        isValid: false,
        error: 'Handle cannot start with a number'
      };
    }

    // Check reserved handles
    if (this.RESERVED_HANDLES.includes(cleanHandle)) {
      return {
        isValid: false,
        error: 'This handle is reserved and cannot be used',
        suggestions: this.generateSuggestions(cleanHandle)
      };
    }

    // Check for inappropriate content (basic)
    const inappropriatePatterns = [
      /\b(admin|mod|staff|official|support|help|api|www|mail|root|system)\b/i,
      /\b(sex|porn|nude|naked|fuck|shit|damn|hell)\b/i,
      /\b(kill|murder|hurt|harm|beat|attack)\b/i
    ];

    for (const pattern of inappropriatePatterns) {
      if (pattern.test(cleanHandle)) {
        return {
          isValid: false,
          error: 'Handle contains inappropriate content',
          suggestions: this.generateSuggestions(cleanHandle)
        };
      }
    }

    return { isValid: true };
  }

  /**
   * Check if handle is available
   * TODO: Implement Hive blockchain handle checking
   */
  static async checkHandleAvailability(handle: string, currentUserId?: string): Promise<HandleValidationResult> {
    try {
      const cleanHandle = handle.replace(/^@/, '').toLowerCase();
      
      // First validate the format
      const formatValidation = this.validateHandle(cleanHandle);
      if (!formatValidation.isValid) {
        return formatValidation;
      }

      // TODO: Check if handle is already taken on Hive blockchain
      // For now, just validate format
      return { isValid: true };
    } catch (error) {
      console.error('Error checking handle availability:', error);
      return {
        isValid: false,
        error: 'Unable to verify handle availability. Please try again.'
      };
    }
  }

  /**
   * Check if user can change their handle
   * TODO: Implement with Hive blockchain
   */
  static async canChangeHandle(userId: string, newHandle: string): Promise<HandleChangeResult> {
    try {
      // TODO: Get user's current profile from Hive blockchain
      
      // Check handle availability
      const availabilityCheck = await this.checkHandleAvailability(newHandle, userId);
      if (!availabilityCheck.isValid) {
        return {
          success: false,
          canChange: false,
          error: availabilityCheck.error,
          suggestions: availabilityCheck.suggestions
        };
      }

      return {
        success: true,
        canChange: true
      };
    } catch (error) {
      console.error('Error checking handle change eligibility:', error);
      return {
        success: false,
        error: 'Unable to verify handle change eligibility. Please try again.',
        canChange: false
      };
    }
  }

  /**
   * Generate handle suggestions
   */
  private static generateSuggestions(handle: string): string[] {
    const suggestions: string[] = [];
    const baseHandle = handle.replace(/^@/, '').toLowerCase();
    
    // Add numbers
    for (let i = 1; i <= 5; i++) {
      suggestions.push(`@${baseHandle}${i}`);
    }
    
    // Add common suffixes
    const suffixes = ['_', 'official', 'real', 'pro', 'fan', 'user'];
    suffixes.forEach(suffix => {
      if (suggestions.length < 10) {
        suggestions.push(`@${baseHandle}${suffix}`);
      }
    });
    
    return suggestions.slice(0, 5); // Return max 5 suggestions
  }

  /**
   * Format handle for display
   */
  static formatHandle(handle: string): string {
    const cleanHandle = handle.replace(/^@/, '').toLowerCase();
    return `@${cleanHandle}`;
  }

  /**
   * Get handle change cooldown info
   */
  static getCooldownInfo(lastHandleChange: string | null): {
    canChange: boolean;
    remainingTime?: number;
    hoursRemaining?: number;
  } {
    if (!lastHandleChange) {
      return { canChange: true };
    }

    const timeSinceLastChange = Date.now() - new Date(lastHandleChange).getTime();
    const remainingTime = this.COOLDOWN_DURATION - timeSinceLastChange;
    
    if (remainingTime <= 0) {
      return { canChange: true };
    }

    const hoursRemaining = Math.ceil(remainingTime / (60 * 60 * 1000));
    
    return {
      canChange: false,
      remainingTime,
      hoursRemaining
    };
  }
}

// Helper functions for easy use
export const validateHandle = (handle: string) => HandleValidator.validateHandle(handle);
export const checkHandleAvailability = (handle: string, currentUserId?: string) => 
  HandleValidator.checkHandleAvailability(handle, currentUserId);
export const canChangeHandle = (userId: string, newHandle: string) => 
  HandleValidator.canChangeHandle(userId, newHandle);
export const formatHandle = (handle: string) => HandleValidator.formatHandle(handle);
