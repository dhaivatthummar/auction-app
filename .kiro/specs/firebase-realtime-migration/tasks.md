# Firebase Realtime Migration - Implementation Tasks

## Phase 1: Firebase Project Setup (Manual - You Do This First)

- [ ] 1.1 Create Firebase Project
  - Go to https://console.firebase.google.com/
  - Click "Add project"
  - Name: `company-auction-system`
  - Disable Google Analytics
  - Click "Create project"

- [ ] 1.2 Enable Firestore Database
  - Click "Firestore Database" in sidebar
  - Click "Create database"
  - Select "Start in production mode"
  - Choose location closest to users
  - Click "Enable"

- [ ] 1.3 Configure Security Rules
  - In Firestore, click "Rules" tab
  - Copy rules from design.md section 1.3
  - Click "Publish"

- [ ] 1.4 Get Firebase Configuration
  - Click gear icon → "Project settings"
  - Scroll to "Your apps"
  - Click web icon (`</>`)
  - Register app: `auction-web-app`
  - Copy firebaseConfig object
  - Keep it ready for next phase

## Phase 2: Environment Setup (You Provide Config, I'll Create Files)

- [ ] 2.1 Create `.env` file
  - Add all Firebase config values
  - Add strong manager password (12+ chars)
  - Example: `AuctionM@ster2024!`

- [ ] 2.2 Create `.env.example` template
  - Same structure as `.env` but with placeholder values
  - For documentation purposes

- [ ] 2.3 Update `.gitignore`
  - Ensure `.env` is ignored
  - Prevent committing secrets

- [ ] 2.4 Create `netlify.toml`
  - Build configuration
  - Redirect rules for SPA

## Phase 3: Firebase Integration Layer

- [ ] 3.1 Create `src/firebase/firebaseConfig.js`
  - Initialize Firebase app
  - Initialize Firestore
  - Export `db` instance

- [ ] 3.2 Create `src/firebase/firestoreService.js`
  - Implement team CRUD operations
  - Implement player CRUD operations
  - Implement auction state operations
  - Implement batch operations (sell, reset)
  - Implement real-time subscriptions

- [ ] 3.3 Create initialization script `scripts/initFirestore.js`
  - Create `auction/current` document
  - Create `config/setup` document
  - Add validation and error handling
  - Add console logging

- [ ] 3.4 Update `package.json`
  - Add script: `"init-firestore": "node scripts/initFirestore.js"`
  - Add script: `"firebase:init": "npm run init-firestore"`

## Phase 4: Custom Hooks

- [ ] 4.1 Create `src/hooks/useRealtimeAuction.js`
  - Subscribe to teams collection
  - Subscribe to players collection
  - Subscribe to auction/current document
  - Handle loading states
  - Handle errors
  - Return cleanup functions

- [ ] 4.2 Create `src/hooks/useFirestoreQuery.js` (optional)
  - Generic Firestore query hook
  - Reusable for different collections

## Phase 5: Update Authentication

- [ ] 5.1 Update `src/App.jsx`
  - Change password validation to use `import.meta.env.VITE_MANAGER_PASSWORD`
  - Remove hardcoded "admin123"
  - Add session persistence with timestamp
  - Add session validation (24-hour expiry)

- [ ] 5.2 Update `src/components/LandingPage.jsx`
  - Update password hint to show "Contact admin for password"
  - Remove default password display

## Phase 6: Migrate AuctionContext to Firestore

- [ ] 6.1 Update `src/context/AuctionContext.jsx`
  - Remove all localStorage code
  - Import Firestore service functions
  - Replace state initialization with Firestore subscriptions
  - Update `createTeam` to use Firestore
  - Update `addPlayer` to use Firestore
  - Update `pickRandomPlayer` to use Firestore
  - Update `placeBid` to use Firestore
  - Update `sellPlayer` to use batch write
  - Update `resetAuction` to use batch delete
  - Add loading and error states
  - Add cleanup for subscriptions

## Phase 7: Update Setup Wizard

- [ ] 7.1 Update `src/components/SetupWizard.jsx`
  - Make `handleCreateTeam` async with Firestore
  - Make `handleAddCaptain` async with Firestore
  - Make `handleAddPreSelected` async with Firestore
  - Make `handleAddAuctionPlayer` async with Firestore
  - Update `loadDemoData` to use Firestore
  - Update `handleComplete` to update Firestore config
  - Add loading states during operations
  - Add error handling

## Phase 8: Update Bidding Modal

- [ ] 8.1 Update `src/components/BiddingModal.jsx`
  - Make `handlePlaceBid` async with Firestore
  - Make `handleSell` async with batch write
  - Add loading state during operations
  - Add error handling
  - Keep confetti animation

## Phase 9: Update Auction Dashboard

