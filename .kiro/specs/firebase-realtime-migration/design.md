# Firebase Realtime Migration - Design Document

## 1. Firebase Project Setup (Step-by-Step)

### Step 1: Create Firebase Project
1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Click "Add project" or "Create a project"
3. Enter project name: `company-auction-system` (or your preferred name)
4. Disable Google Analytics (not needed for this project)
5. Click "Create project"
6. Wait for project creation to complete

### Step 2: Enable Firestore Database
1. In Firebase Console, click "Firestore Database" in left sidebar
2. Click "Create database"
3. Select "Start in production mode" (we'll add custom rules)
4. Choose Firestore location (select closest to your users)
5. Click "Enable"
6. Wait for database provisioning

### Step 3: Configure Firestore Security Rules
1. In Firestore Database, click "Rules" tab
2. Replace default rules with:

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    // Allow public read/write for internal one-day event
    // WARNING: This is for temporary internal use only
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

3. Click "Publish"

**⚠️ Security Note**: These rules allow public access. For production use, implement proper authentication.

### Step 4: Get Firebase Configuration
1. Click the gear icon (⚙️) next to "Project Overview"
2. Select "Project settings"
3. Scroll down to "Your apps" section
4. Click the web icon (`</>`) to add a web app
5. Enter app nickname: `auction-web-app`
6. Do NOT check "Firebase Hosting" (we're using Netlify)
7. Click "Register app"
8. Copy the Firebase configuration object (looks like this):

```javascript
const firebaseConfig = {
  apiKey: "AIza...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123456789:web:abc123"
};
```

9. Keep this configuration handy for next step

### Step 5: Create Environment File
You'll create a `.env` file in your project root with these values.

---

## 2. System Architecture

### 2.1 High-Level Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     Client Browsers                          │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐      │
│  │   Manager    │  │ Public View  │  │ Public View  │      │
│  │   (Write)    │  │  (Read Only) │  │  (Read Only) │      │
│  └──────┬───────┘  └──────┬───────┘  └──────┬───────┘      │
│         │                  │                  │               │
│         └──────────────────┼──────────────────┘              │
│                            │                                  │
└────────────────────────────┼──────────────────────────────────┘
                             │
                    ┌────────▼────────┐
                    │  React App      │
                    │  (Vite)         │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │ Firebase SDK    │
                    │ (onSnapshot)    │
                    └────────┬────────┘
                             │
                    ┌────────▼────────┐
                    │   Firestore     │
                    │   Database      │
                    │                 │
                    │  ┌───────────┐  │
                    │  │  teams    │  │
                    │  ├───────────┤  │
                    │  │  players  │  │
                    │  ├───────────┤  │
                    │  │  auction  │  │
                    │  └───────────┘  │
                    └─────────────────┘
```

### 2.2 Real-Time Data Flow

```
Manager Action (e.g., Place Bid)
        ↓
Validate on Client
        ↓
Write to Firestore
        ↓
Firestore onSnapshot Triggers
        ↓
All Connected Clients Receive Update
        ↓
React State Updates
        ↓
UI Re-renders Automatically
```

---

## 3. Firestore Database Schema

### 3.1 Collection: `teams`

**Document Structure:**
```javascript
{
  id: "auto-generated-by-firestore",
  name: "Thunder Strikers",
  budget: 100000,
  playerCount: 2,        // Starts at 2 (captain + pre-selected)
  femaleCount: 0,        // Varies based on captain/pre-selected
  createdAt: Timestamp
}
```

**Indexes**: None required (small dataset)

**Example Document ID**: `team_abc123xyz`

---

### 3.2 Collection: `players`

**Document Structure:**
```javascript
{
  id: "auto-generated-by-firestore",
  name: "Virat Sharma",
  gender: "male",        // "male" | "female"
  basePrice: 5000,
  soldPrice: 0,          // null for unsold, 0 for free (captain/pre-selected), >0 for auctioned
  teamId: null,          // null if unsold, team document ID if sold
  status: "unsold",      // "unsold" | "sold"
  isCaptain: false,      // true for captains, false otherwise
  createdAt: Timestamp
}
```

**Indexes Required:**
- Composite index: `status` (Ascending) + `createdAt` (Ascending)
  - Used for: Querying unsold players for random picker

**Example Document ID**: `player_xyz789abc`

---

### 3.3 Collection: `auction`

**Single Document: `current`**

```javascript
{
  currentPlayerId: null,     // Player document ID or null
  currentBid: 0,
  leadingTeamId: null,       // Team document ID or null
  status: "idle",            // "idle" | "bidding"
  updatedAt: Timestamp
}
```

**Document ID**: `current` (fixed, only one document)

**Purpose**: Stores the current auction state for real-time sync

---

### 3.4 Collection: `config` (Optional)

**Single Document: `setup`**

```javascript
{
  setupComplete: false,
  createdAt: Timestamp
}
```

**Document ID**: `setup` (fixed)

**Purpose**: Track if initial setup wizard has been completed

---

## 4. Service Layer Design

### 4.1 File: `src/firebase/firebaseConfig.js`

**Purpose**: Initialize Firebase app

```javascript
import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firestore
export const db = getFirestore(app);
```

---

### 4.2 File: `src/firebase/firestoreService.js`

**Purpose**: Firestore CRUD operations

**API Design:**

```javascript
// Teams
export const createTeam(name) → Promise<teamId>
export const getTeams() → Promise<Team[]>
export const updateTeam(teamId, updates) → Promise<void>
export const deleteAllTeams() → Promise<void>

// Players
export const createPlayer(playerData) → Promise<playerId>
export const getPlayers() → Promise<Player[]>
export const getUnsoldPlayers() → Promise<Player[]>
export const updatePlayer(playerId, updates) → Promise<void>
export const deleteAllPlayers() → Promise<void>

// Auction
export const getAuctionState() → Promise<AuctionState>
export const updateAuctionState(updates) → Promise<void>
export const resetAuctionState() → Promise<void>

// Batch Operations
export const sellPlayerBatch(playerId, teamId, price) → Promise<void>
export const resetAllData() → Promise<void>

// Real-time Subscriptions
export const subscribeToTeams(callback) → unsubscribe
export const subscribeToPlayers(callback) → unsubscribe
export const subscribeToAuction(callback) → unsubscribe
```

---

### 4.3 File: `src/hooks/useRealtimeAuction.js`

**Purpose**: Custom hook for real-time auction state

```javascript
export const useRealtimeAuction = () => {
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);
  const [auctionState, setAuctionState] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // Subscribe to all collections
    // Return cleanup function
  }, []);

  return { teams, players, auctionState, loading, error };
};
```

---

## 5. Initialization Script

### 5.1 File: `scripts/initFirestore.js`

**Purpose**: One-time script to initialize Firestore

**What it does:**
1. Connects to Firestore
2. Creates `auction/current` document with initial state
3. Creates `config/setup` document
4. Validates connection
5. Prints success message

**Run command:**
```bash
npm run init-firestore
```

**Script content:**
```javascript
import { db } from '../src/firebase/firebaseConfig.js';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';

