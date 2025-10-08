"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { HiveUser } from "../hive/types";
import { User } from "../types";
import { 
  isHiveKeychainInstalled, 
  getHiveKeychain,
  HIVESIGNER_CONFIG 
} from "../hive/hive";
import { 
  getHiveAccount, 
  getUserMetadata,
  signMessageKeychain,
  verifyUsername,
  getHiveUserReputation
} from "../hive/hiveUtils";
import { hiveUserToAppUser } from "../hive/hiveAdapter";

interface HiveAuthContextType {
  user: User | null; // Use app's User type for compatibility
  hiveUser: HiveUser | null; // Keep original Hive user for blockchain operations
  loading: boolean;
  signInWithKeychain: (username: string) => Promise<void>;
  signInWithHivesigner: () => Promise<void>;
  signOut: () => Promise<void>;
  isKeychainInstalled: boolean;
  refreshReputation: () => Promise<void>;
}

const HiveAuthContext = createContext<HiveAuthContextType>({
  user: null,
  hiveUser: null,
  loading: true,
  signInWithKeychain: async () => {},
  signInWithHivesigner: async () => {},
  signOut: async () => {},
  isKeychainInstalled: false,
  refreshReputation: async () => {},
});

export function HiveAuthProvider({ children }: { children: React.ReactNode }) {
  const [hiveUser, setHiveUser] = useState<HiveUser | null>(null);
  const [user, setUser] = useState<User | null>(null); // App User format
  const [loading, setLoading] = useState(true);
  const [isKeychainInstalled, setIsKeychainInstalled] = useState(false);

  useEffect(() => {
    console.log('HiveAuthContext: Initializing...');
    
    // Check if Hive Keychain is installed
    setIsKeychainInstalled(isHiveKeychainInstalled());
    
    // Check for existing session in localStorage
    const storedUser = localStorage.getItem('hive_user');
    if (storedUser) {
      try {
        const parsedUser: HiveUser = JSON.parse(storedUser);
        console.log('HiveAuthContext: Found stored user:', parsedUser.username);
        
        // Verify the user still exists and update metadata
        verifyAndSetUser(parsedUser.username, parsedUser.authMethod);
      } catch (error) {
        console.error('Error parsing stored user:', error);
        localStorage.removeItem('hive_user');
        setLoading(false);
      }
    } else {
      setLoading(false);
    }
  }, []);

  /**
   * Verify user exists and set user state with fresh metadata
   */
  const verifyAndSetUser = async (username: string, authMethod: 'keychain' | 'hivesigner') => {
    try {
      const account = await getHiveAccount(username);
      if (!account) {
        console.warn('User account not found on Hive blockchain');
        localStorage.removeItem('hive_user');
        setLoading(false);
        return;
      }

      const metadata = await getUserMetadata(username);
      const reputation = await getHiveUserReputation(username);
      
      console.log(`Fetched reputation for ${username}:`, reputation);
      
      const newHiveUser: HiveUser = {
        username,
        authMethod,
        publicKeys: {
          posting: account.posting.key_auths[0][0].toString(),
        },
        metadata: metadata || undefined,
        reputation,
      };

      // Convert to app User format
      const appUser = hiveUserToAppUser(newHiveUser, metadata);

      setHiveUser(newHiveUser);
      setUser(appUser);
      localStorage.setItem('hive_user', JSON.stringify(newHiveUser));
      setLoading(false);
    } catch (error) {
      console.error('Error verifying user:', error);
      localStorage.removeItem('hive_user');
      setLoading(false);
    }
  };

  /**
   * Sign in using Hive Keychain browser extension
   */
  const signInWithKeychain = async (username: string) => {
    if (!isHiveKeychainInstalled()) {
      throw new Error('Hive Keychain is not installed. Please install it from your browser extension store.');
    }

    try {
      // Verify username exists
      const exists = await verifyUsername(username);
      if (!exists) {
        throw new Error(`Username @${username} does not exist on Hive blockchain`);
      }

      // Request authentication via Keychain
      // We'll use a challenge-response mechanism
      const challenge = `Login to Sports Arena: ${Date.now()}`;
      
      await signMessageKeychain(username, challenge);
      
      // If signing succeeds, user is authenticated
      await verifyAndSetUser(username, 'keychain');
      
      console.log('Successfully signed in with Hive Keychain');
    } catch (error) {
      console.error('Error signing in with Keychain:', error);
      throw error;
    }
  };

  /**
   * Sign in using Hivesigner OAuth
   */
  const signInWithHivesigner = async () => {
    try {
      // Construct Hivesigner OAuth URL
      const authUrl = new URL('https://hivesigner.com/oauth2/authorize');
      authUrl.searchParams.append('client_id', HIVESIGNER_CONFIG.app);
      authUrl.searchParams.append('redirect_uri', HIVESIGNER_CONFIG.callbackURL);
      authUrl.searchParams.append('scope', HIVESIGNER_CONFIG.scope.join(','));
      authUrl.searchParams.append('response_type', 'code');

      // Redirect to Hivesigner
      window.location.href = authUrl.toString();
    } catch (error) {
      console.error('Error initiating Hivesigner login:', error);
      throw error;
    }
  };

  /**
   * Handle Hivesigner callback
   * This should be called on the callback page after redirect
   */
  const handleHivesignerCallback = async (code: string) => {
    try {
      // In a real implementation, you would:
      // 1. Exchange the code for an access token via your backend
      // 2. Get user info from Hivesigner API
      // 3. Set the user state
      
      // For now, this is a placeholder
      console.log('Hivesigner callback received with code:', code);
      
      // TODO: Implement token exchange on backend
      throw new Error('Hivesigner implementation pending');
    } catch (error) {
      console.error('Error handling Hivesigner callback:', error);
      throw error;
    }
  };

  /**
   * Sign out the current user
   */
  const signOutUser = async () => {
    try {
      setUser(null);
      setHiveUser(null);
      localStorage.removeItem('hive_user');
      console.log('User signed out successfully');
    } catch (error) {
      console.error('Error signing out:', error);
      throw error;
    }
  };

  const refreshReputation = async () => {
    if (!hiveUser?.username) {
      return;
    }
    
    try {
      console.log('Refreshing reputation for:', hiveUser.username);
      const reputation = await getHiveUserReputation(hiveUser.username);
      console.log('Refreshed reputation:', reputation);
      
      setHiveUser(prev => prev ? { ...prev, reputation } : null);
    } catch (error) {
      console.error('Error refreshing reputation:', error);
    }
  };

  return (
    <HiveAuthContext.Provider value={{ 
      user,
      hiveUser, 
      loading, 
      signInWithKeychain,
      signInWithHivesigner,
      signOut: signOutUser,
      isKeychainInstalled,
      refreshReputation,
    }}>
      {children}
    </HiveAuthContext.Provider>
  );
}

export { HiveAuthContext };

export const useHiveAuth = () => {
  const context = useContext(HiveAuthContext);
  if (!context) {
    throw new Error('useHiveAuth must be used within a HiveAuthProvider');
  }
  return context;
};

