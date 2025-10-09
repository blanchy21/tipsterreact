import { client, getHiveKeychain } from './hive';
import { 
  HiveUser, 
  HiveUserMetadata, 
  HiveSportsArenaPost, 
  HiveSportsArenaComment,
  HiveCustomJsonId,
  HiveKeychainResponse,
  HiveNotification
} from './types';
import { PrivateKey } from '@hiveio/dhive';

// ============================================
// USER PROFILE FUNCTIONS
// ============================================

/**
 * Get user account information from Hive blockchain
 */
export async function getHiveAccount(username: string) {
  if (!client) {
    throw new Error('Hive client not initialized');
  }
  
  try {
    console.log(`Fetching account data for: ${username}`);
    const accounts = await client.database.getAccounts([username]);
    console.log(`Found ${accounts.length} accounts`);
    
    if (accounts.length === 0) {
      console.log(`No accounts found for ${username}`);
      return null;
    }
    
    const account = accounts[0];
    console.log(`Account found:`, {
      name: account.name,
      reputation: account.reputation,
      created: account.created,
      // Log more fields to see what's available
      keys: Object.keys(account)
    });
    
    return account;
  } catch (error) {
    console.error('Error fetching Hive account:', error);
    throw error;
  }
}

/**
 * Calculate Hive reputation score from raw reputation value
 */
export function calculateHiveReputation(reputation: number): number {
  if (reputation === 0) {
    return 25;
  }
  
  const rep = String(reputation);
  const neg = rep.charAt(0) === '-';
  const str = rep.substr(1);
  const leading = str.charAt(0);
  const log = Math.log10(parseInt(leading));
  const n = str.length;
  let out = n * 9 - 9;
  out += log;
  out += (parseInt(leading) + 1) / 10;
  out = Math.max(out - 9, 0);
  
  if (neg) {
    out = -out;
  }
  
  out = (out * 9) + 25;
  return Math.round(out);
}

/**
 * Get user reputation from Hive account
 */
