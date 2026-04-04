import { createContext, useContext, useState } from 'react';
import { useRealtimeAuction } from '../hooks/useRealtimeAuction';
import {
  createTeam as firestoreCreateTeam,
  createPlayer as firestoreCreatePlayer,
  getUnsoldPlayers,
  updateAuctionState,
  updatePlayer,
  sellPlayerBatch,
  resetAuctionBids as firestoreResetAuctionBids,
  setSetupComplete as firestoreSetSetupComplete
} from '../firebase/firestoreService';
import { db } from '../firebase/firebaseConfig';
import { getDoc, updateDoc, doc } from 'firebase/firestore';import { CONFIG } from '../config';

const AuctionContext = createContext();

export const useAuction = () => {
  const context = useContext(AuctionContext);
  if (!context) throw new Error('useAuction must be used within AuctionProvider');
  return context;
};

const { INITIAL_BUDGET, BASE_PRICE, PRESELECTED_PRICE, MIN_PLAYERS, MAX_PLAYERS, BID_INCREMENT } = CONFIG;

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

  const addPlayer = async (name, gender, basePrice = BASE_PRICE, teamId = null, isCaptain = false, isPreSelected = false, posterUrl = '') => {
    try {
      const soldPrice = isCaptain || isPreSelected ? 0 : 0; // captains & icons are free
      const playerData = {
        name,
        gender: gender.toLowerCase(),
        basePrice,
        soldPrice,
        teamId,
        status: teamId ? 'sold' : 'unsold',
        isCaptain,
        isPreSelected,
        posterUrl
      };
      
      const playerId = await firestoreCreatePlayer(playerData);
      return { id: playerId, ...playerData };
    } catch (error) {
      console.error('Error adding player:', error);
      throw error;
    }
  };

  const assignPlayerRole = async (playerId, teamId, role) => {
    try {
      await updatePlayer(playerId, {
        teamId,
        status: 'sold',
        soldPrice: 0,
        isCaptain: role === 'captain',
        isPreSelected: role === 'icon',
      });

      const teamRef = doc(db, 'teams', teamId);
      const teamSnap = await getDoc(teamRef);
      const teamData = teamSnap.data();
      await updateDoc(teamRef, {
        playerCount: teamData.playerCount + 1,
      });
    } catch (error) {
      console.error('Error assigning player role:', error);
      throw error;
    }
  };

  const pickRandomPlayer = async () => {
    try {
      const unsoldPlayers = await getUnsoldPlayers();
      if (unsoldPlayers.length === 0) return null;
      
      const randomPlayer = unsoldPlayers[Math.floor(Math.random() * unsoldPlayers.length)];
      
      // Update auction state in Firestore
      // currentBid starts at 0 — first bid must be at least basePrice
      await updateAuctionState({
        currentPlayerId: randomPlayer.id,
        currentBid: 0,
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

    // First bid must be at least base price; subsequent bids must increment
    if (currentBid === 0) {
      if (bidAmount < currentPlayer.basePrice) {
        return { valid: false, error: `First bid must be at least base price ₹${currentPlayer.basePrice.toLocaleString()}` };
      }
    } else if (bidAmount < currentBid + BID_INCREMENT) {
      return { valid: false, error: `Bid must be at least ₹${BID_INCREMENT.toLocaleString()} higher (minimum: ₹${(currentBid + BID_INCREMENT).toLocaleString()})` };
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
      // Update player status to 'unsold' and mark as auctioned once
      await updatePlayer(currentPlayer.id, {
        status: 'unsold',
        teamId: null,
        soldPrice: 0,
        auctionedOnce: true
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
      await sellPlayerBatch(currentPlayer.id, teamId, currentBid);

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
      '⚠️ Reset all bids and auction progress?\n\nThis will:\n- Restore all team budgets\n- Return all auctioned players to the pool\n- Clear current auction state\n\nTeams and players will NOT be deleted.'
    );
    if (!confirmed) return;

    try {
      await firestoreResetAuctionBids();
      setAuctionHistory([]);
      alert('✅ Auction reset. All bids cleared, players returned to pool.');
    } catch (error) {
      console.error('Error resetting auction:', error);
      alert('❌ Error resetting: ' + error.message);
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
    assignPlayerRole,
    pickRandomPlayer,
    placeBid,
    sellPlayer,
    markPlayerUnsold,
    resetAuction,
    BID_INCREMENT,
    constants: { INITIAL_BUDGET, BASE_PRICE, PRESELECTED_PRICE, MIN_PLAYERS, MAX_PLAYERS }
  };

  return <AuctionContext.Provider value={value}>{children}</AuctionContext.Provider>;
};
