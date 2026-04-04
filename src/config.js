// ============================================================
// GLOBAL AUCTION CONFIG
// Change these values to customize the auction behavior
// ============================================================

export const CONFIG = {
  // Auction / League name shown in the UI
  LEAGUE_NAME: 'Krishna Premier League',
  LEAGUE_SHORT: 'KPL 2026',

  // Auction event date/time — change this to your actual start time
  AUCTION_DATE: '2026-04-04T20:30:00',

  // Budget given to each team at the start
  INITIAL_BUDGET: 10000000,

  // Default base price for auction players
  BASE_PRICE: 100000,

  // Fixed bid increment (every bid raises by this amount)
  BID_INCREMENT: 100000,

  // Price auto-assigned to pre-selected players
  PRESELECTED_PRICE: 100000,

  // Team size rules
  MIN_PLAYERS: 12,
  MAX_PLAYERS: 15,

  // Fixed pre-assigned players per team (free, not auctioned)
  ICON_PLAYERS_PER_TEAM: 2,

  // Minimum female players required per team
  MIN_FEMALE: 0,
};