export async function getHiveUserReputation(username: string): Promise<number> {
  try {
    // First, let's use the dhive client to see what we get
    console.log(`===== REPUTATION DEBUGGING FOR ${username} =====`);
    
    try {
      const account = await getHiveAccount(username);
      if (account) {
        console.log(`dhive account object keys:`, Object.keys(account));
        console.log(`dhive account.reputation:`, account.reputation);
        console.log(`dhive account.reputation type:`, typeof account.reputation);
        
        // Check if reputation is a string that needs to be parsed
        if (account.reputation && typeof account.reputation === 'string') {
          console.log(`Reputation is a string, trying to parse:`, account.reputation);
          const parsedRep = parseInt(account.reputation);
          console.log(`Parsed reputation:`, parsedRep);
          
          if (parsedRep !== 0 && !isNaN(parsedRep)) {
            const calculated = calculateHiveReputation(parsedRep);
            console.log(`Calculated from parsed string:`, calculated);
            return calculated;
          }
        }
        
        // Check if it's a number type
        if (account.reputation && typeof account.reputation === 'number') {
          console.log(`Reputation is a number:`, account.reputation);
          if (account.reputation !== 0) {
            const calculated = calculateHiveReputation(account.reputation);
            console.log(`Calculated from number:`, calculated);
            return calculated;
          }
        }
        
        // Check if reputation exists as an object
        if (account.reputation && typeof account.reputation === 'object') {
          console.log(`Reputation is an object:`, JSON.stringify(account.reputation));
        }
      }
    } catch (error) {
      console.log(`dhive client error:`, error);
    }
    
    // Try using the Hive Bridge API (used by modern Hive frontends)
    try {
      console.log(`Trying Hive Bridge API for ${username}...`);
      const bridgeResponse = await fetch(`https://api.hive.blog`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'bridge.get_profile',
          params: {
            account: username,
            observer: username
          },
          id: 1
        })
      });
      
      const bridgeData = await bridgeResponse.json();
      console.log(`Bridge API response for ${username}:`, bridgeData);
      
      if (bridgeData.result) {
        console.log(`Bridge profile data:`, JSON.stringify(bridgeData.result, null, 2));
        console.log(`Bridge profile fields:`, Object.keys(bridgeData.result));
        
        // Check for reputation in the bridge response
        if (bridgeData.result.reputation !== undefined) {
          console.log(`Bridge reputation value:`, bridgeData.result.reputation);
          console.log(`Bridge reputation type:`, typeof bridgeData.result.reputation);
          
          // The bridge API might return reputation already calculated
          const repValue = bridgeData.result.reputation;
          if (typeof repValue === 'number' && repValue >= 25 && repValue <= 100) {
            const roundedRep = Math.round(repValue);
            console.log(`Using bridge reputation directly:`, roundedRep);
            return roundedRep;
          }
        }
        
        // Check if there's a stats object with reputation
        if (bridgeData.result.stats && bridgeData.result.stats.reputation !== undefined) {
          console.log(`Bridge stats reputation:`, bridgeData.result.stats.reputation);
          const statsRep = bridgeData.result.stats.reputation;
          if (typeof statsRep === 'number' && statsRep >= 25 && statsRep <= 100) {
            const roundedStatsRep = Math.round(statsRep);
            console.log(`Using bridge stats reputation:`, roundedStatsRep);
            return roundedStatsRep;
          }
        }
      }
    } catch (error) {
      console.log(`Bridge API failed for ${username}:`, error);
    }
    
    // Fallback: Try to get reputation from the condenser API
    try {
      // Use a different API endpoint that might have reputation data
      const repResponse = await fetch(`https://api.hive.blog`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'condenser_api.get_account',
          params: [username],
          id: 1
        })
      });
      
      const repData = await repResponse.json();
      console.log(`Account API response for ${username}:`, repData);
      
      // Log the full account object to see all fields
      if (repData.result) {
        console.log(`Full account object:`, JSON.stringify(repData.result, null, 2));
        console.log(`All account fields:`, Object.keys(repData.result));
        
        // Search for any field with 'rep' in the name
        const repFields = Object.keys(repData.result).filter(key => 
          key.toLowerCase().includes('rep')
        );
        console.log(`Fields containing 'rep':`, repFields);
        
        // Log the values of all rep-related fields
        repFields.forEach(field => {
          console.log(`${field}:`, repData.result[field]);
        });
      }
      
      if (repData.result && repData.result.reputation !== undefined) {
        const rawRep = repData.result.reputation;
        console.log(`Raw reputation from account API for ${username}:`, rawRep);
        
        if (rawRep !== 0) {
          const calculatedReputation = calculateHiveReputation(Number(rawRep));
          console.log(`Calculated reputation from account API for ${username}:`, calculatedReputation);
          return calculatedReputation;
        }
      }
    } catch (error) {
      console.log(`Account API failed for ${username}:`, error);
    }
    
    // Fallback to account data method
    const response = await fetch(`https://api.hive.blog`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'condenser_api.get_accounts',
        params: [[username]],
        id: 1
      })
    });
    
    const data = await response.json();
    console.log(`Direct API response for ${username}:`, JSON.stringify(data, null, 2));
    
    if (data.result && data.result.length > 0) {
      const account = data.result[0];
      console.log(`Account from direct API:`, JSON.stringify(account, null, 2));
      console.log(`All fields in account:`, Object.keys(account));
      
      // Look for any field that might contain reputation
      const possibleRepFields = Object.keys(account).filter(key => 
        key.toLowerCase().includes('rep') || 
        key.toLowerCase().includes('score') ||
        key.toLowerCase().includes('rank')
      );
      console.log(`Possible reputation fields:`, possibleRepFields);
      
      const rawReputation = account.reputation || 0;
      console.log(`Raw reputation from direct API for ${username}:`, rawReputation);
      
      if (rawReputation === 0) {
        // Try alternative reputation field names
        const altReputation = account.rep || account.reputation_score || account.reputation_value || 0;
        console.log(`Alternative reputation field for ${username}:`, altReputation);
        
        if (altReputation !== 0) {
          const calculatedReputation = calculateHiveReputation(Number(altReputation));
          console.log(`Calculated reputation from alt field for ${username}:`, calculatedReputation);
          return calculatedReputation;
        }
      }
      
      const calculatedReputation = calculateHiveReputation(Number(rawReputation));
      console.log(`Calculated reputation for ${username}:`, calculatedReputation);
      return calculatedReputation;
    }
    
    // If no reputation found, try alternative API method
    console.log(`No reputation found, trying alternative API method...`);
    const altResponse = await fetch(`https://api.hive.blog`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        jsonrpc: '2.0',
        method: 'condenser_api.get_account',
        params: [username],
        id: 2
      })
    });
    
    const altData = await altResponse.json();
    console.log(`Alternative API response for ${username}:`, JSON.stringify(altData, null, 2));
    
    if (altData.result) {
      const altAccount = altData.result;
      console.log(`Alternative account data:`, JSON.stringify(altAccount, null, 2));
      console.log(`Alternative account fields:`, Object.keys(altAccount));
      
      const altReputation = altAccount.reputation || altAccount.rep || 0;
      console.log(`Alternative reputation for ${username}:`, altReputation);
      
      if (altReputation !== 0) {
        const calculatedReputation = calculateHiveReputation(Number(altReputation));
        console.log(`Calculated reputation from alternative API for ${username}:`, calculatedReputation);
        return calculatedReputation;
      }
    }
    
    // If all else fails, try a different Hive API endpoint
    console.log(`Trying alternative Hive API endpoint for ${username}...`);
    try {
      const altResponse = await fetch(`https://api.openhive.network`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          jsonrpc: '2.0',
          method: 'condenser_api.get_account',
          params: [username],
          id: 3
        })
      });
      
      const altData = await altResponse.json();
      console.log(`Alternative API response for ${username}:`, altData);
      
      if (altData.result && altData.result.reputation !== undefined) {
        const rawRep = altData.result.reputation;
        console.log(`Alternative API raw reputation for ${username}:`, rawRep);
        
        if (rawRep !== 0) {
          const calculatedReputation = calculateHiveReputation(Number(rawRep));
          console.log(`Calculated reputation from alternative API for ${username}:`, calculatedReputation);
          return calculatedReputation;
        }
      }
    } catch (error) {
      console.log(`Alternative API failed for ${username}:`, error);
    }
    
    // Final fallback: try to calculate reputation from other account data
    console.log(`Trying to calculate reputation from account data for ${username}...`);
    try {
      // Use the account data we already have to estimate reputation
      const accountData = await getHiveAccount(username);
      if (accountData) {
        // Try to estimate reputation based on other metrics
        const postCount = accountData.post_count || 0;
        const curationRewards = accountData.curation_rewards || 0;
        const postingRewards = accountData.posting_rewards || 0;
        
        console.log(`Account metrics for ${username}:`, {
          postCount,
          curationRewards,
          postingRewards
        });
        
        // Simple estimation based on activity
        const postCountNum = Number(postCount);
        const curationRewardsNum = Number(curationRewards);
        const postingRewardsNum = Number(postingRewards);
        
        if (postCountNum > 1000 || curationRewardsNum > 1000000 || postingRewardsNum > 1000000) {
          const estimatedReputation = Math.min(74, Math.max(25, 25 + Math.floor(postCountNum / 200)));
          // Estimated reputation based on account activity
          return estimatedReputation;
        }
      }
    } catch (error) {
      console.log(`Reputation estimation failed for ${username}:`, error);
    }
    
    console.log(`No account found in direct API for ${username}`);
    return 25; // Default reputation
  } catch (error) {
    console.error('Error fetching user reputation:', error);
    return 25; // Default reputation on error
  }
}

