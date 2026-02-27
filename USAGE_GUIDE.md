# 📖 Auction System Usage Guide

## Getting Started

### 1. Launch the Application
```bash
npm install
npm run dev
```
Visit http://localhost:5173

### 2. Choose Your Mode

#### Option A: Manager Mode (Full Control)
1. Click "Enter as Auction Manager"
2. Enter password: `admin123`
3. You'll be taken to the Setup Wizard

#### Option B: Public View Mode (Watch Only)
1. Click "View Auction (Public Mode)"
2. No password needed
3. You can watch the auction live but cannot make changes

---

## Setup Phase (Manager Only)

### Quick Start Option
Click "⚡ Quick Start with Demo Data" to automatically populate:
- 4 teams with names and budgets
- 4 captains (1 per team)
- 4 pre-selected players
- 32 auction players

### Manual Setup

#### Step 1: Create Teams
- Enter team names one by one
- Each team gets ₹100,000 budget automatically
- You need exactly 4 teams

#### Step 2: Add Captains
- Add 1 captain per team
- Captains are locked (won't be auctioned)
- Select name, gender, and team
- Captains cost ₹0

#### Step 3: Add Pre-Selected Players
- Add 1 pre-selected player per team
- These players cost ₹5,000 each
- Budget is deducted automatically

#### Step 4: Add Auction Players
- Add minimum 32 players for auction
- Set name and gender for each
- Base price is ₹5,000 for all

#### Complete Setup
Click "Complete Setup & Start Auction" when ready

---

## Running the Auction (Manager Only)

### 1. Pick a Random Player
- Click "🎲 Pick Random Player" button
- System randomly selects an unsold player
- Bidding modal opens automatically

### 2. Place Bids
In the bidding modal:
1. Select which team is bidding
2. Enter bid amount (minimum ₹1,000 increment)
3. Click "Place Bid"

The system validates:
- Team has enough budget
- Team can still afford minimum remaining players
- Team hasn't exceeded max player limit (10)
- Bid is higher than current bid

### 3. Sell Player
- Once bidding is complete, click "🔨 SOLD to [Team Name]"
- Confetti animation plays
- Player is added to team
- Budget is deducted
- Modal closes automatically

### 4. Repeat
Continue picking random players and conducting auctions until all players are sold

---

## Dashboard Features

### Team Columns
Each team column shows:
- Team name
- Remaining budget (turns red when low)
- Player count (current/max)
- Female player count (turns yellow if below 2)
- Total spent
- List of all players with prices
- Empty slots remaining

### Header Controls (Manager)
- "🎲 Pick Random Player" - Start new auction
- "📊 History" - View all completed sales
- "📥 Export CSV" - Download team rosters
- "🔄 Reset Auction" - Clear everything and start over
- "Logout" - Return to landing page

### Auction History
- Shows all completed sales
- Player name → Team name → Price
- Useful for tracking auction progress

---

## Validation Rules

### Budget Constraints
- Each team starts with ₹100,000
- Must maintain reserve for minimum remaining players
- Example: If team has 7 players, needs ₹5,000 reserve for 1 more (minimum 8 total)

### Player Count Rules
- Minimum: 8 players per team
- Maximum: 10 players per team
- Teams must have at least 6 auction picks (excluding captain + pre-selected)

### Female Player Requirement
- Each team must have minimum 2 female players
- System warns if requirement not met
- Prevents team from finishing without meeting requirement

### Bidding Rules
- Minimum increment: ₹1,000
- Must be higher than current bid
- Team must have sufficient budget
- Team must not exceed max players (10)

---

## Tips & Best Practices

### For Managers
1. Use demo data for quick testing
2. Monitor team budgets to ensure fair distribution
3. Check female player counts regularly
4. Use auction history to track progress
5. Export CSV before resetting

### For Public Viewers
1. Refresh page to see latest updates
2. Watch team budgets to predict bidding strategies
3. Track which teams need female players
4. Monitor remaining unsold player count

---

## Troubleshooting

### "Insufficient budget" error
- Team doesn't have enough money for the bid
- Check if team needs to reserve budget for minimum players

### "Team already has maximum players" error
- Team has reached 10 player limit
- Cannot bid on more players

### Can't complete setup
- Ensure you have exactly 4 teams
- Ensure you have 4 captains (1 per team)
- Ensure you have 4 pre-selected players
- Ensure you have at least 32 auction players

### Data lost after refresh
- Data is saved to localStorage automatically
- If using incognito/private mode, data won't persist
- Use regular browser window for persistence

---

## Keyboard Shortcuts

- `Esc` - Close bidding modal (Manager only)
- `Enter` - Submit bid form (Manager only)

---

## Export Options

### CSV Export
Downloads a file with format:
```
Team,Player,Gender,Price
Thunder Strikers,Virat Sharma,Male,0
Thunder Strikers,Jasprit Singh,Male,5000
...
```

Use this for:
- Record keeping
- Sharing results
- Analysis in Excel/Google Sheets

---

## Resetting the Auction

To start fresh:
1. Click "🔄 Reset Auction"
2. Confirm the action
3. All data is cleared
4. Returns to setup wizard

⚠️ Warning: This cannot be undone! Export data first if needed.

---

## Technical Notes

- Data persists in browser localStorage
- Works offline after initial load
- No backend server required
- Responsive design works on mobile/tablet
- Supports multiple browser tabs (same data)

---

## Support

For issues or questions:
1. Check this guide first
2. Verify all validation rules are met
3. Try resetting and starting fresh
4. Check browser console for errors

---

Happy Auctioning! 🏆