async function initializeFirestore() {
  try {
    console.log('🔥 Initializing Firestore...');

    // Create auction/current document
    await setDoc(doc(db, 'auction', 'current'), {
      currentPlayerId: null,
      currentBid: 0,
      leadingTeamId: null,
      status: 'idle',
      updatedAt: serverTimestamp()
    });
    console.log('✅ Created auction/current document');

    // Create config/setup document
    await setDoc(doc(db, 'config', 'setup'), {
      setupComplete: false,
      createdAt: serverTimestamp()
    });
    console.log('✅ Created config/setup document');

    console.log('🎉 Firestore initialization complete!');
    console.log('📝 You can now run: npm run dev');
    
  } catch (error) {
    console.error('❌ Error initializing Firestore:', error);
    process.exit(1);
  }
}

initializeFirestore();
```

---

## 6. Authentication Design

### 6.1 Password Validation

**Location**: `src/App.jsx`

**Flow:**
1. User enters password in modal
2. Compare with `import.meta.env.VITE_MANAGER_PASSWORD`
3. If match:
   - Set `isManager = true`
   - Store in `localStorage.setItem('isManager', 'true')`
4. If no match:
   - Show error message
   - Clear password field

**Password Requirements:**
- Minimum 12 characters
- Must contain: uppercase, lowercase, number, special character
- Example: `AuctionM@ster2024!`

**Session Persistence:**
```javascript
// On login
localStorage.setItem('isManager', 'true');
localStorage.setItem('loginTime', Date.now());