- [ ] 9.1 Update `src/components/AuctionDashboard.jsx`
  - Make `handlePickPlayer` async with Firestore
  - Add `handleResetAllData` function
  - Add double confirmation for reset
  - Add "Reset All Data" button (manager only)
  - Update export CSV to use Firestore data
  - Add loading states
  - Add error handling

- [ ] 9.2 Update `src/components/TeamColumn.jsx`
  - Update to use Firestore data structure
  - Handle real-time updates
  - No major changes needed (just props)

## Phase 10: Add Connection Status

- [ ] 10.1 Create `src/components/ConnectionStatus.jsx`
  - Monitor online/offline status
  - Show banner when offline
  - Show reconnecting state

- [ ] 10.2 Add to `src/App.jsx`
  - Include ConnectionStatus component
  - Position at top of screen

## Phase 11: Testing

- [ ] 11.1 Test Firebase initialization
  - Run `npm run init-firestore`
  - Verify documents created in Firestore console
  - Check for errors

- [ ] 11.2 Test setup wizard
  - Create 4 teams
  - Verify teams appear in Firestore
  - Add captains and pre-selected players
  - Add auction players
  - Complete setup

- [ ] 11.3 Test real-time sync
  - Open app in two browser tabs
  - Login as manager in tab 1
  - Open public view in tab 2
  - Pick random player in tab 1
  - Verify modal appears in tab 2
  - Place bid in tab 1
  - Verify bid updates in tab 2

- [ ] 11.4 Test bidding validation
  - Test insufficient budget error
  - Test female player rule
  - Test max players limit
  - Test bid increment validation

- [ ] 11.5 Test sell player
  - Pick player and place bid
  - Click "Sell"
  - Verify atomic update in Firestore
  - Verify confetti animation
  - Verify all clients updated

- [ ] 11.6 Test reset all data
  - Click "Reset All Data" button
  - Confirm twice
  - Verify all data deleted from Firestore
  - Verify all clients see reset

## Phase 12: Documentation

- [ ] 12.1 Create `FIREBASE_SETUP.md`
  - Step-by-step Firebase project creation
  - Screenshots if possible
  - Environment variable setup
  - Initialization script usage

- [ ] 12.2 Update `README.md`
  - Add Firebase setup section
  - Add initialization instructions
  - Update deployment section for Netlify
  - Add troubleshooting section

- [ ] 12.3 Create `.env.example`
  - Template for environment variables
  - Include comments explaining each variable

## Phase 13: Deployment Preparation

- [ ] 13.1 Create `netlify.toml`
  - Build command
  - Publish directory
  - Redirect rules
  - Environment variables reference

- [ ] 13.2 Test production build
  - Run `npm run build`
  - Test built files locally with `npm run preview`
  - Verify environment variables work

- [ ] 13.3 Prepare Netlify deployment guide
  - Document environment variable setup in Netlify
  - Document deployment process
  - Add to README

## Phase 14: Final Testing & Polish

- [ ] 14.1 Cross-browser testing
  - Test in Chrome
  - Test in Firefox
  - Test in Safari
  - Test in Edge

- [ ] 14.2 Mobile responsive testing
  - Test on mobile devices
  - Verify bidding modal works
  - Verify team columns responsive

- [ ] 14.3 Performance testing
  - Test with 50+ concurrent viewers (if possible)
  - Monitor Firestore usage
  - Check for memory leaks

- [ ] 14.4 Error scenario testing
  - Test with internet disconnected
  - Test with Firestore rules disabled
  - Test with invalid environment variables

## Phase 15: Deployment

- [ ] 15.1 Deploy to Netlify
  - Connect GitHub repository
  - Configure build settings
  - Add environment variables
  - Deploy

- [ ] 15.2 Post-deployment verification
  - Test live site
  - Test real-time sync on live site
  - Verify all features work
  - Test from multiple devices

- [ ] 15.3 Monitor Firestore usage
  - Check Firestore console for usage
  - Verify no errors in logs
  - Monitor quota limits

## Notes

### Prerequisites Before Starting
1. Firebase project created (Phase 1)
2. Firebase config obtained (Phase 1.4)
3. Strong password chosen for manager access

### Order of Execution
- Phase 1: Manual (you do this first)
- Phase 2: Provide Firebase config, I'll create files
- Phase 3-14: I'll implement
- Phase 15: Deploy together

### Testing Checkpoints
- After Phase 6: Test basic Firestore integration
- After Phase 9: Test complete auction flow
- After Phase 11: Full system testing
- After Phase 15: Production testing

### Rollback Plan
- Keep current localStorage version in separate branch
- Can quickly revert if issues arise
- Export Firestore data before major changes

### Estimated Time
- Phase 1 (Manual): 30 minutes
- Phase 2-10 (Implementation): 6 hours
- Phase 11 (Testing): 2 hours
- Phase 12-13 (Documentation): 1 hour
- Phase 14-15 (Deployment): 1 hour
- **Total: ~10 hours**
