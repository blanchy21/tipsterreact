# Hive Blockchain Migration Guide

This guide explains how to migrate from Firebase to Hive Blockchain for authentication and data storage.

## Overview

The Hive blockchain integration provides:
- **Decentralized Authentication**: Using Hive Keychain browser extension and Hivesigner OAuth
- **Immutable Data Storage**: All posts, comments, and interactions stored on the Hive blockchain
- **No Backend Required**: Direct interaction with Hive nodes
- **Transparent & Queryable**: All data is publicly verifiable on the blockchain

## Installation

The required dependencies have already been installed:

```bash
npm install @hiveio/dhive
```

## Prerequisites

### 1. Hive Keychain (Recommended)

Users need to install the Hive Keychain browser extension:
- **Chrome/Brave**: [Chrome Web Store](https://chrome.google.com/webstore/detail/hive-keychain/jcacnejopjdphbnjgfaaobbfafkihpep)
- **Firefox**: [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/hive-keychain/)

### 2. Hive Account

Users need a Hive blockchain account. They can create one at:
- [Hive.blog](https://hive.blog)
- [PeakD.com](https://peakd.com)
- [Ecency.com](https://ecency.com)

## Environment Variables

Add these to your `.env.local` file (optional):

```env
# Hive Configuration (optional - uses defaults if not set)
NEXT_PUBLIC_HIVE_APP_NAME=sportsarena
NEXT_PUBLIC_HIVE_CALLBACK_URL=http://localhost:3000/auth/callback
```

## Architecture Changes

### Authentication

**Before (Firebase):**
```typescript
import { useAuth } from '@/lib/hooks/useAuth';

const { user, signInWithGoogle, signOut } = useAuth();
// user = Firebase User object
```

**After (Hive):**
```typescript
import { useHiveAuth } from '@/lib/hooks/useHiveAuth';

const { user, signInWithKeychain, signOut, isKeychainInstalled } = useHiveAuth();
// user = HiveUser object { username, publicKeys, metadata, authMethod }

// Sign in with Hive Keychain
await signInWithKeychain('username');
```

### Data Storage

**Before (Firebase):**
```typescript
import { createPost, getPosts } from '@/lib/firebase/firebaseUtils';

// Create post in Firestore
await createPost(postData);

// Get posts from Firestore
const posts = await getPosts();
```

**After (Hive):**
```typescript
import { createPost, getFeedPosts } from '@/lib/hive/hiveUtils';

// Create post on Hive blockchain (via custom_json)
await createPost(username, content, imageUrl, sport);

// Get posts from Hive blockchain
const posts = await getFeedPosts([username1, username2], limit);
```

## Key Differences

### 1. User Identification

- **Firebase**: Uses UUID (e.g., `abc123xyz`)
- **Hive**: Uses username (e.g., `@johndoe`)

### 2. Data Structure

**Hive uses custom_json operations** for app-specific data:

```typescript
// Example: Create a post
{
  id: 'sportsarena_post',
  required_posting_auths: ['username'],
  json: JSON.stringify({
    author: 'username',
    permlink: 'unique-post-id',
    content: 'Post content',
    imageUrl: 'https://...',
    sport: 'Football',
    createdAt: 1234567890,
    likes: [],
    comments: []
  })
}
```

### 3. Real-time Updates

- **Firebase**: Uses real-time listeners (onSnapshot)
- **Hive**: Requires polling or websocket connection to Hive nodes
  - Can query account history at intervals
  - Can subscribe to blockchain operations

### 4. Costs

- **Firebase**: Pay for database operations, storage, and bandwidth
- **Hive**: 
  - Free for users (uses Resource Credits based on Hive Power)
  - No server costs (decentralized network)
  - Users need some Hive Power for transactions

## File Structure

```
src/
├── lib/
│   ├── hive/
│   │   ├── hive.ts                 # Hive client configuration
│   │   ├── hiveUtils.ts            # Utility functions for Hive operations
│   │   └── types.ts                # TypeScript types for Hive
│   ├── contexts/
│   │   └── HiveAuthContext.tsx     # Hive authentication context
│   └── hooks/
│       └── useHiveAuth.ts          # Hook for Hive authentication
```

## Migration Steps

### Step 1: Update App Providers

Replace `AuthProvider` with `HiveAuthProvider`:

```typescript
// src/components/App.tsx
import { HiveAuthProvider } from '@/lib/contexts/HiveAuthContext';

export default function App() {
  return (
    <HiveAuthProvider>
      {/* Other providers */}
      <AppContent />
    </HiveAuthProvider>
  );
}
```

### Step 2: Update Components

Update components to use Hive authentication:

```typescript
// Before
import { useAuth } from '@/lib/hooks/useAuth';
const { user } = useAuth();
const userId = user?.uid;
const userName = user?.displayName;

// After
import { useHiveAuth } from '@/lib/hooks/useHiveAuth';
const { user } = useHiveAuth();
const username = user?.username;
const displayName = user?.metadata?.profile?.name || user?.username;
```

### Step 3: Update Login Components

```typescript
// Example: Login with Hive Keychain
const { signInWithKeychain, isKeychainInstalled } = useHiveAuth();

const handleLogin = async () => {
  if (!isKeychainInstalled) {
    alert('Please install Hive Keychain extension');
    return;
  }
  
  try {
    await signInWithKeychain(username);
  } catch (error) {
    console.error('Login failed:', error);
  }
};
```

### Step 4: Update Data Operations

Replace Firebase database calls with Hive blockchain operations:

```typescript
// Create a post
import { createPost } from '@/lib/hive/hiveUtils';

await createPost(
  username,
  'Post content here',
  'https://image-url.com/image.jpg',
  'Football'
);

// Like a post
import { likePost } from '@/lib/hive/hiveUtils';

await likePost(username, postAuthor, postPermlink);

// Follow a user
import { followUser } from '@/lib/hive/hiveUtils';

await followUser(currentUsername, targetUsername);
```

## Example: Login Component

```typescript
'use client';

import { useState } from 'react';
import { useHiveAuth } from '@/lib/hooks/useHiveAuth';

export default function HiveLogin() {
  const [username, setUsername] = useState('');
  const { signInWithKeychain, isKeychainInstalled, loading } = useHiveAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!isKeychainInstalled) {
      alert('Please install Hive Keychain from your browser extension store');
      window.open('https://chrome.google.com/webstore/detail/hive-keychain/jcacnejopjdphbnjgfaaobbfafkihpep', '_blank');
      return;
    }

    try {
      await signInWithKeychain(username);
    } catch (error: any) {
      alert(error.message);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">
          Hive Username
        </label>
        <input
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="Enter your Hive username"
          className="w-full px-4 py-2 rounded-lg border"
          required
        />
      </div>
      
      {!isKeychainInstalled && (
        <p className="text-sm text-yellow-600">
          Hive Keychain extension is required
        </p>
      )}
      
      <button
        type="submit"
        disabled={loading}
        className="w-full bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700"
      >
        {loading ? 'Connecting...' : 'Sign in with Hive Keychain'}
      </button>
    </form>
  );
}
```

## Advantages of Hive Blockchain

1. **True Ownership**: Users own their data and keys
2. **Censorship Resistant**: Decentralized network
3. **Zero Transaction Fees**: Uses Resource Credits instead
4. **Transparent**: All data publicly verifiable
5. **No Vendor Lock-in**: Standard blockchain protocol
6. **Built-in Social Features**: Following, voting, comments
7. **Existing Community**: Tap into Hive's user base

## Considerations

1. **Learning Curve**: Users need to understand blockchain accounts
2. **Key Management**: Users responsible for their keys
3. **Data Permanence**: Blockchain data is immutable
4. **Resource Credits**: Users need Hive Power for transactions
5. **Query Performance**: Blockchain queries can be slower than traditional databases

## Testing

You can test with testnet or mainnet:

- **Mainnet**: Uses real Hive blockchain
- **Testnet**: Not available for Hive (use small amounts on mainnet for testing)

## Support & Resources

- [Hive Developer Portal](https://developers.hive.io/)
- [dhive Documentation](https://gitlab.syncad.com/hive/dhive)
- [Hive Keychain Documentation](https://github.com/hive-keychain/hive-keychain)
- [PeakD API Documentation](https://github.com/peakd/hive-api)

## Next Steps

1. Install Hive Keychain extension
2. Create or use existing Hive account
3. Update App.tsx to use HiveAuthProvider
4. Update login components to use Hive authentication
5. Migrate data operations from Firebase to Hive
6. Test thoroughly before deployment

---

**Need Help?** Check the example components in `src/components/HiveExamples/` for reference implementations.