// On page load
const isManager = localStorage.getItem('isManager') === 'true';
const loginTime = localStorage.getItem('loginTime');
const sessionValid = Date.now() - loginTime < 24 * 60 * 60 * 1000; // 24 hours

// On logout
localStorage.removeItem('isManager');
localStorage.removeItem('loginTime');
```

---

## 7. Component Updates

### 7.1 AuctionContext.jsx Changes

**Before (localStorage):**
```javascript
const [teams, setTeams] = useState([]);
useEffect(() => {
  const saved = localStorage.getItem('teams');
  setTeams(JSON.parse(saved));
}, []);
```

**After (Firestore):**
```javascript
const [teams, setTeams] = useState([]);
useEffect(() => {
  const unsubscribe = subscribeToTeams((newTeams) => {
    setTeams(newTeams);
  });
  return unsubscribe;
}, []);
```

**Key Changes:**
- Remove all `localStorage` calls
- Replace with Firestore service calls
- Use `onSnapshot` for real-time updates
- Add loading and error states

---

### 7.2 SetupWizard.jsx Changes

**Team Creation:**
```javascript
const handleCreateTeam = async (e) => {
  e.preventDefault();
  if (teamName.trim() && teams.length < 4) {
    await createTeam(teamName.trim());
    setTeamName('');
  }
};
```

**Player Addition:**
```javascript
const handleAddPlayer = async (e) => {
  e.preventDefault();
  await createPlayer({
    name: playerName.trim(),
    gender: playerGender,
    basePrice: BASE_PRICE,
    teamId: selectedTeam || null,
    status: selectedTeam ? 'sold' : 'unsold',
    isCaptain: false
  });
};
```

---

### 7.3 BiddingModal.jsx Changes

**Place Bid:**
```javascript
const handlePlaceBid = async (e) => {
  e.preventDefault();
  
  // Validate locally first
  const validation = validateBid(selectedTeam, bidAmount);
  if (!validation.valid) {
    setError(validation.error);
    return;
  }

  // Update Firestore
  await updateAuctionState({
    currentBid: bidAmount,
    leadingTeamId: selectedTeam,
    updatedAt: serverTimestamp()
  });
  
  setBidAmount('');
  setError('');
};
```

**Sell Player:**
```javascript
const handleSell = async () => {
  if (!leadingTeam) {
    setError('No bids placed yet');
    return;
  }

  // Use batch write for atomicity
  await sellPlayerBatch(currentPlayer.id, leadingTeam, currentBid);
  
  // Confetti animation
  createConfetti();
};
```

---

### 7.4 AuctionDashboard.jsx Changes

**Add Reset Button:**
```javascript
<button 
  className="btn btn-danger" 
  onClick={handleResetAllData}
>
  🗑️ Reset All Data