/**
 * Get user wallet balances from Hive account
 */
export async function getHiveWalletBalances(username: string) {
  try {
    const account = await getHiveAccount(username);
    if (!account) {
      return {
        hive: 0,
        hbd: 0,
        hp: 0,
        savingsHbd: 0,
        vestingShares: 0,
      };
    }

    // Parse HIVE balance (e.g., "1.781 HIVE" -> 1.781)
    const hiveBalance = parseFloat(String(account.balance).split(' ')[0] || '0');
    
    // Parse HBD balance (e.g., "0.170 HBD" -> 0.170)
    const hbdBalance = parseFloat(String(account.hbd_balance).split(' ')[0] || '0');
    
    // Parse savings HBD balance
    const savingsHbdBalance = parseFloat(String(account.savings_hbd_balance).split(' ')[0] || '0');
    
    // Parse delegated vesting shares (VESTS) - this is delegated HP
    const delegatedVestingShares = parseFloat(String(account.delegated_vesting_shares).split(' ')[0] || '0');
    
    // Parse vesting shares (VESTS) - this is what determines Hive Power
    const vestingShares = parseFloat(String(account.vesting_shares).split(' ')[0] || '0');
    
    // Get global properties to convert VESTS to HP
    if (!client) {
      throw new Error('Hive client not initialized');
    }
    const globalProps = await client.database.getDynamicGlobalProperties();
    const totalVestingShares = parseFloat(String(globalProps.total_vesting_shares).split(' ')[0] || '1');
    const totalVestingFundHive = parseFloat(String(globalProps.total_vesting_fund_hive).split(' ')[0] || '1');
    
    // Calculate Hive Power (HP) from VESTS
    const hivePerVest = totalVestingFundHive / totalVestingShares;
    const hivePower = vestingShares * hivePerVest;
    const delegatedHivePower = delegatedVestingShares * hivePerVest;

    return {
      hive: parseFloat(hiveBalance.toFixed(3)),
      hbd: parseFloat(hbdBalance.toFixed(3)),
      hp: parseFloat(hivePower.toFixed(3)),
      savingsHbd: parseFloat(savingsHbdBalance.toFixed(3)),
      savingsHive: parseFloat(delegatedHivePower.toFixed(3)), // This is delegated HP, not savings
      vestingShares: parseFloat(vestingShares.toFixed(6)),
    };
  } catch (error) {
    console.error('Error fetching wallet balances:', error);
    return {
      hive: 0,
      hbd: 0,
      hp: 0,
      savingsHbd: 0,
      savingsHive: 0,
      vestingShares: 0,
    };
  }
}

