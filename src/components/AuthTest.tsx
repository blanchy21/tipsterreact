'use client';

import React, { useState } from 'react';
import { useAuth } from '@/lib/hooks/useAuth';
import { signInWithGoogle, logoutUser } from '@/lib/firebase/firebaseUtils';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

export default function AuthTest() {
  const { user, loading } = useAuth();
  const [testResults, setTestResults] = useState<{
    signIn: 'pending' | 'success' | 'error';
    signOut: 'pending' | 'success' | 'error';
  }>({
    signIn: 'pending',
    signOut: 'pending'
  });

  const handleSignInTest = async () => {
    setTestResults(prev => ({ ...prev, signIn: 'pending' }));
    try {
      await signInWithGoogle();
      setTestResults(prev => ({ ...prev, signIn: 'success' }));
    } catch (error) {
      console.error('Sign in test failed:', error);
      setTestResults(prev => ({ ...prev, signIn: 'error' }));
    }
  };

  const handleSignOutTest = async () => {
    setTestResults(prev => ({ ...prev, signOut: 'pending' }));
    try {
      await logoutUser();
      setTestResults(prev => ({ ...prev, signOut: 'success' }));
    } catch (error) {
      console.error('Sign out test failed:', error);
      setTestResults(prev => ({ ...prev, signOut: 'error' }));
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'success':
        return <CheckCircle className="w-4 h-4 text-green-400" />;
      case 'error':
        return <XCircle className="w-4 h-4 text-red-400" />;
      case 'pending':
        return <Loader2 className="w-4 h-4 text-yellow-400 animate-spin" />;
      default:
        return <div className="w-4 h-4 rounded-full bg-gray-400" />;
    }
  };

  if (loading) {
    return (
      <div className="p-6 bg-white/[0.03] rounded-lg border border-white/10">
        <div className="flex items-center gap-2 mb-4">
          <Loader2 className="w-5 h-5 animate-spin text-blue-400" />
          <h3 className="text-lg font-semibold text-white">Testing Authentication...</h3>
        </div>
        <p className="text-white/70">Loading authentication state...</p>
      </div>
    );
  }

  return (
    <div className="p-6 bg-white/[0.03] rounded-lg border border-white/10">
      <h3 className="text-lg font-semibold text-white mb-4">Authentication Test</h3>
      
      <div className="space-y-4">
        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
          <div className="flex items-center gap-3">
            {getStatusIcon(testResults.signIn)}
            <span className="text-white">Google Sign In</span>
          </div>
          <button
            onClick={handleSignInTest}
            disabled={testResults.signIn === 'pending'}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 disabled:bg-gray-600 text-white rounded-lg transition-colors"
          >
            Test Sign In
          </button>
        </div>

        <div className="flex items-center justify-between p-3 bg-white/5 rounded-lg">
          <div className="flex items-center gap-3">
            {getStatusIcon(testResults.signOut)}
            <span className="text-white">Sign Out</span>
          </div>
          <button
            onClick={handleSignOutTest}
            disabled={testResults.signOut === 'pending'}
            className="px-4 py-2 bg-red-600 hover:bg-red-500 disabled:bg-gray-600 text-white rounded-lg transition-colors"
          >
            Test Sign Out
          </button>
        </div>

        <div className="p-3 bg-white/5 rounded-lg">
          <h4 className="text-white font-medium mb-2">Current Status:</h4>
          {user ? (
            <div className="space-y-2">
              <p className="text-green-400">✅ User is signed in</p>
              <p className="text-white/70">Name: {user.displayName || 'No name'}</p>
              <p className="text-white/70">Email: {user.email || 'No email'}</p>
              <p className="text-white/70">UID: {user.uid}</p>
            </div>
          ) : (
            <p className="text-yellow-400">⚠️ No user signed in</p>
          )}
        </div>

        <div className="p-3 bg-white/5 rounded-lg">
          <h4 className="text-white font-medium mb-2">Firebase Configuration:</h4>
          <div className="space-y-1 text-sm">
            <p className="text-white/70">
              API Key: {process.env.NEXT_PUBLIC_FIREBASE_API_KEY ? '✅ Set' : '❌ Missing'}
            </p>
            <p className="text-white/70">
              Project ID: {process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ? '✅ Set' : '❌ Missing'}
            </p>
            <p className="text-white/70">
              Auth Domain: {process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ? '✅ Set' : '❌ Missing'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