</button>
```

**Reset Handler:**
```javascript
const handleResetAllData = async () => {
  const confirmed = window.confirm(
    'Are you sure you want to DELETE ALL auction data? This cannot be undone!'
  );
  
  if (!confirmed) return;
  
  const doubleConfirm = window.confirm(
    'This will permanently delete all teams, players, and auction data. Are you ABSOLUTELY sure?'
  );
  
  if (!doubleConfirm) return;
  
  try {
    await resetAllData();
    alert('All data has been reset successfully.');
  } catch (error) {
    alert('Error resetting data: ' + error.message);
  }
};
```

---

## 8. Batch Write Operations

### 8.1 Sell Player (Atomic Transaction)

```javascript
export const sellPlayerBatch = async (playerId, teamId, price) => {
  const batch = writeBatch(db);

  // 1. Update player
  const playerRef = doc(db, 'players', playerId);
  batch.update(playerRef, {
    status: 'sold',
    teamId: teamId,
    soldPrice: price
  });

  // 2. Get current team data
  const teamRef = doc(db, 'teams', teamId);
  const teamSnap = await getDoc(teamRef);
  const teamData = teamSnap.data();
  
  // Get player data to check gender
  const playerSnap = await getDoc(playerRef);
  const playerData = playerSnap.data();

  // 3. Update team
  batch.update(teamRef, {
    budget: teamData.budget - price,
    playerCount: teamData.playerCount + 1,
    femaleCount: teamData.femaleCount + (playerData.gender === 'female' ? 1 : 0)
  });

  // 4. Reset auction state
  const auctionRef = doc(db, 'auction', 'current');
  batch.update(auctionRef, {
    currentPlayerId: null,
    currentBid: 0,
    leadingTeamId: null,
    status: 'idle',
    updatedAt: serverTimestamp()
  });

  // Commit all changes atomically
  await batch.commit();
};
```

---

### 8.2 Reset All Data (Batch Delete)

```javascript
export const resetAllData = async () => {
  // Get all documents
  const teamsSnap = await getDocs(collection(db, 'teams'));
  const playersSnap = await getDocs(collection(db, 'players'));

  // Create batch
  const batch = writeBatch(db);

  // Delete all teams
  teamsSnap.forEach((doc) => {
    batch.delete(doc.ref);
  });

  // Delete all players
  playersSnap.forEach((doc) => {
    batch.delete(doc.ref);
  });

  // Reset auction state
  const auctionRef = doc(db, 'auction', 'current');
  batch.update(auctionRef, {
    currentPlayerId: null,
    currentBid: 0,
    leadingTeamId: null,
    status: 'idle',
    updatedAt: serverTimestamp()
  });

  // Reset setup flag
  const setupRef = doc(db, 'config', 'setup');
  batch.update(setupRef, {
    setupComplete: false
  });

  // Commit all changes
  await batch.commit();
};
```

---

## 9. Error Handling

### 9.1 Connection Status

```javascript
const [isOnline, setIsOnline] = useState(navigator.onLine);

useEffect(() => {
  const handleOnline = () => setIsOnline(true);
  const handleOffline = () => setIsOnline(false);
  
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);
  
  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
}, []);

// Show banner when offline
{!isOnline && (
  <div className="offline-banner">
    ⚠️ You are offline. Changes will sync when connection is restored.
  </div>
)}
```

---

### 9.2 Firestore Error Handling

```javascript
try {
  await updateAuctionState(updates);
} catch (error) {
  if (error.code === 'permission-denied') {
    setError('Permission denied. Check Firestore rules.');
  } else if (error.code === 'unavailable') {
    setError('Firestore is temporarily unavailable. Please try again.');
  } else {
    setError('An error occurred: ' + error.message);
  }
  console.error('Firestore error:', error);
}
```

---

## 10. Deployment (Netlify)

### 10.1 Build Configuration

**File: `netlify.toml`**

```toml
[build]
  command = "npm run build"
  publish = "dist"

[[redirects]]
  from = "/*"
  to = "/index.html"
  status = 200

[build.environment]
  NODE_VERSION = "18"
```

---

### 10.2 Environment Variables in Netlify

1. Go to Netlify Dashboard
2. Select your site
3. Go to "Site settings" → "Environment variables"
4. Add each variable:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_MANAGER_PASSWORD`

---

## 11. Testing Strategy

### 11.1 Real-Time Testing

