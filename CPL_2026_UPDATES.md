# CPL 2026 Updates - Ciphernutz Premier League

## Changes Made

### 1. Tournament Branding
- Updated tournament name to "Ciphernutz Premier League (CPL 2026)"
- Changed all references from "Company Auction System" to "CPL 2026"
- Updated page title in browser tab
- Updated landing page, dashboard, and setup wizard headers

### 2. Budget Update
- Initial team budget increased from ₹100,000 to ₹200,000
- Updated in all relevant files:
  - `src/firebase/firestoreService.js` (INITIAL_BUDGET constant)
  - `src/context/AuctionContext.jsx` (INITIAL_BUDGET constant)
  - `src/components/SetupWizard.jsx` (display fallback)

### 3. Unsold Player Functionality (Already Implemented)
The unsold player feature is fully functional:

#### How It Works:
1. During bidding, manager can click "Mark as UNSOLD" button
2. Player status remains "unsold" in database
3. Player is added to auction history with team: "UNSOLD"
4. Player stays in the unsold pool for second round
5. Dashboard shows:
   - "Unsold Players" count (current unsold)
   - "Previously Unsold" count (from history)

#### Implementation Details:
- `markPlayerUnsold()` function in AuctionContext
- Yellow warning button in BiddingModal
- Player can be picked again in subsequent rounds via "Pick Random Player"
- Unsold players are filtered using `status === 'unsold'`

### 4. Key Features Summary

#### Pricing Structure:
- Base Price: ₹10,000
- Dynamic Bid Increments:
  - < ₹30,000: ₹2,000 increment
  - ₹30,000-₹49,999: ₹5,000 increment
  - ₹50,000-₹74,999: ₹10,000 increment
  - ≥ ₹75,000: ₹15,000 increment

#### Team Rules:
- Initial Budget: ₹200,000
- Min Players: 8
- Max Players: 10
- Min Female Players: 2
- Captains: FREE (₹0)
- Pre-selected Players: FREE (₹0)

#### Auction Flow:
1. Setup: 4 teams, 4 captains, 4 pre-selected, 32+ auction players
2. Pick Random Player → Opens bidding modal (cannot be closed)
3. Manager places bids → Validates budget and rules
4. Manager can either:
   - SELL to highest bidder
   - Mark as UNSOLD (for second round)
5. Unsold players remain in pool for next pick

### 5. Real-Time Features
- All users see live updates via Firestore onSnapshot
- Bidding modal opens automatically for everyone
- Public viewers see read-only modal with LIVE indicator
- No polling - instant synchronization

### 6. Files Modified
- `index.html` - Page title
- `src/components/LandingPage.jsx` - Tournament name
- `src/components/AuctionDashboard.jsx` - Dashboard header
- `src/components/SetupWizard.jsx` - Setup wizard header
- `src/context/AuctionContext.jsx` - Budget constant, reset messages
- `src/firebase/firestoreService.js` - Budget constant, reset log

### 7. Testing Checklist
- [x] Budget displays as ₹200,000 for new teams
- [x] Tournament name shows "CPL 2026" everywhere
- [x] Unsold button marks player correctly
- [x] Unsold players appear in random picker
- [x] Unsold count displays on dashboard
- [x] Previously unsold count shows in history
- [x] Page title shows "CPL 2026 - Ciphernutz Premier League"

## Next Steps (Optional Enhancements)

1. **Dedicated Unsold Players View**
   - Add a panel to show all unsold players
   - Filter to view only previously unsold players
   - Quick pick from unsold list

2. **Round Management**
   - Track auction rounds (Round 1, Round 2, etc.)
   - Show which round player was sold in
   - Separate history by rounds

3. **Enhanced Statistics**
   - Most expensive player
   - Team spending comparison
   - Gender distribution across teams
   - Unsold player statistics

4. **Export Enhancements**
   - Include unsold players in CSV export
   - PDF export with tournament branding
   - Round-wise breakdown

## Database Structure

### Players Collection
```javascript
{
  name: string,
  gender: "male" | "female",
  basePrice: 10000,
  soldPrice: number | 0,
  teamId: string | null,
  status: "unsold" | "sold",
  isCaptain: boolean,
  createdAt: timestamp
}
```

### Teams Collection
```javascript
{
  name: string,
  logo: string,
  budget: 200000, // Updated from 100000
  playerCount: number,
  femaleCount: number,
  createdAt: timestamp
}
```

### Auction Collection (current document)
```javascript
{
  currentPlayerId: string | null,
  currentBid: number,
  leadingTeamId: string | null,
  status: "idle" | "bidding",
  updatedAt: timestamp
}
```

## Manager Password
- Password: `Dha@13548080`
- Stored in `.env` as `VITE_MANAGER_PASSWORD`
- Session valid for 24 hours

---

**Tournament Ready!** 🏆 CPL 2026 - Ciphernutz Premier League
