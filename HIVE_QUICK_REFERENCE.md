# Hive Integration - Quick Reference

## 🚀 Quick Start

```bash
# 1. Start dev server
npm run dev

# 2. Visit demo
open http://localhost:3000/hive-demo

# 3. Install Hive Keychain
# Chrome: https://chrome.google.com/webstore/detail/hive-keychain/jcacnejopjdphbnjgfaaobbfafkihpep

# 4. Login with your Hive username
```

## 📦 Core Imports

```typescript
// Authentication
import { useHiveAuth } from '@/lib/hooks/useHiveAuth';
import { HiveAuthProvider } from '@/lib/contexts/HiveAuthContext';

// Utilities
import {
  getHiveAccount,
  getUserMetadata,
  createPost,
  likePost,
  followUser,
  getFollowers,
  getFollowing,
} from '@/lib/hive/hiveUtils';

// Types
import type { HiveUser, HiveUserMetadata } from '@/lib/hive/types';
```

## 🔐 Authentication

```typescript
function MyComponent() {
  const {
    user,                    // HiveUser | null
    loading,                 // boolean
    signInWithKeychain,      // (username: string) => Promise<void>
    signOut,                 // () => Promise<void>
    isKeychainInstalled      // boolean
  } = useHiveAuth();

  // Login
  await signInWithKeychain('username');

  // Access user data
  const username = user?.username;
  const authMethod = user?.authMethod; // 'keychain' | 'hivesigner'
}
```

## 👤 User Operations

```typescript
// Get account info
const account = await getHiveAccount('username');

// Get user metadata
const metadata = await getUserMetadata('username');
const bio = metadata?.profile?.about;
const avatar = metadata?.profile?.profile_image;

// Get followers/following
const followers = await getFollowers('username', 100);
const following = await getFollowing('username', 100);

// Get voting power
const vp = await getVotingPower('username');
```

## 📝 Content Operations

```typescript
// Create a post
await createPost(
  'username',
  'Post content here',
  'https://image.url/img.jpg',  // optional
  'Football'                     // optional sport
);

// Like a post
await likePost('username', 'postAuthor', 'postPermlink');

// Add comment
await addComment(
  'username',
  'postAuthor',
  'postPermlink',
  'Comment text'
);
```

## 👥 Social Operations

```typescript
// Follow user
await followUser('myUsername', 'targetUsername');

// Unfollow user
await unfollowUser('myUsername', 'targetUsername');

// Get followers list
const myFollowers = await getFollowers('myUsername');

// Get following list
const myFollowing = await getFollowing('myUsername');
```

## 🔍 Query Operations

```typescript
// Get account history
const history = await getAccountHistory(
  'username',
  100,                    // limit
  'sportsarena_post'     // filter by custom_json id (optional)
);

// Get feed from multiple users
const posts = await getFeedPosts(
  ['user1', 'user2', 'user3'],
  50  // limit
);
```

## 🎨 UI Components

```typescript
// Login form
import HiveLoginForm from '@/components/HiveLoginForm';

function LoginPage() {
  return <HiveLoginForm />;
}

// Profile display
import HiveProfileDisplay from '@/components/HiveProfileDisplay';

function ProfilePage() {
  return <HiveProfileDisplay />;
}
```

## 🔧 Setup Provider

```typescript
// app/layout.tsx or App.tsx
import { HiveAuthProvider } from '@/lib/contexts/HiveAuthContext';

export default function App() {
  return (
    <HiveAuthProvider>
      {/* Your app components */}
    </HiveAuthProvider>
  );
}
```

## 📊 User Object Structure

```typescript
interface HiveUser {
  username: string;
  authMethod: 'keychain' | 'hivesigner';
  publicKeys?: {
    posting: string;
    active?: string;
  };
  metadata?: {
    profile?: {
      name?: string;
      about?: string;
      profile_image?: string;
      cover_image?: string;
      website?: string;
      location?: string;
    };
  };
}
```

## ⚙️ Environment Variables

```env
# .env.local
NEXT_PUBLIC_HIVE_APP_NAME=sportsarena
NEXT_PUBLIC_HIVE_CALLBACK_URL=http://localhost:3000/auth/callback
```

## 🎯 Custom JSON IDs

App-specific operation IDs:

- `sportsarena_post` - Create posts
- `sportsarena_comment` - Add comments
- `sportsarena_like` - Like posts
- `sportsarena_notification` - Send notifications
- `sportsarena_profile` - Update profile
- `follow` - Follow/unfollow (standard Hive)

## 🔒 Key Points

### Posting Key Required
All operations use the **posting key** (not active or owner keys).

### Resource Credits
Users need Hive Power for Resource Credits. No fees, but limited by RC.

### Immutable Data
Blockchain data cannot be edited or deleted once posted.

### Public Data
All blockchain data is publicly visible and verifiable.

## 🐛 Common Issues

### "Keychain not installed"
Install: https://hive-keychain.com

### "Username not found"
Verify username exists: https://hive.blog/@username

### "Transaction failed"
- Check voting power > 0%
- Check Resource Credits
- Wait a few seconds and retry

### "Loading timeout"
- Check internet connection
- Try different Hive node
- Refresh page

## 📚 Documentation Files

- **HIVE_SETUP.md** - Complete setup guide
- **HIVE_MIGRATION_GUIDE.md** - Migrate from Firebase
- **HIVE_INTEGRATION_SUMMARY.md** - Full summary
- **HIVE_QUICK_REFERENCE.md** - This file

## 🔗 Useful Links

- **Demo**: http://localhost:3000/hive-demo
- **Hive Keychain**: https://hive-keychain.com
- **Create Account**: https://hive.blog
- **PeakD**: https://peakd.com
- **Block Explorer**: https://hiveblocks.com
- **Developers**: https://developers.hive.io

## 💡 Pro Tips

1. **Always validate usernames** before operations
2. **Cache user data** to reduce blockchain queries
3. **Handle errors gracefully** - network issues are common
4. **Show loading states** - blockchain queries take time
5. **Educate users** about Hive accounts and keys
6. **Test with small amounts** first
7. **Monitor Resource Credits** for user experience

---

**Need help?** Check the full documentation or visit the demo page!