**Test Scenario 1: Multi-Tab Sync**
1. Open app in Tab 1 (Manager)
2. Open app in Tab 2 (Public View)
3. Pick random player in Tab 1
4. Verify modal appears in Tab 2 within 1 second
5. Place bid in Tab 1
6. Verify bid updates in Tab 2 immediately

**Test Scenario 2: Atomic Sell**
1. Pick player and place bid
2. Click "Sell"
3. Open Firestore console
4. Verify all updates happened simultaneously:
   - Player status = "sold"
   - Team budget decreased
   - Auction reset to idle

---

### 11.2 Validation Testing

**Test Scenario 3: Budget Protection**
1. Create team with low budget (e.g., 10,000)
2. Try to bid 9,000 when team needs 2 more players
3. Verify error: "Insufficient budget reserve"

**Test Scenario 4: Female Rule**
1. Create team with 0 female players and 9 total players
2. Pick male player
3. Verify bid button disabled for that team

---

## 12. Performance Optimization

### 12.1 Firestore Best Practices

**Minimize Reads:**
- Use `onSnapshot` instead of repeated `getDocs`
- Cache data in React state
- Only subscribe to needed collections

**Batch Operations:**
- Use `writeBatch` for multiple writes
- Limit batch size to 500 operations

**Indexes:**
- Create composite index for `status + createdAt` on players collection

---

### 12.2 React Optimization

```javascript
// Memoize expensive computations
const unsoldPlayers = useMemo(() => 
  players.filter(p => p.status === 'unsold'),
  [players]
);

// Prevent unnecessary re-renders
const TeamColumn = memo(({ team }) => {
  // Component code
});
```

---

## 13. Security Considerations

### 13.1 Current Security (One-Day Event)

```javascript
// Firestore Rules (TEMPORARY)
match /{document=**} {
  allow read, write: if true;
}
```

**⚠️ WARNING**: This allows anyone to read/write. Acceptable for:
- Internal company event
- One-day usage
- Controlled environment
- No sensitive data

---

### 13.2 Production Security (If Needed Later)

```javascript
// Firestore Rules (PRODUCTION)
match /teams/{teamId} {
  allow read: if true;
  allow write: if request.auth != null;
}

match /players/{playerId} {
  allow read: if true;
  allow write: if request.auth != null;
}

match /auction/current {
  allow read: if true;
  allow write: if request.auth != null;
}
```

Then implement Firebase Authentication for managers.

---

## 14. Monitoring and Debugging

### 14.1 Firestore Console

Monitor in real-time:
1. Go to Firebase Console → Firestore Database
2. Watch documents update live
3. Check for errors in "Usage" tab

---

### 14.2 Browser DevTools

```javascript
// Enable Firestore debug logging
import { enableIndexedDbPersistence } from 'firebase/firestore';

// In development
if (import.meta.env.DEV) {
  console.log('Firestore Debug Mode Enabled');
}
```

---

## 15. Rollback Plan

If Firestore migration fails:

1. **Keep localStorage version** in a separate branch
2. **Quick rollback**: Deploy previous version from Netlify dashboard
3. **Data export**: Use Firestore export before major changes
4. **Backup script**: Export all data to JSON before reset operations

---

## Summary

This design provides:
- ✅ Complete Firebase setup instructions
- ✅ Firestore schema with all collections
- ✅ Service layer API design
- ✅ Real-time subscription architecture
- ✅ Batch write operations for atomicity
- ✅ Initialization script for one-time setup
- ✅ Strong password authentication
- ✅ Reset all data functionality
- ✅ Netlify deployment configuration
- ✅ Error handling and offline support
- ✅ Testing strategy
- ✅ Security considerations

**Next Steps:**
1. Create Firebase project (follow Step 1-4 above)
2. Get Firebase config and create `.env` file
3. Run initialization script
4. Implement service layer
5. Update components to use Firestore
6. Test real-time functionality
7. Deploy to Netlify
