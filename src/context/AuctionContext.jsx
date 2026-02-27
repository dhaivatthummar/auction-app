import { createContext, useContext, useState } from 'react';
import { useRealtimeAuction } from '../hooks/useRealtimeAuction';
import {
  createTeam as firestoreCreateTeam,
  createPlayer as firestoreCreatePlayer,
  getUnsoldPlayers,
  updateAuctionState,
  updatePlayer,
  sellPlayerBatch,
  resetAllData as firestoreResetAllData,
  setSetupComplete as firestoreSetSetupComplete
} from '../firebase/firestoreService';

const AuctionContext = createContext();

export const useAuction = () => {
  const context = useContext(AuctionContext);
  if (!context) throw new Error('useAuction must be used within AuctionProvider');
  return context;
};

const INITIAL_BUDGET = 300000;
const BASE_PRICE = 10000;
const PRESELECTED_PRICE = 100000;
const MIN_PLAYERS = 8;
const MAX_PLAYERS = 10;
const MIN_FEMALE = 2;

// Dynamic bid increment calculation
const getBidIncrement = (currentBid) => {
  if (currentBid < 30000) {
    return 2000; // ₹2,000 increment for bids below ₹30,000
  } else if (currentBid < 50000) {
    return 5000; // ₹5,000 increment for bids ₹30,000 - ₹50,000
  } else if (currentBid < 75000) {
    return 10000; // ₹10,000 increment for bids ₹50,000 - ₹75,000
  } else {
    return 15000; // ₹15,000 increment for bids above ₹75,000
  }
};

