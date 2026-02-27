# CPL 2026 - Testing & Reset Guide

## Testing Before Live Auction

### Step 1: Initial Test Setup (5-10 minutes)

1. **Start the app**
   ```bash
   npm run dev
   ```

2. **Login as Manager**
   - Click "Enter as Auction Manager"
   - Password: `Dha@13548080`

3. **Quick Setup with Demo Data**
   - Click "⚡ Quick Start with Demo Data"
   - This automatically creates:
     - 4 teams with ₹200,000 budget each
     - 4 captains (1 per team)
     - 4 pre-selected players (1 per team)
     - 32 auction players
   - Click "Complete Setup & Start Auction"

### Step 2: Test Core Features (10-15 minutes)

#### Test 1: Random Player Pick
- Click "🎲 Pick Random Player"
- Verify modal opens automatically
- Check that modal shows:
  - Player name and gender
  - Base price (₹10,000)
  - Current bid
  - LIVE indicator (pulsing red dot)

#### Test 2: Bidding System
- Select a team from dropdown
- Enter bid amount (must be at least minimum increment)
- Click "Place Bid"
- Verify:
  - Current bid updates
  - Leading team shows correctly
  - Bid increments work:
    - < ₹30,000: ₹2,000 increment
    - ₹30,000-₹49,999: ₹5,000 increment
    - ₹50,000-₹74,999: ₹10,000 increment
    - ≥ ₹75,000: ₹15,000 increment

#### Test 3: Sell Player
- After placing bids, click "🔨 SOLD to [Team Name]"
- Verify:
  - Confetti animation appears
  - Modal closes
  - Team budget decreases
  - Player appears in team column
  - Player count increases

#### Test 4: Unsold Player
- Pick another random player
- DON'T place any bids (or place some bids)
- Click "❌ Mark as UNSOLD"
- Verify:
  - Modal closes
  - "Unsold Players" count stays same (player still unsold)
  - "Previously Unsold" count increases
  - Player can be picked again

#### Test 5: Budget Validation
- Pick a player
- Try to bid more than team's remaining budget
- Verify error message appears

#### Test 6: Female Player Rule
- Check team's female count
- If team has < 2 females and only 1 slot left
- Try to bid on a male player
- Verify error about female requirement

#### Test 7: Public View
- Open app in incognito/private window
- Click "View Auction (Public Mode)"
- Pick a player in manager window
- Verify:
  - Modal opens automatically in public view
  - Shows "Watching live auction" message
  - No bid buttons visible
  - Updates in real-time when manager places bids

#### Test 8: Export CSV
- Click "📥 Export CSV"
- Verify CSV downloads with all team/player data

#### Test 9: Auction History
- Click "📊 History"
- Verify all sold and unsold players appear
- Check prices and team assignments

### Step 3: Reset for Live Auction

#### Method 1: Dashboard Reset (Recommended)

1. **Click "🗑️ Reset All Data"** (red button in header)

2. **First Confirmation Dialog**
   ```
   ⚠️ Are you sure you want to DELETE ALL auction data?
   
   This will permanently remove:
   - All teams
   - All players
   - All auction history
   
   This action CANNOT be undone!
   ```
   Click **OK**

3. **Second Confirmation Dialog**
   ```
   🚨 FINAL WARNING 🚨
   
   You are about to permanently delete ALL CPL 2026 data.
   
   Click OK to proceed with deletion.
   Click Cancel to keep your data.
   ```
   Click **OK**

4. **Success Message**
   ```
   ✅ All CPL 2026 data has been reset successfully.
   ```

5. **Verify Reset**
   - You should be back at the Setup Wizard
   - All teams gone
   - All players gone
   - Budget reset to ₹200,000 for new teams

#### Method 2: Firebase Console Reset (Backup Method)

If dashboard reset fails, use Firebase Console:

1. Go to: https://console.firebase.google.com/
2. Select project: `company-auction-system`
3. Navigate to: Firestore Database
4. Delete all documents in these collections:
   - `teams` → Delete all team documents
   - `players` → Delete all player documents
5. Edit `auction/current` document:
   ```json
   {
     "currentPlayerId": null,
     "currentBid": 0,
     "leadingTeamId": null,
     "status": "idle",
     "updatedAt": [current timestamp]
   }
   ```
6. Edit `config/setup` document:
   ```json
   {
     "setupComplete": false
   }
   ```

### Step 4: Live Auction Setup

After reset, set up for real:

1. **Login as Manager**

2. **Create 4 Real Teams**
   - Enter actual team names
   - Each gets ₹200,000 budget

3. **Add 4 Captains**
   - One per team
   - FREE (₹0)

4. **Add 4 Pre-Selected Players**
   - One per team
   - FREE (₹0)

5. **Add Auction Players**
   - Minimum 32 players
   - Each has ₹10,000 base price
   - Mark gender correctly (for female rule)

6. **Complete Setup**
   - Click "Complete Setup & Start Auction"
   - You're ready for live auction!

## Troubleshooting

### Issue: Reset button doesn't work
**Solution**: Use Firebase Console method above

### Issue: Can't login after reset
**Solution**: 
- Clear browser cache
- Try incognito mode
- Password is still: `Dha@13548080`

### Issue: Old data still showing
**Solution**:
- Refresh the page (Ctrl+R or Cmd+R)
- Clear localStorage: Open DevTools → Application → Local Storage → Clear

### Issue: Setup wizard not appearing after reset
**Solution**:
- Check Firebase Console
- Verify `config/setup` has `setupComplete: false`
- Refresh the page

## Pre-Live Checklist

Before starting the live auction:

- [ ] Tested all features successfully
- [ ] Reset all test data
- [ ] Created real teams with correct names
- [ ] Added all captains (4 total)
- [ ] Added all pre-selected players (4 total)
- [ ] Added all auction players (32+ total)
- [ ] Verified female players marked correctly
- [ ] Completed setup wizard
- [ ] Tested public view link works
- [ ] Manager password ready: `Dha@13548080`
- [ ] Shared public view link with audience
- [ ] Backup plan if internet fails

## Live Auction Day Tips

1. **Share Public View Link**
   - Give everyone the app URL
   - They click "View Auction (Public Mode)"
   - No password needed

2. **Keep Manager Login Private**
   - Only auction manager should have password
   - Don't share password publicly

3. **Monitor Budget**
   - Watch team budgets carefully
   - System validates automatically
   - Can't overbid

4. **Use Unsold Feature**
   - If no bids, mark as UNSOLD
   - Pick again in second round
   - Can run multiple rounds

5. **Export Data**
   - Export CSV periodically as backup
   - Final export at end of auction

6. **Have Backup**
   - Keep Firebase Console open
   - Can manually fix issues if needed
   - Have internet backup ready

## Quick Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview

# Initialize Firestore (only once)
npm run init-firestore
```

## Support Contacts

- Firebase Project: `company-auction-system`
- Manager Password: `Dha@13548080`
- Firebase Console: https://console.firebase.google.com/

---

**Good luck with CPL 2026!** 🏆🎉
