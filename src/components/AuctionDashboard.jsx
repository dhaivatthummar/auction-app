import { useState } from 'react';
import { useAuction } from '../context/AuctionContext';
import SetupWizard from './SetupWizard';
import TeamColumn from './TeamColumn';
import BiddingModal from './BiddingModal';
import Toast from './Toast';
import CountdownScreen from './CountdownScreen';
import { CONFIG } from '../config';
import './AuctionDashboard.css';

const AuctionDashboard = ({ isManager, onLogout }) => {
  const { 
    teams, 
    players, 
    currentPlayer, 
    pickRandomPlayer, 
    resetAuction, 
    setupComplete,
    auctionHistory,
    addPlayer,
    constants,
    toastMessage,
    setToastMessage,
    loading 
  } = useAuction();

  const [showHistory, setShowHistory] = useState(false);
  const [picking, setPicking] = useState(false);
  const [showAddPlayer, setShowAddPlayer] = useState(false);
  const [newPlayerName, setNewPlayerName] = useState('');
  const [newPlayerPoster, setNewPlayerPoster] = useState('');
  const [addingPlayer, setAddingPlayer] = useState(false);

  const handlePosterChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setNewPlayerPoster(ev.target.result);
    reader.readAsDataURL(file);
  };

  if (loading) {
    return (
      <div className="setup-message">
        <h2>Loading auction data...</h2>
        <p>Please wait while we connect to the database.</p>
      </div>
    );
  }

  if (!setupComplete) {
    return isManager ? <SetupWizard /> : <CountdownScreen />;
  }

  const handlePickPlayer = async () => {
    setPicking(true);
    try {
      const player = await pickRandomPlayer();
      if (!player) {
        alert('No more players available for auction!');
      }
    } catch (error) {
      alert('Error picking player: ' + error.message);
    } finally {
      setPicking(false);
    }
  };

  const handleAddNewPlayer = async (e) => {
    e.preventDefault();
    if (!newPlayerName.trim()) {
      alert('Please enter player name');
      return;
    }

    setAddingPlayer(true);
    try {
      await addPlayer(newPlayerName.trim(), 'male', constants.BASE_PRICE, null, false, false, newPlayerPoster);
      setNewPlayerName('');
      setNewPlayerPoster('');
      setShowAddPlayer(false);
      alert(`✅ ${newPlayerName} added successfully!`);
    } catch (error) {
      alert('Error adding player: ' + error.message);
    } finally {
      setAddingPlayer(false);
    }
  };

  const exportCSV = () => {
    let csv = 'Team,Player,Price\n';
    teams.forEach(team => {
      const teamPlayers = players.filter(p => p.teamId === team.id);
      teamPlayers.forEach(player => {
        csv += `${team.name},${player.name},${player.soldPrice}\n`;
      });
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'auction-results.csv';
    a.click();
  };

  const unsoldCount = players.filter(p => p.status === 'unsold' && !p.isCaptain && !p.teamId).length;
  const unsoldHistory = auctionHistory.filter(h => h.team === 'UNSOLD');

  return (
    <div className="auction-dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>🏆 {CONFIG.LEAGUE_SHORT} - Auction Dashboard</h1>
          <span className="mode-badge">{isManager ? '🔐 Manager' : '👀 Public View'}</span>
        </div>
        <div className="header-right">
          <span className="unsold-count">Unsold Players: {unsoldCount}</span>
          {unsoldHistory.length > 0 && (
            <span className="unsold-history-count">Previously Unsold: {unsoldHistory.length}</span>
          )}
          {isManager && (
            <>
              <button className="btn btn-primary" onClick={handlePickPlayer} disabled={picking}>
                {picking ? '🔄 Picking...' : '🎲 Pick Random Player'}
              </button>
              <button className="btn btn-success" onClick={() => setShowAddPlayer(true)}>
                ➕ Add New Player
              </button>
              <button className="btn btn-secondary" onClick={() => setShowHistory(!showHistory)}>
                📊 History
              </button>
              <button className="btn btn-secondary" onClick={exportCSV}>
                📥 Export CSV
              </button>
              <button className="btn btn-danger" onClick={resetAuction}>
                🔄 Reset Bids
              </button>
            </>
          )}
          <button className="btn btn-secondary" onClick={onLogout}>
            Logout
          </button>
        </div>
      </header>

      {showHistory && (
        <div className="history-panel">
          <h3>Auction History</h3>
          <div className="history-list">
            {auctionHistory.map((entry, idx) => (
              <div key={idx} className="history-item">
                <span>{entry.player}</span>
                <span>→</span>
                <span>{entry.team}</span>
                <span className="price">₹{entry.price.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="teams-grid">
        {teams.map(team => (
          <TeamColumn key={team.id} team={team} />
        ))}
      </div>

      {currentPlayer && <BiddingModal isManager={isManager} />}

      {toastMessage && (
        <Toast
          message={toastMessage.message}
          type={toastMessage.type}
          onClose={() => setToastMessage(null)}
        />
      )}

      {showAddPlayer && (
        <div className="modal-overlay" onClick={() => setShowAddPlayer(false)}>
          <div className="add-player-modal" onClick={e => e.stopPropagation()}>
            <h2>➕ Add New Player</h2>
            <form onSubmit={handleAddNewPlayer}>
              <input
                type="text"
                placeholder="Player Name"
                value={newPlayerName}
                onChange={(e) => setNewPlayerName(e.target.value)}
                className="input"
                autoFocus
              />
              <label className="poster-label">
                Player Poster (optional)
                <input type="file" accept="image/*" onChange={handlePosterChange} className="poster-input" />
              </label>
              {newPlayerPoster && <img src={newPlayerPoster} alt="preview" className="poster-preview" />}
              <div className="modal-buttons">
                <button type="submit" className="btn btn-primary" disabled={addingPlayer}>
                  {addingPlayer ? 'Adding...' : 'Add Player'}
                </button>
                <button 
                  type="button" 
                  className="btn btn-secondary" 
                  onClick={() => setShowAddPlayer(false)}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AuctionDashboard;
