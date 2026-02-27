import { 
  collection, 
  doc, 
  addDoc, 
  getDoc,
  getDocs, 
  updateDoc, 
  deleteDoc,
  query,
  where,
  onSnapshot,
  writeBatch,
  serverTimestamp 
} from 'firebase/firestore';
import { db } from './firebaseConfig';

// Constants
const INITIAL_BUDGET = 300000;
const BASE_PRICE = 10000;
const PRESELECTED_PRICE = 100000;

// ============================================
// TEAMS
// ============================================

export const createTeam = async (name, logo = '') => {
  try {
    const docRef = await addDoc(collection(db, 'teams'), {
      name,
      logo,
      budget: INITIAL_BUDGET,
      playerCount: 0,
      femaleCount: 0,
      createdAt: serverTimestamp()
    });
    return docRef.id;
  } catch (error) {
    console.error('Error creating team:', error);
    throw error;
  }
};

export const getTeams = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'teams'));
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting teams:', error);
    throw error;
  }
};

export const updateTeam = async (teamId, updates) => {
  try {
    const teamRef = doc(db, 'teams', teamId);
    await updateDoc(teamRef, updates);
  } catch (error) {
    console.error('Error updating team:', error);
    throw error;
  }
};

export const subscribeToTeams = (callback) => {
  const unsubscribe = onSnapshot(
    collection(db, 'teams'),
    (snapshot) => {
      const teams = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(teams);
    },
    (error) => {
      console.error('Error in teams subscription:', error);
    }
  );
  return unsubscribe;
};

// ============================================
// PLAYERS
// ============================================

export const createPlayer = async (playerData) => {
  try {
    const docRef = await addDoc(collection(db, 'players'), {
      ...playerData,
      createdAt: serverTimestamp()
    });
    
    // If player is assigned to a team, update team counts
    if (playerData.teamId) {
      const teamRef = doc(db, 'teams', playerData.teamId);
      const teamSnap = await getDoc(teamRef);
      const teamData = teamSnap.data();
      
      await updateDoc(teamRef, {
        playerCount: teamData.playerCount + 1,
        femaleCount: teamData.femaleCount + (playerData.gender === 'female' ? 1 : 0),
        budget: teamData.budget - (playerData.soldPrice || 0)
      });
    }
    
    return docRef.id;
  } catch (error) {
    console.error('Error creating player:', error);
    throw error;
  }
};

export const getPlayers = async () => {
  try {
    const querySnapshot = await getDocs(collection(db, 'players'));
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting players:', error);
    throw error;
  }
};

export const getUnsoldPlayers = async () => {
  try {
    const q = query(collection(db, 'players'), where('status', '==', 'unsold'));
    const querySnapshot = await getDocs(q);
    return querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    }));
  } catch (error) {
    console.error('Error getting unsold players:', error);
    throw error;
  }
};

export const updatePlayer = async (playerId, updates) => {
  try {
    const playerRef = doc(db, 'players', playerId);
    await updateDoc(playerRef, updates);
  } catch (error) {
    console.error('Error updating player:', error);
    throw error;
  }
};

export const subscribeToPlayers = (callback) => {
  const unsubscribe = onSnapshot(
    collection(db, 'players'),
    (snapshot) => {
      const players = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      callback(players);
    },
    (error) => {
      console.error('Error in players subscription:', error);
    }
  );
  return unsubscribe;
};

// ============================================
// AUCTION STATE
// ============================================

export const getAuctionState = async () => {
  try {
    const docRef = doc(db, 'auction', 'current');
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() };
    }
    return null;
  } catch (error) {
    console.error('Error getting auction state:', error);
    throw error;
  }
};

