'use client';

import { useState, useEffect } from 'react';
import { useHiveAuth } from '@/lib/hooks/useHiveAuth';

interface HiveLoginFormProps {
  onSuccess?: () => void;
  onSwitchToSignup?: () => void;
  onClose?: () => void;
}

export default function HiveLoginForm({ onSuccess, onSwitchToSignup, onClose }: HiveLoginFormProps = {}) {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [keychainDetected, setKeychainDetected] = useState(false);
  const { signInWithKeychain, signInWithHivesigner, isKeychainInstalled } = useHiveAuth();

  // Re-check Keychain installation on mount and periodically
  useEffect(() => {
    const checkKeychain = () => {
      const installed = typeof window !== 'undefined' && !!(window as any).hive_keychain;
      setKeychainDetected(installed);
      return installed;
    };

    // Initial check
    checkKeychain();

    // Retry check after 1 second (in case extension loads late)
    const timer = setTimeout(checkKeychain, 1000);

    return () => clearTimeout(timer);
  }, []);

  const handleKeychainLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsLoading(true);

    // Double-check Keychain is available
    const keychainAvailable = typeof window !== 'undefined' && !!(window as any).hive_keychain;
    if (!keychainAvailable) {
      setError('Hive Keychain extension is not installed or not loaded yet');
      setIsLoading(false);
      return;
    }

    if (!username.trim()) {
      setError('Please enter your Hive username');
      setIsLoading(false);
      return;
    }

    try {
      await signInWithKeychain(username.trim().toLowerCase());
      // Success! Close modal and trigger callback
      if (onSuccess) {
        onSuccess();
      }
      if (onClose) {
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'Failed to sign in with Hive Keychain');
      setIsLoading(false);
    }
  };

  const handleHivesignerLogin = async () => {
    setError('');
    setIsLoading(true);

    try {
      await signInWithHivesigner();
    } catch (err: any) {
      setError(err.message || 'Failed to sign in with Hivesigner');
      setIsLoading(false);
    }
  };

  const openKeychainInstall = () => {
    window.open(
      'https://chrome.google.com/webstore/detail/hive-keychain/jcacnejopjdphbnjgfaaobbfafkihpep',
      '_blank'
    );
  };

  return (
    <div className="w-full">
      <h2 className="text-2xl font-bold text-white mb-2">Welcome Back</h2>
      <p className="text-white/60 mb-6">Sign in to Sports Arena with your Hive account</p>

      {error && (
        <div className="mb-4 p-4 bg-red-500/10 border border-red-500/50 rounded-lg">
          <p className="text-red-400 text-sm">{error}</p>
        </div>
      )}

      {/* Hive Keychain Login */}
      <form onSubmit={handleKeychainLogin} className="space-y-4 mb-6">
        <div>
          <label className="block text-sm font-medium text-white/70 mb-2">
            Hive Username
          </label>
          <input
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            placeholder="your-hive-username"
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/30 focus:outline-none focus:border-violet-500"
            disabled={isLoading}
            autoComplete="username"
          />
          <p className="mt-1 text-xs text-white/50">
            Don&apos;t include the @ symbol
          </p>
        </div>

        {!keychainDetected && !isKeychainInstalled && (
          <div className="p-4 bg-yellow-500/10 border border-yellow-500/50 rounded-lg">
            <p className="text-yellow-400 text-sm mb-2">
              Hive Keychain extension is not detected
            </p>
            <button
              type="button"
              onClick={openKeychainInstall}
              className="text-xs text-yellow-300 hover:text-yellow-200 underline"
            >
              Install Hive Keychain Extension →
            </button>
            <p className="text-yellow-300/70 text-xs mt-2">
              If you just installed it, please refresh this page.
            </p>
          </div>
        )}

        <button
          type="submit"
          disabled={isLoading || (!keychainDetected && !isKeychainInstalled)}
          className="w-full bg-gradient-to-r from-violet-600 to-fuchsia-600 text-white py-3 px-6 rounded-lg font-semibold hover:from-violet-500 hover:to-fuchsia-500 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          title={!keychainDetected && !isKeychainInstalled ? 'Please install Hive Keychain extension' : 'Sign in with Hive Keychain'}
        >
          {isLoading ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              <span>Connecting...</span>
            </>
          ) : (
            <>
              <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
                <path d="M12 2L2 7v10c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V7l-10-5z" />
              </svg>
              <span>Sign in with Keychain</span>
            </>
          )}
        </button>
      </form>

      {/* Divider */}
      <div className="relative my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-white/10"></div>
        </div>
        <div className="relative flex justify-center text-sm">
          <span className="px-4 bg-[#0A0A14] text-white/50">or</span>
        </div>
      </div>

      {/* Hivesigner Login */}
      <button
        type="button"
        onClick={handleHivesignerLogin}
        disabled={isLoading}
        className="w-full border border-white/20 bg-white/5 text-white py-3 px-6 rounded-lg font-semibold hover:bg-white/10 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
      >
        <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
          <path d="M12 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm0 2c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" />
        </svg>
        <span>Sign in with Hivesigner</span>
      </button>

      {/* Info */}
      <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/30 rounded-lg">
        <p className="text-blue-300 text-sm">
          <strong>New to Hive?</strong> Create a free account at{' '}
          <a
            href="https://hive.blog"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-blue-200"
          >
            Hive.blog
          </a>
          {' or '}
          <a
            href="https://peakd.com"
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-blue-200"
          >
            PeakD.com
          </a>
        </p>
      </div>

      {/* Switch to Signup (if available) */}
      {onSwitchToSignup && (
        <div className="mt-6 text-center">
          <p className="text-white/60 text-sm">
            Don&apos;t have a Hive account?{' '}
            <button
              onClick={onSwitchToSignup}
              className="text-violet-400 hover:text-violet-300 font-medium"
            >
              Create one here
            </button>
          </p>
        </div>
      )}
    </div>
  );
}

