import { useState } from 'react';
import { useAuction } from '../context/AuctionContext';
import SetupWizard from './SetupWizard';
import TeamColumn from './TeamColumn';
import BiddingModal from './BiddingModal';
import Toast from './Toast';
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
  const [newPlayerGender, setNewPlayerGender] = useState('Male');
  const [addingPlayer, setAddingPlayer] = useState(false);

  if (loading) {
    return (
      <div className="setup-message">
        <h2>Loading auction data...</h2>
        <p>Please wait while we connect to the database.</p>
      </div>
    );
  }

  if (!setupComplete) {
    return isManager ? <SetupWizard /> : (
      <div className="setup-message">
        <h2>Auction setup in progress...</h2>
        <p>Please wait for the manager to complete setup.</p>
        <button className="btn btn-secondary" onClick={onLogout}>Back to Home</button>
      </div>
    );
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
      await addPlayer(newPlayerName.trim(), newPlayerGender, constants.BASE_PRICE, null, false, false);
      setNewPlayerName('');
      setNewPlayerGender('Male');
      setShowAddPlayer(false);
      alert(`✅ ${newPlayerName} added successfully!`);
    } catch (error) {
      alert('Error adding player: ' + error.message);
    } finally {
      setAddingPlayer(false);
    }
  };

  const exportCSV = () => {
    let csv = 'Team,Player,Gender,Price\n';
    teams.forEach(team => {
      const teamPlayers = players.filter(p => p.teamId === team.id);
      teamPlayers.forEach(player => {
        csv += `${team.name},${player.name},${player.gender},${player.soldPrice}\n`;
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
          <h1>🏆 CPL 2026 - Auction Dashboard</h1>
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
                🗑️ Reset All Data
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
              <select 
                value={newPlayerGender} 
                onChange={(e) => setNewPlayerGender(e.target.value)}
                className="input"
              >
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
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
