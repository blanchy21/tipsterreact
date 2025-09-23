'use client';

import React, { useState, useEffect } from 'react';
import { CheckCircle, XCircle, Clock, AlertTriangle, Loader2 } from 'lucide-react';
import { validateHandle, checkHandleAvailability, canChangeHandle, formatHandle } from '@/lib/handleValidation';

interface HandleValidationProps {
  handle: string;
  userId: string;
  onValidationChange: (isValid: boolean, canChange: boolean, error?: string) => void;
  onSuggestionsChange?: (suggestions: string[]) => void;
}

export default function HandleValidation({ 
  handle, 
  userId, 
  onValidationChange, 
  onSuggestionsChange 
}: HandleValidationProps) {
  const [validationState, setValidationState] = useState<{
    isValid: boolean;
    isAvailable: boolean;
    canChange: boolean;
    isChecking: boolean;
    error?: string;
    suggestions?: string[];
    cooldownRemaining?: number;
  }>({
    isValid: false,
    isAvailable: false,
    canChange: false,
    isChecking: false
  });

  useEffect(() => {
    const validateHandleAsync = async () => {
      if (!handle.trim()) {
        setValidationState({
          isValid: false,
          isAvailable: false,
          canChange: false,
          isChecking: false
        });
        onValidationChange(false, false);
        return;
      }

      setValidationState(prev => ({ ...prev, isChecking: true }));

      try {
        // First validate format
        const formatValidation = validateHandle(handle);
        if (!formatValidation.isValid) {
          setValidationState({
            isValid: false,
            isAvailable: false,
            canChange: false,
            isChecking: false,
            error: formatValidation.error,
            suggestions: formatValidation.suggestions
          });
          onValidationChange(false, false, formatValidation.error);
          onSuggestionsChange?.(formatValidation.suggestions || []);
          return;
        }

        // Check if user can change handle (cooldown, etc.)
        const changeCheck = await canChangeHandle(userId, handle);
        if (!changeCheck.success) {
          setValidationState({
            isValid: true,
            isAvailable: false,
            canChange: false,
            isChecking: false,
            error: changeCheck.error,
            cooldownRemaining: changeCheck.cooldownRemaining
          });
          onValidationChange(true, false, changeCheck.error);
          return;
        }

        if (!changeCheck.canChange) {
          setValidationState({
            isValid: true,
            isAvailable: false,
            canChange: false,
            isChecking: false,
            error: changeCheck.error
          });
          onValidationChange(true, false, changeCheck.error);
          return;
        }

        // Check availability
        const availabilityCheck = await checkHandleAvailability(handle, userId);
        if (!availabilityCheck.isValid) {
          setValidationState({
            isValid: true,
            isAvailable: false,
            canChange: true,
            isChecking: false,
            error: availabilityCheck.error,
            suggestions: availabilityCheck.suggestions
          });
          onValidationChange(true, true, availabilityCheck.error);
          onSuggestionsChange?.(availabilityCheck.suggestions || []);
          return;
        }

        // All checks passed
        setValidationState({
          isValid: true,
          isAvailable: true,
          canChange: true,
          isChecking: false
        });
        onValidationChange(true, true);
        onSuggestionsChange?.([]);

      } catch (error) {
        console.error('Error validating handle:', error);
        setValidationState({
          isValid: false,
          isAvailable: false,
          canChange: false,
          isChecking: false,
          error: 'Unable to validate handle. Please try again.'
        });
        onValidationChange(false, false, 'Unable to validate handle. Please try again.');
      }
    };

    validateHandleAsync();
  }, [handle, userId, onValidationChange, onSuggestionsChange]);

  const getStatusIcon = () => {
    if (validationState.isChecking) {
      return <Loader2 className="w-4 h-4 animate-spin text-blue-400" />;
    }
    
    if (validationState.isValid && validationState.isAvailable && validationState.canChange) {
      return <CheckCircle className="w-4 h-4 text-green-400" />;
    }
    
    if (validationState.cooldownRemaining) {
      return <Clock className="w-4 h-4 text-yellow-400" />;
    }
    
    return <XCircle className="w-4 h-4 text-red-400" />;
  };

  const getStatusText = () => {
    if (validationState.isChecking) {
      return 'Checking handle...';
    }
    
    if (validationState.isValid && validationState.isAvailable && validationState.canChange) {
      return 'Handle is available';
    }
    
    if (validationState.cooldownRemaining) {
      const hours = Math.ceil(validationState.cooldownRemaining / (60 * 60 * 1000));
      return `Can change handle in ${hours} hours`;
    }
    
    return validationState.error || 'Handle is not available';
  };

  const getStatusColor = () => {
    if (validationState.isChecking) {
      return 'text-blue-400';
    }
    
    if (validationState.isValid && validationState.isAvailable && validationState.canChange) {
      return 'text-green-400';
    }
    
    if (validationState.cooldownRemaining) {
      return 'text-yellow-400';
    }
    
    return 'text-red-400';
  };

  if (!handle.trim()) {
    return null;
  }

  return (
    <div className="mt-2 p-3 bg-white/5 rounded-lg border border-white/10">
      <div className="flex items-center gap-2 mb-2">
        {getStatusIcon()}
        <span className={`text-sm font-medium ${getStatusColor()}`}>
          {getStatusText()}
        </span>
      </div>
      
      {validationState.error && (
        <div className="text-sm text-red-400 mb-2">
          {validationState.error}
        </div>
      )}
      
      {validationState.suggestions && validationState.suggestions.length > 0 && (
        <div className="text-sm text-white/70">
          <div className="mb-1">Suggestions:</div>
          <div className="flex flex-wrap gap-1">
            {validationState.suggestions.map((suggestion, index) => (
              <span
                key={index}
                className="px-2 py-1 bg-white/10 rounded text-xs text-white/80"
              >
                {suggestion}
              </span>
            ))}
          </div>
        </div>
      )}
      
      <div className="text-xs text-white/50 mt-2">
        Handles can only be changed once every 24 hours
      </div>
    </div>
  );
}

// Hook for handle validation
export function useHandleValidation(handle: string, userId: string) {
  const [isValid, setIsValid] = useState(false);
  const [canChange, setCanChange] = useState(false);
  const [error, setError] = useState<string | undefined>();
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const handleValidationChange = (valid: boolean, changeable: boolean, errorMessage?: string) => {
    setIsValid(valid);
    setCanChange(changeable);
    setError(errorMessage);
  };

  const handleSuggestionsChange = (newSuggestions: string[]) => {
    setSuggestions(newSuggestions);
  };

  return {
    isValid,
    canChange,
    error,
    suggestions,
    HandleValidationComponent: () => (
      <HandleValidation
        handle={handle}
        userId={userId}
        onValidationChange={handleValidationChange}
        onSuggestionsChange={handleSuggestionsChange}
      />
    )
  };
}
