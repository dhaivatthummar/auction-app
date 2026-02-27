import { useState, useEffect } from 'react';
import { 
  subscribeToTeams, 
  subscribeToPlayers, 
  subscribeToAuction,
  subscribeToSetup 
} from '../firebase/firestoreService';

export const useRealtimeAuction = () => {
  const [teams, setTeams] = useState([]);
  const [players, setPlayers] = useState([]);
  const [auctionState, setAuctionState] = useState(null);
  const [setupComplete, setSetupComplete] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    let unsubscribeTeams;
    let unsubscribePlayers;
    let unsubscribeAuction;
    let unsubscribeSetup;

    const setupSubscriptions = async () => {
      try {
        // Subscribe to teams
        unsubscribeTeams = subscribeToTeams((newTeams) => {
          setTeams(newTeams);
        });

        // Subscribe to players
        unsubscribePlayers = subscribeToPlayers((newPlayers) => {
          setPlayers(newPlayers);
        });

        // Subscribe to auction state
        unsubscribeAuction = subscribeToAuction((newAuctionState) => {
          setAuctionState(newAuctionState);
        });

        // Subscribe to setup status
        unsubscribeSetup = subscribeToSetup((complete) => {
          setSetupComplete(complete);
        });

        setLoading(false);
      } catch (err) {
        console.error('Error setting up subscriptions:', err);
        setError(err.message);
        setLoading(false);
      }
    };

    setupSubscriptions();

    // Cleanup subscriptions on unmount
    return () => {
      if (unsubscribeTeams) unsubscribeTeams();
      if (unsubscribePlayers) unsubscribePlayers();
      if (unsubscribeAuction) unsubscribeAuction();
      if (unsubscribeSetup) unsubscribeSetup();
    };
  }, []);

  return { 
    teams, 
    players, 
    auctionState, 
    setupComplete,
    loading, 
    error 
  };
};
