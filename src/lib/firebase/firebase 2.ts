import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";
import { getStorage } from "firebase/storage";
import { getDatabase } from "firebase/database";

// Check if Firebase environment variables are available
console.log('Firebase Debug: Checking environment variables...');
console.log('NEXT_PUBLIC_FIREBASE_API_KEY:', process.env.NEXT_PUBLIC_FIREBASE_API_KEY ? 'SET' : 'NOT SET');
console.log('NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN:', process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN ? 'SET' : 'NOT SET');
console.log('NEXT_PUBLIC_FIREBASE_PROJECT_ID:', process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID ? 'SET' : 'NOT SET');
console.log('NEXT_PUBLIC_FIREBASE_DATABASE_URL:', process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL ? 'SET' : 'NOT SET');

const hasFirebaseConfig = process.env.NEXT_PUBLIC_FIREBASE_API_KEY && 
                         process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN &&
                         process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID &&
                         process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL;

console.log('Firebase Debug: hasFirebaseConfig:', hasFirebaseConfig);

const firebaseConfig = hasFirebaseConfig ? {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,
  databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL,
} : {
  // Fallback configuration for development (will not work for auth but prevents errors)
  apiKey: "demo-api-key",
  authDomain: "demo-project.firebaseapp.com",
  projectId: "demo-project",
  storageBucket: "demo-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "demo-app-id",
  databaseURL: "https://demo-project-default-rtdb.firebaseio.com",
};

let app: any = null;
let auth: any = null;
let db: any = null;
let storage: any = null;
let realtimeDb: any = null;

try {
  // Initialize Firebase only if we have valid config
  if (hasFirebaseConfig) {
    console.log('Firebase: Initializing with config...');
    app = getApps().length ? getApp() : initializeApp(firebaseConfig);
    console.log('Firebase: App initialized');
    auth = getAuth(app);
    console.log('Firebase: Auth initialized');
    db = getFirestore(app);
    console.log('Firebase: Firestore initialized');
    storage = getStorage(app);
    console.log('Firebase: Storage initialized');
    realtimeDb = getDatabase(app);
    console.log('Firebase: Realtime Database initialized');
    
    // Reduce Firebase console warnings in development
    if (process.env.NODE_ENV === 'development') {
      // Suppress Firebase heartbeats warnings
      const originalConsoleWarn = console.warn;
      console.warn = (...args) => {
        if (args[0] && typeof args[0] === 'string' && 
            (args[0].includes('heartbeats') || args[0].includes('undefined'))) {
          return; // Suppress heartbeats and undefined warnings
        }
        originalConsoleWarn.apply(console, args);
      };
      
      // Also suppress console.log for heartbeats
      const originalConsoleLog = console.log;
      console.log = (...args) => {
        if (args[0] && typeof args[0] === 'string' && args[0].includes('heartbeats')) {
          return; // Suppress heartbeats logs
        }
        originalConsoleLog.apply(console, args);
      };
    }
  } else {
    console.warn("Firebase configuration not found. Authentication features will be disabled.");
    // Create mock objects to prevent errors
    app = null;
    auth = null;
    db = null;
    storage = null;
    realtimeDb = null;
  }
} catch (error) {
  console.error("Firebase initialization failed:", error);
  app = null;
  auth = null;
  db = null;
  storage = null;
  realtimeDb = null;
}

export { app, auth, db, storage, realtimeDb };