/**
 * Get current HIVE and HBD prices in USD
 */
export async function getHivePrices() {
  try {
    // Use CoinGecko API to get current prices
    const response = await fetch('https://api.coingecko.com/api/v3/simple/price?ids=hive,hive_dollar&vs_currencies=usd');
    const data = await response.json();
    
    return {
      hive: data.hive?.usd || 0.25, // Fallback to $0.25 if API fails
      hbd: data.hive_dollar?.usd || 1.00, // HBD should be ~$1
    };
  } catch (error) {
    // Fallback prices if API fails
    return {
      hive: 0.25,
      hbd: 1.00,
    };
  }
}

/**
 * Get user metadata (profile information)
 */
export async function getUserMetadata(username: string): Promise<HiveUserMetadata | null> {
  try {
    const account = await getHiveAccount(username);
    if (!account) {
      return null;
    }

    let metadata: HiveUserMetadata = {};
    
    // Parse JSON metadata if it exists
    if (account.posting_json_metadata) {
      try {
        metadata = JSON.parse(account.posting_json_metadata);
      } catch (e) {
        console.error('Error parsing metadata:', e);
      }
    }

    return metadata;
  } catch (error) {
    console.error('Error getting user metadata:', error);
    return null;
  }
}

/**
 * Update user profile using custom_json
 */
export async function updateUserProfile(
  username: string,
  profileData: any,
  authMethod: 'keychain' | 'hivesigner' = 'keychain'
): Promise<boolean> {
  if (!client) {
    throw new Error('Hive client not initialized');
  }

  const customJson = {
    id: 'sportsarena_profile' as HiveCustomJsonId,
    required_auths: [],
    required_posting_auths: [username],
    json: JSON.stringify(profileData),
  };

  if (authMethod === 'keychain') {
    return broadcastCustomJsonKeychain(username, customJson);
  } else {
    throw new Error('Hivesigner not yet implemented');
  }
}

// ============================================
// POST FUNCTIONS
// ============================================

