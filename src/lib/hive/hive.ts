import { Client } from '@hiveio/dhive';

// Hive node addresses - using public nodes
const HIVE_NODES = [
  'https://api.hive.blog',
  'https://api.deathwing.me',
  'https://hived.emre.sh',
  'https://api.openhive.network',
];

// Check if Hive configuration is available
console.log('Hive Debug: Initializing Hive client...');

let client: Client | null = null;

try {
  // Initialize Hive client with multiple nodes for failover
  client = new Client(HIVE_NODES, {
    timeout: 3000,
    failoverThreshold: 10,
    consoleOnFailover: true,
  });
  
  console.log('Hive: Client initialized successfully');
} catch (error) {
  console.error("Hive initialization failed:", error);
  client = null;
}

// Hive Keychain API detection
export const isHiveKeychainInstalled = (): boolean => {
  if (typeof window === 'undefined') return false;
  return !!(window as any).hive_keychain;
};

// Get Hive Keychain instance
export const getHiveKeychain = () => {
  if (typeof window === 'undefined') return null;
  return (window as any).hive_keychain;
};

// Hivesigner configuration
export const HIVESIGNER_CONFIG = {
  app: process.env.NEXT_PUBLIC_HIVE_APP_NAME || 'sportsarena',
  callbackURL: process.env.NEXT_PUBLIC_HIVE_CALLBACK_URL || (typeof window !== 'undefined' ? window.location.origin : ''),
  scope: ['login', 'vote', 'comment', 'posting'],
};

export { client };

