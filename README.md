# 🏆 Internal Company Auction Management System (Firebase Realtime)

A real-time internal auction website for managing player selection between 4 teams with Firebase Firestore backend.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Initialize Firestore
```bash
npm run init-firestore
```

### 3. Start Development Server
```bash
npm run dev
```

Open http://localhost:5173

## 🔐 Access Modes

### Manager Mode
- Password: `Dha@13548080` (stored in `.env`)
- Full control over auction setup and bidding
- Can pick random players, place bids, and sell players
- Can reset all data

### Public View Mode
- No password required
- View-only access to live auction
- See teams, budgets, and bidding in real-time

## 📋 Features

### Real-Time Synchronization
- All connected clients see updates instantly
- No page refresh required
- Powered by Firestore onSnapshot listeners

### Setup Phase (Manager Only)
1. Create 4 teams with ₹100,000 budget each
2. Assign 1 captain per team (free)
3. Add 4 pre-selected players (1 per team, free)
4. Add minimum 32 auction players

### Auction Phase
- Random player picker
- Manual bid entry with validation
- Budget tracking and constraints
- Female player requirement (min 2 per team)
- Team size limits (8-10 players)
- Real-time updates for all viewers

### Validations
- Minimum budget reserve for remaining players
- Female player count enforcement
- Maximum team size (10 players)
- Minimum team size (8 players)
- Bid increment validation (₹1,000 minimum)

### Export & Management
- Export teams as CSV
- Auction history log
- Reset all data functionality (manager only)
- Confetti animation on player sold

## 🎯 Auction Rules

- Total Teams: 4
- Total Players: 40 (4 captains + 4 pre-selected + 32 auction)
- Budget per team: ₹100,000
- Base price: ₹5,000 (auction players only)
- Captains: Free (₹0)
- Pre-selected: Free (₹0)
- Min players per team: 8
- Max players per team: 10
- Min female players: 2

## 🔥 Firebase Setup

See [FIREBASE_SETUP.md](./FIREBASE_SETUP.md) for detailed instructions.

### Quick Firebase Setup:
1. Firebase project already created: `company-auction-system`
2. Firestore enabled with public read/write rules
3. Environment variables configured in `.env`
4. Run `npm run init-firestore` to initialize collections

## 💾 Data Persistence

All auction data is stored in Firebase Firestore:
- **teams** collection: Team information and budgets
- **players** collection: Player details and assignments
- **auction** collection: Current auction state
- **config** collection: Setup completion status

## 🎨 Tech Stack

- React 19
- Vite
- Firebase Firestore (real-time database)
- CSS3 (No external UI libraries)
- Netlify (deployment)

## 📱 Responsive Design

Works on desktop, tablet, and mobile devices.

## 🚀 Deployment (Netlify)

### Environment Variables in Netlify:
1. Go to Site settings → Environment variables
2. Add all variables from `.env`:
   - `VITE_FIREBASE_API_KEY`
   - `VITE_FIREBASE_AUTH_DOMAIN`
   - `VITE_FIREBASE_PROJECT_ID`
   - `VITE_FIREBASE_STORAGE_BUCKET`
   - `VITE_FIREBASE_MESSAGING_SENDER_ID`
   - `VITE_FIREBASE_APP_ID`
   - `VITE_MANAGER_PASSWORD`

### Deploy:
```bash
npm run build
```

Deploy the `dist/` folder to Netlify or connect your GitHub repository.

## 🔒 Security Note

Current Firestore rules allow public read/write for internal one-day event use. For production, implement proper authentication and security rules.

## 📚 Documentation

- [Firebase Setup Guide](./FIREBASE_SETUP.md) - Detailed Firestore initialization
- [Quick Start Guide](./QUICK_START.md) - 3-minute setup
- [Usage Guide](./USAGE_GUIDE.md) - Comprehensive usage instructions
- [Project Structure](./PROJECT_STRUCTURE.md) - Technical architecture

## 🆘 Troubleshooting

### Firestore Connection Issues
- Verify `.env` file exists with correct Firebase config
- Check Firestore security rules in Firebase Console
- Run `npm run init-firestore` to reinitialize

### Real-Time Not Working
- Check browser console for errors
- Verify internet connection
- Check Firestore usage limits in Firebase Console

### Password Not Working
- Verify `VITE_MANAGER_PASSWORD` in `.env`
- Restart dev server after changing `.env`
- Check for typos in password

## 🎉 Ready to Auction!

1. ✅ Firebase initialized
2. ✅ Run `npm run dev`
3. ✅ Login as manager
4. ✅ Complete setup wizard
5. ✅ Start auctioning!