/**
 * Create a new post using custom_json
 */
export async function createPost(
  username: string,
  content: string,
  imageUrl?: string,
  sport?: string
): Promise<boolean> {
  const postData: Partial<HiveSportsArenaPost> = {
    author: username,
    permlink: generatePermlink(),
    content,
    imageUrl,
    sport,
    createdAt: Date.now(),
    likes: [],
    comments: [],
  };

  const customJson = {
    id: 'sportsarena_post' as HiveCustomJsonId,
    required_auths: [],
    required_posting_auths: [username],
    json: JSON.stringify(postData),
  };

  return broadcastCustomJsonKeychain(username, customJson);
}

/**
 * Like a post
 */
export async function likePost(
  username: string,
  postAuthor: string,
  postPermlink: string
): Promise<boolean> {
  const likeData = {
    user: username,
    postAuthor,
    postPermlink,
    timestamp: Date.now(),
  };

  const customJson = {
    id: 'sportsarena_like' as HiveCustomJsonId,
    required_auths: [],
    required_posting_auths: [username],
    json: JSON.stringify(likeData),
  };

  return broadcastCustomJsonKeychain(username, customJson);
}

/**
 * Add a comment to a post
 */
export async function addComment(
  username: string,
  postAuthor: string,
  postPermlink: string,
  content: string,
  parentId?: string
): Promise<boolean> {
  const commentData: Partial<HiveSportsArenaComment> = {
    id: generatePermlink(),
    author: username,
    content,
    createdAt: Date.now(),
    parentId,
  };

  const customJson = {
    id: 'sportsarena_comment' as HiveCustomJsonId,
    required_auths: [],
    required_posting_auths: [username],
    json: JSON.stringify({
      postAuthor,
      postPermlink,
      comment: commentData,
    }),
  };

  return broadcastCustomJsonKeychain(username, customJson);
}

// ============================================
// FOLLOW FUNCTIONS
// ============================================

/**
 * Follow a user
 */
export async function followUser(follower: string, following: string): Promise<boolean> {
  const followData = {
    follower,
    following,
    what: ['blog'], // Standard Hive follow
  };

  const customJson = {
    id: 'follow',
    required_auths: [],
    required_posting_auths: [follower],
    json: JSON.stringify(['follow', followData]),
  };

  return broadcastCustomJsonKeychain(follower, customJson);
}

/**
 * Unfollow a user
 */
export async function unfollowUser(follower: string, following: string): Promise<boolean> {
  const unfollowData = {
    follower,
    following,
    what: [], // Empty array = unfollow
  };

  const customJson = {
    id: 'follow',
    required_auths: [],
    required_posting_auths: [follower],
    json: JSON.stringify(['follow', unfollowData]),
  };

  return broadcastCustomJsonKeychain(follower, customJson);
}

/**
 * Get list of accounts a user is following
 */
export async function getFollowing(username: string, limit: number = 100): Promise<string[]> {
  if (!client) {
    throw new Error('Hive client not initialized');
  }

  try {
    const following = await client.database.call('get_following', [username, '', 'blog', limit]);
    return following.map((f: any) => f.following);
  } catch (error) {
    console.error('Error getting following list:', error);
    return [];
  }
}

/**
 * Get list of accounts following a user
 */
export async function getFollowers(username: string, limit: number = 100): Promise<string[]> {
  if (!client) {
    throw new Error('Hive client not initialized');
  }

  try {
    const followers = await client.database.call('get_followers', [username, '', 'blog', limit]);
    return followers.map((f: any) => f.follower);
  } catch (error) {
    console.error('Error getting followers list:', error);
    return [];
  }
}

/**
 * Get all followers for a user (handles pagination)
 */
