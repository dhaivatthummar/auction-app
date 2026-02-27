# 🔥 Firebase Setup Guide

## Step 1: Initialize Firestore

Before running the application, you need to initialize Firestore with the required collections and documents.

### Run the initialization script:

```bash
npm run init-firestore
```

This script will:
- ✅ Create `auction/current` document with initial state
- ✅ Create `config/setup` document
- ✅ Validate Firebase connection

### Expected Output:

```
🔥 Initializing Firestore...

📊 Project ID: company-auction-system
🌍 Auth Domain: company-auction-system.firebaseapp.com

Creating auction/current document...
✅ Created auction/current document
Creating config/setup document...
✅ Created config/setup document

🎉 Firestore initialization complete!

Next steps:
1. Run: npm run dev
2. Open: http://localhost:5173
3. Login as manager and complete setup wizard
```

---

## Step 2: Start the Application

```bash
npm run dev
```

Open http://localhost:5173

---

## Step 3: Login as Manager

1. Click "Enter as Auction Manager"
2. Enter password: `Dha@13548080`
3. Complete the setup wizard:
   - Create 4 teams
   - Add 4 captains (1 per team)
   - Add 4 pre-selected players (1 per team)
   - Add minimum 32 auction players
   - Click "Complete Setup & Start Auction"

---

## Firestore Collections Structure

After initialization and setup, your Firestore will have:

### Collection: `teams`
```javascript
{
  name: "Thunder Strikers",
  budget: 100000,
  playerCount: 2,
  femaleCount: 0,
  createdAt: Timestamp
}
```

### Collection: `players`
```javascript
{
  name: "Virat Sharma",
  gender: "male",
  basePrice: 5000,
  soldPrice: 0,
  teamId: "team_id_here",
  status: "sold",
  isCaptain: true,
  createdAt: Timestamp
}
```

### Collection: `auction`
Document ID: `current`
```javascript
{
  currentPlayerId: null,
  currentBid: 0,
  leadingTeamId: null,
  status: "idle",
  updatedAt: Timestamp
}
```

### Collection: `config`
Document ID: `setup`
```javascript
{
  setupComplete: false,
  createdAt: Timestamp
}
```

---

## Troubleshooting

### Error: "Permission denied"
- Check Firestore security rules in Firebase Console
- Rules should allow public read/write for internal use:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true;
    }
  }
}
```

### Error: "Firebase not initialized"
- Verify `.env` file exists with correct Firebase config
- Check all environment variables are set
- Restart dev server after changing `.env`

### Error: "Document already exists"
- The initialization script is idempotent
- It's safe to run multiple times
- Existing documents will be overwritten

---

## Verifying Firestore Data

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Select your project: `company-auction-system`
3. Click "Firestore Database" in sidebar
4. You should see collections: `auction`, `config`
5. After setup, you'll also see: `teams`, `players`

---

## Resetting Data

If you need to start fresh:

1. Login as manager
2. Click "🗑️ Reset All Data" button
3. Confirm twice (this is permanent!)
4. All teams and players will be deleted
5. You can run setup wizard again

---

## Environment Variables

Make sure your `.env` file contains:

```env
VITE_FIREBASE_API_KEY=AIzaSyAQ8riijjFrDjhdoK6mRHxrV4P9jqHrKBM
VITE_FIREBASE_AUTH_DOMAIN=company-auction-system.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=company-auction-system
VITE_FIREBASE_STORAGE_BUCKET=company-auction-system.firebasestorage.app
VITE_FIREBASE_MESSAGING_SENDER_ID=566117556990
VITE_FIREBASE_APP_ID=1:566117556990:web:24f5ca38c5545469dd7baf
VITE_MANAGER_PASSWORD=Dha@13548080
```

⚠️ **Never commit `.env` to version control!**

---

## Next Steps

Once Firestore is initialized and the app is running:

1. ✅ Complete setup wizard
2. ✅ Test real-time sync (open in multiple tabs)
3. ✅ Run auction
4. ✅ Deploy to Netlify

---

## Support

If you encounter issues:
1. Check Firebase Console for errors
2. Check browser console for JavaScript errors
3. Verify Firestore security rules
4. Ensure `.env` file is correct
5. Try running `npm run init-firestore` again