export const AuctionProvider = ({ children }) => {
  const { teams, players, auctionState, setupComplete, loading, error } = useRealtimeAuction();
  const [auctionHistory, setAuctionHistory] = useState([]);
  const [toastMessage, setToastMessage] = useState(null);

  // Get current player from auctionState
  const currentPlayer = auctionState?.currentPlayerId 
    ? players.find(p => p.id === auctionState.currentPlayerId)
    : null;
  
  const currentBid = auctionState?.currentBid || 0;
  const leadingTeam = auctionState?.leadingTeamId || null;

  const showToast = (message, type) => {
    setToastMessage({ message, type, id: Date.now() });
  };

  const createTeam = async (name, logo = '') => {
    try {
      const teamId = await firestoreCreateTeam(name, logo);
      return { id: teamId, name, logo };
    } catch (error) {
      console.error('Error creating team:', error);
      throw error;
    }
  };

  const addPlayer = async (name, gender, basePrice = BASE_PRICE, teamId = null, isCaptain = false, isPreSelected = false) => {
    try {
      const soldPrice = isCaptain ? 0 : (isPreSelected ? PRESELECTED_PRICE : 0);
      const playerData = {
        name,
        gender: gender.toLowerCase(), // Ensure lowercase for Firestore
        basePrice,
        soldPrice,
        teamId,
        status: teamId ? 'sold' : 'unsold',
        isCaptain,
        isPreSelected
      };
      
      const playerId = await firestoreCreatePlayer(playerData);
      return { id: playerId, ...playerData };
    } catch (error) {
      console.error('Error adding player:', error);
      throw error;
    }
  };

  const pickRandomPlayer = async () => {
    try {
      const unsoldPlayers = await getUnsoldPlayers();
      if (unsoldPlayers.length === 0) return null;
      
      const randomPlayer = unsoldPlayers[Math.floor(Math.random() * unsoldPlayers.length)];
      
      // Update auction state in Firestore
      await updateAuctionState({
        currentPlayerId: randomPlayer.id,
        currentBid: randomPlayer.basePrice,
        leadingTeamId: null,
        status: 'bidding'
      });
      
      return randomPlayer;
    } catch (error) {
      console.error('Error picking random player:', error);
      throw error;
    }
  };

  const validateBid = (teamId, bidAmount) => {
    const team = teams.find(t => t.id === teamId);
    if (!team) {
      console.error('Team not found. TeamId:', teamId, 'Available teams:', teams.map(t => ({ id: t.id, name: t.name })));
      return { valid: false, error: 'Team not found' };
    }

    const minIncrement = getBidIncrement(currentBid);
    if (bidAmount < currentBid + minIncrement) {
      return { valid: false, error: `Bid must be at least ₹${minIncrement.toLocaleString()} higher (minimum: ₹${(currentBid + minIncrement).toLocaleString()})` };
    }

    if (bidAmount > team.budget) {
      return { valid: false, error: 'Insufficient budget' };
    }

    const currentPlayerCount = team.playerCount;
    const minRemainingPlayers = Math.max(0, MIN_PLAYERS - currentPlayerCount - 1);
    const requiredReserve = minRemainingPlayers * BASE_PRICE;

    if (team.budget - bidAmount < requiredReserve) {
      return { 
        valid: false, 
        error: `Insufficient budget. Need ₹${requiredReserve.toLocaleString()} reserve for minimum ${minRemainingPlayers} more players` 
      };
    }

    if (currentPlayerCount >= MAX_PLAYERS) {
      return { valid: false, error: 'Team already has maximum players' };
    }

    // Female player rule
    if (currentPlayer && currentPlayer.gender === 'male') {
      const remainingSlots = MAX_PLAYERS - currentPlayerCount - 1;
      if (team.femaleCount < MIN_FEMALE && remainingSlots < (MIN_FEMALE - team.femaleCount)) {
        return {
          valid: false,
          error: `Team needs ${MIN_FEMALE - team.femaleCount} more female players. Cannot bid on male player.`
        };
      }
    }

    return { valid: true };
  };

  const placeBid = async (teamId, bidAmount) => {
    try {
      const validation = validateBid(teamId, bidAmount);
      if (!validation.valid) {
        return { success: false, error: validation.error };
      }

      await updateAuctionState({
        currentBid: bidAmount,
        leadingTeamId: teamId
      });

      return { success: true };
    } catch (error) {
      console.error('Error placing bid:', error);
      return { success: false, error: error.message };
    }
  };

  const markPlayerUnsold = async () => {
    if (!currentPlayer) {
      return { success: false, error: 'No player selected' };
    }

    try {
      // Update player status to 'unsold' (keep it unsold for second round)
      await updatePlayer(currentPlayer.id, {
        status: 'unsold',
        teamId: null,
        soldPrice: 0
      });

      // Reset auction state
      await updateAuctionState({
        currentPlayerId: null,
        currentBid: 0,
        leadingTeamId: null,
        status: 'idle'
      });

      // Add to history
      setAuctionHistory(prev => [...prev, {
        player: currentPlayer.name,
        team: 'UNSOLD',
        price: 0,
        timestamp: new Date().toISOString()
      }]);

      // Show toast notification
      showToast(`${currentPlayer.name} went UNSOLD`, 'unsold');

      return { success: true };
    } catch (error) {
      console.error('Error marking player unsold:', error);
      return { success: false, error: error.message };
    }
  };

  const sellPlayer = async (teamId) => {
    if (!currentPlayer || !teamId) {
      return { success: false, error: 'Invalid sale' };
    }

    try {
      const team = teams.find(t => t.id === teamId);
      if (!team) {
        return { success: false, error: 'Team not found' };
      }

      // Use batch write for atomicity
      await sellPlayerBatch(currentPlayer.id, teamId, currentBid, currentPlayer.gender);

      // Add to history
      setAuctionHistory(prev => [...prev, {
        player: currentPlayer.name,
        team: team.name,
        price: currentBid,
        timestamp: new Date().toISOString()
      }]);

      // Show toast notification
      showToast(`${currentPlayer.name} SOLD to ${team.name} for ₹${currentBid.toLocaleString()}`, 'sold');

      return { success: true };
    } catch (error) {
      console.error('Error selling player:', error);
      return { success: false, error: error.message };
    }
  };

  const resetAuction = async () => {
    const confirmed = window.confirm(
      '⚠️ Are you sure you want to DELETE ALL auction data?\n\nThis will permanently remove:\n- All teams\n- All players\n- All auction history\n\nThis action CANNOT be undone!'
    );
    
    if (!confirmed) return;
    
    const doubleConfirm = window.confirm(
      '🚨 FINAL WARNING 🚨\n\nYou are about to permanently delete ALL CPL 2026 data.\n\nClick OK to proceed with deletion.\nClick Cancel to keep your data.'
    );
    
    if (!doubleConfirm) return;

    try {
      await firestoreResetAllData();
      setAuctionHistory([]);
      alert('✅ All CPL 2026 data has been reset successfully.');
    } catch (error) {
      console.error('Error resetting auction:', error);
      alert('❌ Error resetting data: ' + error.message);
    }
  };

  const setSetupComplete = async (complete) => {
    try {
      await firestoreSetSetupComplete(complete);
    } catch (error) {
      console.error('Error setting setup complete:', error);
      throw error;
    }
  };

  const value = {
    teams,
    players,
    currentPlayer,
    currentBid,
    leadingTeam,
    auctionHistory,
    setupComplete,
    loading,
    error,
    toastMessage,
    setToastMessage,
    setSetupComplete,
    createTeam,
    addPlayer,
    pickRandomPlayer,
    placeBid,
    sellPlayer,
    markPlayerUnsold,
    resetAuction,
    getBidIncrement,
    constants: { INITIAL_BUDGET, BASE_PRICE, PRESELECTED_PRICE, MIN_PLAYERS, MAX_PLAYERS, MIN_FEMALE }
  };

  return <AuctionContext.Provider value={value}>{children}</AuctionContext.Provider>;
};