export async function getAllFollowers(username: string): Promise<string[]> {
  if (!client) {
    throw new Error('Hive client not initialized');
  }

  try {
    let allFollowers: string[] = [];
    let start = '';
    const limit = 1000; // Maximum per request
    
    while (true) {
      const followers = await client.database.call('get_followers', [username, start, 'blog', limit]);
      
      if (followers.length === 0) {
        break;
      }
      
      const followerNames = followers.map((f: any) => f.follower);
      allFollowers = allFollowers.concat(followerNames);
      
      // If we got less than the limit, we've reached the end
      if (followers.length < limit) {
        break;
      }
      
      // Set start to the last follower for next iteration
      start = followerNames[followerNames.length - 1];
    }
    
    return allFollowers;
  } catch (error) {
    console.error('Error getting all followers:', error);
    return [];
  }
}

/**
 * Get all following for a user (handles pagination)
 */
export async function getAllFollowing(username: string): Promise<string[]> {
  if (!client) {
    throw new Error('Hive client not initialized');
  }

  try {
    let allFollowing: string[] = [];
    let start = '';
    const limit = 1000; // Maximum per request
    
    while (true) {
      const following = await client.database.call('get_following', [username, start, 'blog', limit]);
      
      if (following.length === 0) {
        break;
      }
      
      const followingNames = following.map((f: any) => f.following);
      allFollowing = allFollowing.concat(followingNames);
      
      // If we got less than the limit, we've reached the end
      if (following.length < limit) {
        break;
      }
      
      // Set start to the last following for next iteration
      start = followingNames[followingNames.length - 1];
    }
    
    return allFollowing;
  } catch (error) {
    console.error('Error getting all following:', error);
    return [];
  }
}

/**
 * Get Resource Credits information for a user
 */
/**
 * Get voting mana (voting power) for a Hive account
 * @param username Hive username
 * @returns Object with current mana, max mana, and percentage
 */
export async function getVotingMana(username: string) {
  if (!client) {
    throw new Error('Hive client not initialized');
  }

  try {
    const account = await getHiveAccount(username);
    if (!account) {
      return {
        current: 0,
        max: 0,
        percentage: 0
      };
    }

    // Get voting manabar data
    const votingManabar = (account as any).voting_manabar;
    
    if (!votingManabar) {
      return {
        current: 0,
        max: 0,
        percentage: 0
      };
    }

    // Get vesting shares to calculate max voting mana
    const vestingShares = parseFloat(String(account.vesting_shares).split(' ')[0] || '0');
    const receivedVestingShares = parseFloat(String(account.received_vesting_shares).split(' ')[0] || '0');
    const delegatedVestingShares = parseFloat(String(account.delegated_vesting_shares).split(' ')[0] || '0');
    
    // Calculate effective vesting shares (HP)
    const effectiveVestingShares = vestingShares + receivedVestingShares - delegatedVestingShares;
    
    // Max voting mana is based on effective vesting shares (in the same units)
    // The max mana is stored as effectiveVestingShares * 1000000 (VESTS to mana conversion)
    const maxMana = effectiveVestingShares * 1000000;

    // Calculate current voting mana based on regeneration
    const now = new Date().getTime() / 1000; // Current time in seconds
    const lastUpdate = Number(votingManabar.last_update_time);
    const timePassed = now - lastUpdate;
    
    // Voting mana regenerates at 20% per day
    // Full regeneration takes 5 days (432000 seconds)
    const FULL_REGENERATION_SECONDS = 5 * 24 * 60 * 60; // 432000 seconds
    const regenerationPerSecond = maxMana / FULL_REGENERATION_SECONDS;
    const regeneratedMana = Math.min(timePassed * regenerationPerSecond, maxMana - Number(votingManabar.current_mana));
    const currentMana = Math.min(Number(votingManabar.current_mana) + regeneratedMana, maxMana);
    
    const percentage = (currentMana / maxMana) * 100;

    console.log('Voting Mana Debug for', username, ':');
    console.log('vestingShares:', vestingShares);
    console.log('effectiveVestingShares:', effectiveVestingShares);
    console.log('maxMana (calculated):', maxMana);
    console.log('votingManabar.current_mana:', votingManabar.current_mana);
    console.log('votingManabar.last_update_time:', votingManabar.last_update_time);
    console.log('now (timestamp):', now);
    console.log('lastUpdate (timestamp):', lastUpdate);
    console.log('timePassed (seconds):', timePassed);
    console.log('regeneratedMana:', regeneratedMana);
    console.log('currentMana (total):', currentMana);
    console.log('percentage:', percentage);
    console.log('RAW percentage from current_mana only:', (Number(votingManabar.current_mana) / maxMana) * 100);

    return {
      current: Math.floor(currentMana),
      max: Math.floor(maxMana),
      percentage: Math.round(percentage * 100) / 100 // Keep 2 decimal places for debugging
    };
  } catch (error) {
    console.error('Error getting voting mana:', error);
    return {
      current: 0,
      max: 0,
      percentage: 0
    };
  }
}