export const updateAuctionState = async (updates) => {
  try {
    const auctionRef = doc(db, 'auction', 'current');
    await updateDoc(auctionRef, {
      ...updates,
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error updating auction state:', error);
    throw error;
  }
};

export const resetAuctionState = async () => {
  try {
    const auctionRef = doc(db, 'auction', 'current');
    await updateDoc(auctionRef, {
      currentPlayerId: null,
      currentBid: 0,
      leadingTeamId: null,
      status: 'idle',
      updatedAt: serverTimestamp()
    });
  } catch (error) {
    console.error('Error resetting auction state:', error);
    throw error;
  }
};

export const subscribeToAuction = (callback) => {
  const auctionRef = doc(db, 'auction', 'current');
  const unsubscribe = onSnapshot(
    auctionRef,
    (snapshot) => {
      if (snapshot.exists()) {
        callback({ id: snapshot.id, ...snapshot.data() });
      }
    },
    (error) => {
      console.error('Error in auction subscription:', error);
    }
  );
  return unsubscribe;
};

// ============================================
// BATCH OPERATIONS
// ============================================

export const sellPlayerBatch = async (playerId, teamId, price, playerGender) => {
  try {
    const batch = writeBatch(db);

    // 1. Update player
    const playerRef = doc(db, 'players', playerId);
    batch.update(playerRef, {
      status: 'sold',
      teamId: teamId,
      soldPrice: price
    });

    // 2. Get current team data
    const teamRef = doc(db, 'teams', teamId);
    const teamSnap = await getDoc(teamRef);
    const teamData = teamSnap.data();

    // 3. Update team
    batch.update(teamRef, {
      budget: teamData.budget - price,
      playerCount: teamData.playerCount + 1,
      femaleCount: teamData.femaleCount + (playerGender === 'female' ? 1 : 0)
    });

    // 4. Reset auction state
    const auctionRef = doc(db, 'auction', 'current');
    batch.update(auctionRef, {
      currentPlayerId: null,
      currentBid: 0,
      leadingTeamId: null,
      status: 'idle',
      updatedAt: serverTimestamp()
    });

    // Commit all changes atomically
    await batch.commit();
    console.log('✅ Player sold successfully');
  } catch (error) {
    console.error('Error in sell player batch:', error);
    throw error;
  }
};

export const resetAllData = async () => {
  try {
    // Get all documents
    const teamsSnap = await getDocs(collection(db, 'teams'));
    const playersSnap = await getDocs(collection(db, 'players'));

    // Create batch
    const batch = writeBatch(db);

    // Delete all teams
    teamsSnap.forEach((docSnapshot) => {
      batch.delete(docSnapshot.ref);
    });

    // Delete all players
    playersSnap.forEach((docSnapshot) => {
      batch.delete(docSnapshot.ref);
    });

    // Reset auction state
    const auctionRef = doc(db, 'auction', 'current');
    batch.update(auctionRef, {
      currentPlayerId: null,
      currentBid: 0,
      leadingTeamId: null,
      status: 'idle',
      updatedAt: serverTimestamp()
    });

    // Reset setup flag
    const setupRef = doc(db, 'config', 'setup');
    batch.update(setupRef, {
      setupComplete: false
    });

    // Commit all changes
    await batch.commit();
    console.log('✅ All CPL 2026 data reset successfully');
  } catch (error) {
    console.error('Error resetting all data:', error);
    throw error;
  }
};

// ============================================
// CONFIG
// ============================================

export const getSetupStatus = async () => {
  try {
    const docRef = doc(db, 'config', 'setup');
    const docSnap = await getDoc(docRef);
    if (docSnap.exists()) {
      return docSnap.data().setupComplete || false;
    }
    return false;
  } catch (error) {
    console.error('Error getting setup status:', error);
    return false;
  }
};

export const setSetupComplete = async (complete) => {
  try {
    const setupRef = doc(db, 'config', 'setup');
    await updateDoc(setupRef, {
      setupComplete: complete
    });
  } catch (error) {
    console.error('Error setting setup complete:', error);
    throw error;
  }
};

export const subscribeToSetup = (callback) => {
  const setupRef = doc(db, 'config', 'setup');
  const unsubscribe = onSnapshot(
    setupRef,
    (snapshot) => {
      if (snapshot.exists()) {
        callback(snapshot.data().setupComplete || false);
      }
    },
    (error) => {
      console.error('Error in setup subscription:', error);
    }
  );
  return unsubscribe;
};
