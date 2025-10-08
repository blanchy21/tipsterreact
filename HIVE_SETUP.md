# Hive Blockchain Setup Guide

## Quick Start

This branch (`hive`) includes full integration with the Hive blockchain for decentralized authentication and data storage.

### 1. Install Dependencies

Dependencies are already installed. If you need to reinstall:

```bash
npm install
```

### 2. View the Demo

Start the development server and visit the Hive demo page:

```bash
npm run dev
```

Then navigate to: **http://localhost:3000/hive-demo**

### 3. Prerequisites

#### Install Hive Keychain

**Chrome/Brave/Edge:**
- Visit [Chrome Web Store](https://chrome.google.com/webstore/detail/hive-keychain/jcacnejopjdphbnjgfaaobbfafkihpep)
- Click "Add to Chrome"

**Firefox:**
- Visit [Firefox Add-ons](https://addons.mozilla.org/en-US/firefox/addon/hive-keychain/)
- Click "Add to Firefox"

#### Get a Hive Account

If you don't have a Hive account, create one for free:
- [Hive.blog](https://hive.blog) - Official Hive signup
- [PeakD.com](https://peakd.com/register) - Popular Hive frontend
- [Ecency.com](https://ecency.com/signup) - Mobile-friendly option

Account creation is free but may require verification.

### 4. Test the Integration

1. Open http://localhost:3000/hive-demo
2. Enter your Hive username (without @)
3. Click "Sign in with Keychain"
4. Approve the login request in Hive Keychain popup
5. View your Hive profile data!

## Project Structure

```
src/
├── lib/
│   ├── hive/
│   │   ├── hive.ts              # Hive client & configuration
│   │   ├── hiveUtils.ts         # Database & auth utilities
│   │   └── types.ts             # TypeScript type definitions
│   ├── contexts/
│   │   └── HiveAuthContext.tsx  # Auth context provider
│   └── hooks/
│       └── useHiveAuth.ts       # Auth hook
├── components/
│   ├── HiveLoginForm.tsx        # Login component example
│   └── HiveProfileDisplay.tsx   # Profile display example
└── app/
    └── hive-demo/
        └── page.tsx             # Demo page
```

## Key Features Implemented

### ✅ Authentication
- Hive Keychain integration
- Hivesigner OAuth support (partial)
- Secure challenge-response authentication
- Session persistence in localStorage

### ✅ User Management
- Fetch user account data from blockchain
- Get user metadata (profile, bio, images)
- Display followers/following counts
- Show voting power stats

### ✅ Social Features
- Follow/unfollow users
- Get followers and following lists
- Custom JSON operations for app data

### ✅ Data Storage
- Create posts on blockchain
- Add comments to posts
- Like/vote on content
- Query account history
- Store custom app data

## How It Works

### Authentication Flow

1. **User enters username** → Validates against Hive blockchain
2. **Hive Keychain popup** → User approves signature request
3. **Signature verified** → User authenticated
4. **Session stored** → User data cached in localStorage
5. **Access granted** → App can perform operations on user's behalf

### Data Storage

All data is stored on the Hive blockchain using `custom_json` operations:

```javascript
// Example: Creating a post
{
  id: 'sportsarena_post',          // Custom operation ID
  required_posting_auths: ['user'], // Required authority
  json: {
    author: 'username',
    content: 'Post content',
    sport: 'Football',
    createdAt: 1234567890,
    // ... other data
  }
}
```

These operations are:
- **Immutable**: Can't be changed once on blockchain
- **Queryable**: Can be retrieved via account history
- **Free**: Uses Resource Credits, not Hive tokens
- **Transparent**: Publicly verifiable

## API Reference

### Authentication Hooks

```typescript
import { useHiveAuth } from '@/lib/hooks/useHiveAuth';

const {
  user,                      // Current user object
  loading,                   // Loading state
  signInWithKeychain,        // Login with Keychain
  signInWithHivesigner,      // Login with Hivesigner
  signOut,                   // Logout function
  isKeychainInstalled        // Keychain detection
} = useHiveAuth();
```

### User Data Functions

```typescript
import { 
  getHiveAccount,      // Get account info
  getUserMetadata,     // Get user profile
  getFollowers,        // Get followers list
  getFollowing,        // Get following list
  getVotingPower      // Get voting power %
} from '@/lib/hive/hiveUtils';

// Example usage
const account = await getHiveAccount('username');
const metadata = await getUserMetadata('username');
const followers = await getFollowers('username', 100);
```

### Social Functions

```typescript
import {
  followUser,       // Follow a user
  unfollowUser,     // Unfollow a user
  createPost,       // Create a post
  likePost,         // Like a post
  addComment        // Add a comment
} from '@/lib/hive/hiveUtils';

// Example: Follow a user
await followUser('myusername', 'targetuser');

// Example: Create a post
await createPost(
  'myusername',
  'Post content here',
  'https://image-url.com/image.jpg',
  'Football'
);
```

### Query Functions

```typescript
import {
  getAccountHistory,  // Get account operations
  getFeedPosts        // Get posts from users
} from '@/lib/hive/hiveUtils';

// Example: Get user's post history
const history = await getAccountHistory('username', 100, 'sportsarena_post');

// Example: Get feed from followed users
const posts = await getFeedPosts(['user1', 'user2'], 50);
```

## Configuration

### Environment Variables

Create `.env.local`:

```env
NEXT_PUBLIC_HIVE_APP_NAME=sportsarena
NEXT_PUBLIC_HIVE_CALLBACK_URL=http://localhost:3000/auth/callback
```

### Hive Nodes

Default nodes are configured in `src/lib/hive/hive.ts`:

```typescript
const HIVE_NODES = [
  'https://api.hive.blog',
  'https://api.deathwing.me',
  'https://hived.emre.sh',
  'https://api.openhive.network',
];
```

The client automatically fails over to alternate nodes if one is down.

## Migration from Firebase

See [HIVE_MIGRATION_GUIDE.md](./HIVE_MIGRATION_GUIDE.md) for detailed migration instructions.

### Key Differences

| Firebase | Hive |
|----------|------|
| UUID user IDs | Username handles |
| Firestore collections | Custom JSON operations |
| Real-time listeners | Polling or websockets |
| Email/password auth | Keychain signatures |
| Paid service | Free (Resource Credits) |

## Testing

### Test Accounts

For testing, you can use any Hive account. Here are some public test accounts:
- Create a free account at Hive.blog
- Use your existing Hive account

### Test Operations

All operations in the demo are read-only except login. To test write operations:

1. Ensure you have voting power (>10%)
2. Have some Hive Power for Resource Credits
3. Use the utility functions in `hiveUtils.ts`

## Troubleshooting

### "Hive Keychain not installed"
- Install the browser extension
- Refresh the page after installation

### "Username does not exist"
- Verify username is correct (no @ symbol)
- Check account exists at https://hive.blog/@username

### "Transaction failed"
- Check voting power (must be >0%)
- Ensure sufficient Resource Credits
- Try again in a few seconds

### "Loading timeout"
- Check internet connection
- Hive nodes might be slow
- Try refreshing the page

## Resources

- **Hive Developer Portal**: https://developers.hive.io/
- **dhive Documentation**: https://gitlab.syncad.com/hive/dhive
- **Hive Keychain**: https://github.com/hive-keychain/hive-keychain
- **PeakD API**: https://github.com/peakd/hive-api
- **Hive Block Explorer**: https://hiveblocks.com/

## Next Steps

1. ✅ Review the demo at `/hive-demo`
2. ✅ Read through the example components
3. ✅ Check the migration guide
4. 🔲 Update main app to use Hive instead of Firebase
5. 🔲 Implement custom features for your use case
6. 🔲 Test thoroughly with real Hive accounts
7. 🔲 Deploy to production

## Support

For issues or questions:
- Check the [Migration Guide](./HIVE_MIGRATION_GUIDE.md)
- Review example components in `src/components/Hive*.tsx`
- Consult Hive developer documentation
- Ask in Hive developer communities

---

**Ready to get started?** Run `npm run dev` and visit http://localhost:3000/hive-demo!