export async function getResourceCredits(username: string) {
  if (!client) {
    throw new Error('Hive client not initialized');
  }

  try {
    // Use the correct API call for Resource Credits
    const rcResponse = await client.database.call('find_rc_accounts', [[username]]);
    
    if (!rcResponse || !rcResponse[0]) {
      
      // Alternative: Try to get RC data from account history or use a different method
      // For now, let's use a simplified approach based on Hive Power
      const account = await getHiveAccount(username);
      if (!account) {
        return {
          current: 0,
          max: 0,
          percentage: 0,
          regenerated: 0
        };
      }
      
      // Calculate RC based on Hive Power (simplified approach)
      const vestingShares = parseFloat(String(account.vesting_shares).split(' ')[0] || '0');
      const delegatedVestingShares = parseFloat(String(account.delegated_vesting_shares).split(' ')[0] || '0');
      const netVestingShares = vestingShares - delegatedVestingShares;
      
      // Get global properties for RC calculation
      const globalProps = await client.database.getDynamicGlobalProperties();
      const totalVestingShares = parseFloat(String(globalProps.total_vesting_shares).split(' ')[0] || '1');
      // Use a reasonable default for total RC if not available
      const totalRc = 1000000000; // 1 billion RC as default
      
      // Calculate max RC based on HP
      const maxRc = (netVestingShares / totalVestingShares) * totalRc;
      
      // For now, assume RC is at 100% (fully regenerated)
      const currentRc = maxRc;
      const percentage = 100;
      
      
      return {
        current: Math.floor(currentRc),
        max: Math.floor(maxRc),
        percentage: percentage,
        regenerated: 0
      };
    }
    
    const rcAccount = rcResponse[0];
    
    // Extract RC data from the response
    const rcManabar = rcAccount.rc_manabar;
    const maxRc = rcAccount.max_rc;
    
    if (!rcManabar || !maxRc) {
      return {
        current: 0,
        max: 0,
        percentage: 0,
        regenerated: 0
      };
    }

    // Calculate current RC based on regeneration
    const now = new Date().getTime() / 1000; // Current time in seconds
    const lastUpdate = new Date(rcManabar.last_update_time).getTime() / 1000;
    const timePassed = now - lastUpdate;
    
    // RC regenerates at 20% per day (approximately 0.000231481% per second)
    const regenerationRate = 0.000231481; // per second
    const regeneratedRc = Math.min(timePassed * regenerationRate * maxRc, maxRc);
    const currentRc = Math.min(rcManabar.current_mana + regeneratedRc, maxRc);
    
    const percentage = (currentRc / maxRc) * 100;

    // If current_mana is already at or near max, use 100%
    const simplePercentage = rcManabar.current_mana >= maxRc * 0.99 ? 100 : percentage;


    return {
      current: Math.floor(currentRc),
      max: Math.floor(maxRc),
      percentage: Math.round(simplePercentage * 100) / 100,
      regenerated: Math.floor(regeneratedRc)
    };
  } catch (error) {
    console.error('Error getting resource credits:', error);
    return {
      current: 0,
      max: 0,
      percentage: 0,
      regenerated: 0
    };
  }
}

/**
 * Get Resource Credit costs for different operations
 */
export async function getResourceCreditCosts() {
  if (!client) {
    throw new Error('Hive client not initialized');
  }

  try {
    const [resourceParams, resourcePool] = await Promise.all([
      client.database.call('get_resource_params', []),
      client.database.call('get_resource_pool', [])
    ]);

    return {
      resourceParams,
      resourcePool
    };
  } catch (error) {
    console.error('Error getting RC costs:', error);
    return {
      resourceParams: null,
      resourcePool: null
    };
  }
}

