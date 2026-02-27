# 📁 Project Structure

```
auction-app/
├── src/
│   ├── components/
│   │   ├── LandingPage.jsx          # Entry point with login options
│   │   ├── LandingPage.css
│   │   ├── AuctionDashboard.jsx     # Main auction interface
│   │   ├── AuctionDashboard.css
│   │   ├── SetupWizard.jsx          # 4-step setup process
│   │   ├── SetupWizard.css
│   │   ├── TeamColumn.jsx           # Individual team display
│   │   ├── TeamColumn.css
│   │   ├── BiddingModal.jsx         # Player auction modal
│   │   └── BiddingModal.css
│   ├── context/
│   │   └── AuctionContext.jsx       # Global state management
│   ├── utils/
│   │   └── demoData.js              # Sample data generator
│   ├── App.jsx                      # Root component
│   ├── App.css                      # Global styles
│   ├── main.jsx                     # React entry point
│   └── index.css                    # Base styles
├── public/
├── README.md                        # Quick start guide
├── USAGE_GUIDE.md                   # Detailed usage instructions
├── PROJECT_STRUCTURE.md             # This file
├── package.json
└── vite.config.js

```

## Component Hierarchy

```
App
├── LandingPage (if not logged in)
│   └── Password Modal
└── AuctionDashboard (if logged in)
    ├── SetupWizard (if setup not complete)
    │   ├── Step 1: Teams
    │   ├── Step 2: Captains
    │   ├── Step 3: Pre-Selected
    │   └── Step 4: Auction Players
    └── Main Dashboard (if setup complete)
        ├── Header (controls + stats)
        ├── History Panel (optional)
        ├── Teams Grid
        │   ├── TeamColumn (Team 1)
        │   ├── TeamColumn (Team 2)
        │   ├── TeamColumn (Team 3)
        │   └── TeamColumn (Team 4)
        └── BiddingModal (when player selected)
```

## State Management

### AuctionContext provides:
- `teams` - Array of team objects
- `players` - Array of player objects
- `currentPlayer` - Player being auctioned
- `currentBid` - Current highest bid
- `leadingTeam` - Team with highest bid
- `auctionHistory` - Log of all sales
- `setupComplete` - Boolean flag

### Actions:
- `createTeam(name, logo)`
- `addPlayer(name, gender, basePrice, teamId, isCaptain)`
- `pickRandomPlayer()`
- `placeBid(teamId, bidAmount)`
- `sellPlayer(teamId)`
- `resetAuction()`

## Data Models

### Team Object
```javascript
{
  id: number,
  name: string,
  logo: string,
  budget: number,
  players: [playerId],
  femaleCount: number
}
```

### Player Object
```javascript
{
  id: number,
  name: string,
  gender: 'Male' | 'Female',
  basePrice: number,
  soldPrice: number,
  teamId: number | null,
  status: 'unsold' | 'sold',
  isCaptain: boolean
}
```

### History Entry
```javascript
{
  player: string,
  team: string,
  price: number,
  timestamp: string (ISO)
}
```

## Key Features by Component

### LandingPage
- Manager login with password
- Public view access
- Password validation

### SetupWizard
- 4-step guided setup
- Demo data quick start
- Form validation
- Progress tracking

### AuctionDashboard
- Random player picker
- History viewer
- CSV export
- Reset functionality
- Logout

### TeamColumn
- Budget display with warnings
- Player count tracking
- Female player count
- Player list with prices
- Empty slot indicators

### BiddingModal
- Player details display
- Current bid tracking
- Bid form with validation
- Sell functionality
- Confetti animation
- Public view mode

## Styling Approach

- Dark theme (#1a1a2e, #16213e)
- Gradient accents (#667eea, #764ba2)
- Responsive grid layout
- CSS animations (fadeIn, slideUp, pulse)
- Custom scrollbar styling
- Mobile-first responsive design

## Data Persistence

- Uses browser localStorage
- Auto-saves on every state change
- Loads on app initialization
- Key: 'auctionState'
- Stores: teams, players, setupComplete, auctionHistory

## Validation Logic

### Budget Validation
```javascript
remainingBudget - bidAmount >= (minRemainingPlayers × basePrice)
```

### Player Count Validation
```javascript
currentPlayers < maxPlayers (10)
currentPlayers + unsoldPlayers >= minPlayers (8)
```

### Female Player Validation
```javascript
femaleCount >= minFemale (2)
```

### Bid Validation
```javascript
newBid >= currentBid + minIncrement (1000)
newBid <= teamBudget
```

## Constants

```javascript
INITIAL_BUDGET = 100000
BASE_PRICE = 5000
MIN_PLAYERS = 8
MAX_PLAYERS = 10
MIN_FEMALE = 2
MIN_INCREMENT = 1000
```

## Future Enhancement Ideas

- WebSocket for real-time multi-user sync
- Timer-based auto-bidding
- Sound effects
- Team color customization
- Player photos/avatars
- Undo last action
- PDF export with formatting
- Admin panel for password change
- Auction statistics dashboard
- Mobile app version
