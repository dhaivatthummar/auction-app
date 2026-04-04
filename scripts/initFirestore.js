import { initializeApp } from 'firebase/app';
import { getFirestore, doc, setDoc, serverTimestamp } from 'firebase/firestore';
import { readFileSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';

// Manually load .env since Node doesn't do it automatically
const __dirname = dirname(fileURLToPath(import.meta.url));
const envPath = resolve(__dirname, '../.env');
const envVars = readFileSync(envPath, 'utf-8');
envVars.split('\n').forEach(line => {
  const [key, ...rest] = line.split('=');
  if (key && !key.startsWith('#') && rest.length) {
    process.env[key.trim()] = rest.join('=').trim();
  }
});

// Firebase configuration from environment variables
const firebaseConfig = {
  apiKey: process.env.VITE_FIREBASE_API_KEY,
  authDomain: process.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: process.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: process.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: process.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: process.env.VITE_FIREBASE_APP_ID
};

async function initializeFirestore() {
  try {
    console.log('🔥 Initializing Firestore...\n');

    // Initialize Firebase
    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app);

    console.log('📊 Project ID:', firebaseConfig.projectId);
    console.log('🌍 Auth Domain:', firebaseConfig.authDomain);
    console.log('');

    // Create auction/current document
    console.log('Creating auction/current document...');
    await setDoc(doc(db, 'auction', 'current'), {
      currentPlayerId: null,
      currentBid: 0,
      leadingTeamId: null,
      status: 'idle',
      updatedAt: serverTimestamp()
    });
    console.log('✅ Created auction/current document');

    // Create config/setup document
    console.log('Creating config/setup document...');
    await setDoc(doc(db, 'config', 'setup'), {
      setupComplete: false,
      createdAt: serverTimestamp()
    });
    console.log('✅ Created config/setup document');

    console.log('');
    console.log('🎉 Firestore initialization complete!');
    console.log('');
    console.log('Next steps:');
    console.log('1. Run: npm run dev');
    console.log('2. Open: http://localhost:5173');
    console.log('3. Login as manager and complete setup wizard');
    console.log('');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error initializing Firestore:', error);
    console.error('');
    console.error('Troubleshooting:');
    console.error('1. Check that .env file exists with correct Firebase config');
    console.error('2. Verify Firestore is enabled in Firebase Console');
    console.error('3. Check Firestore security rules allow write access');
    console.error('');
    process.exit(1);
  }
}

initializeFirestore();