// ============================================
// QUERY FUNCTIONS
// ============================================

/**
 * Get account history (for retrieving custom_json operations)
 */
export async function getAccountHistory(
  username: string,
  limit: number = 100,
  filterByCustomJsonId?: HiveCustomJsonId
) {
  if (!client) {
    throw new Error('Hive client not initialized');
  }

  try {
    const history = await client.database.getAccountHistory(username, -1, limit);
    
    if (filterByCustomJsonId) {
      return history.filter((item: any) => {
        const op = item[1];
        return op.op[0] === 'custom_json' && op.op[1].id === filterByCustomJsonId;
      });
    }
    
    return history;
  } catch (error) {
    console.error('Error getting account history:', error);
    return [];
  }
}

/**
 * Get posts from multiple users (feed)
 */
export async function getFeedPosts(usernames: string[], limit: number = 50): Promise<any[]> {
  if (!client) {
    throw new Error('Hive client not initialized');
  }

  try {
    const allPosts: any[] = [];
    
    // Get history for each user
    for (const username of usernames) {
      const history = await getAccountHistory(username, limit, 'sportsarena_post');
      const posts = history.map((item: any) => {
        const jsonData = JSON.parse(item[1].op[1].json);
        return {
          ...jsonData,
          blockNum: item[0],
        };
      });
      allPosts.push(...posts);
    }

    // Sort by timestamp
    return allPosts.sort((a, b) => b.createdAt - a.createdAt);
  } catch (error) {
    console.error('Error getting feed posts:', error);
    return [];
  }
}

// ============================================
// HIVE KEYCHAIN FUNCTIONS
// ============================================

/**
 * Broadcast custom_json operation using Hive Keychain
 */
function broadcastCustomJsonKeychain(
  username: string,
  customJson: any
): Promise<boolean> {
  return new Promise((resolve, reject) => {
    const keychain = getHiveKeychain();
    
    if (!keychain) {
      reject(new Error('Hive Keychain not installed'));
      return;
    }

    keychain.requestCustomJson(
      username,
      customJson.id,
      'Posting',
      customJson.json,
      'Sports Arena',
      (response: HiveKeychainResponse) => {
        if (response.success) {
          resolve(true);
        } else {
          reject(new Error(response.message || 'Transaction failed'));
        }
      }
    );
  });
}

/**
 * Sign message with Hive Keychain (for authentication)
 */
export function signMessageKeychain(
  username: string,
  message: string
): Promise<{ signature: string; publicKey: string }> {
  return new Promise((resolve, reject) => {
    const keychain = getHiveKeychain();
    
    if (!keychain) {
      reject(new Error('Hive Keychain not installed'));
      return;
    }

    keychain.requestSignBuffer(
      username,
      message,
      'Posting',
      (response: HiveKeychainResponse) => {
        if (response.success) {
          resolve({
            signature: response.result.signature,
            publicKey: response.result.publicKey,
          });
        } else {
          reject(new Error(response.message || 'Signing failed'));
        }
      }
    );
  });
}

// ============================================
// UTILITY FUNCTIONS
// ============================================

/**
 * Generate a unique permlink for posts/comments
 */
function generatePermlink(): string {
  const timestamp = Date.now();
  const random = Math.random().toString(36).substring(2, 8);
  return `sportsarena-${timestamp}-${random}`;
}

/**
 * Verify if a username exists on Hive
 */
export async function verifyUsername(username: string): Promise<boolean> {
  try {
    const account = await getHiveAccount(username);
    return account !== null;
  } catch (error) {
    return false;
  }
}

/**
 * Get user's voting power
 */
export async function getVotingPower(username: string): Promise<number> {
  try {
    const account = await getHiveAccount(username);
    if (!account) {
      return 0;
    }
    
    // Calculate current voting power
    const votingPower = account.voting_power / 100;
    return votingPower;
  } catch (error) {
    console.error('Error getting voting power:', error);
    return 0;
  }
}

