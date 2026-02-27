import { useState } from 'react';
import { useAuction } from '../context/AuctionContext';
import './BiddingModal.css';

const BiddingModal = ({ isManager }) => {
  const { 
    currentPlayer, 
    currentBid, 
    leadingTeam, 
    teams, 
    placeBid, 
    sellPlayer,
    markPlayerUnsold,
    getBidIncrement,
    auctionState
  } = useAuction();

  const [selectedTeam, setSelectedTeam] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!currentPlayer) return null;

  const minIncrement = getBidIncrement(currentBid);
  const nextBidAmount = currentBid + minIncrement;

  const handleIncrementBid = async () => {
    if (!selectedTeam) {
      setError('Please select a team first');
      return;
    }

    setLoading(true);
    const result = await placeBid(selectedTeam, nextBidAmount);
    
    if (result.success) {
      setError('');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  const handleDecrementBid = async () => {
    if (!selectedTeam) {
      setError('Please select a team first');
      return;
    }

    if (currentBid <= currentPlayer.basePrice) {
      setError('Cannot go below base price');
      return;
    }

    const prevIncrement = getBidIncrement(currentBid - minIncrement);
    const decrementedBid = currentBid - prevIncrement;
    
    if (decrementedBid < currentPlayer.basePrice) {
      setError('Cannot go below base price');
      return;
    }

    setLoading(true);
    const result = await placeBid(selectedTeam, decrementedBid);
    
    if (result.success) {
      setError('');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  const handleSell = async () => {
    if (!leadingTeam) {
      setError('No bids placed yet');
      return;
    }

    setLoading(true);
    const result = await sellPlayer(leadingTeam);
    if (result.success) {
      // Confetti effect
      createConfetti();
      setError('');
      setSelectedTeam('');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  const handleMarkUnsold = async () => {
    if (window.confirm('Mark this player as UNSOLD? The player will be available for the next round.')) {
      setLoading(true);
      const result = await markPlayerUnsold();
      if (result.success) {
        setError('');
        setSelectedTeam('');
      } else {
        setError(result.error);
      }
      setLoading(false);
    }
  };

  const createConfetti = () => {
    const colors = ['#ff0000', '#00ff00', '#0000ff', '#ffff00', '#ff00ff'];
    for (let i = 0; i < 50; i++) {
      const confetti = document.createElement('div');
      confetti.className = 'confetti';
      confetti.style.left = Math.random() * 100 + '%';
      confetti.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
      confetti.style.animationDelay = Math.random() * 0.5 + 's';
      document.body.appendChild(confetti);
      setTimeout(() => confetti.remove(), 3000);
    }
  };

  const leadingTeamName = leadingTeam ? teams.find(t => t.id === leadingTeam)?.name : 'None';
  const canDecrement = currentBid > currentPlayer.basePrice;

  return (
    <div className="modal-overlay">
      <div className="bidding-modal">
        <div className="modal-header">
          <h2>🎯 Current Player - Live Auction</h2>
          <div className="live-indicator">
            <span className="live-dot"></span>
            <span className="live-text">LIVE</span>
          </div>
          {/* No close button - modal cannot be closed manually */}
        </div>

        <div className="player-details">
          <h3>{currentPlayer.name}</h3>
          <div className="player-meta">
            <span className="gender-badge">{currentPlayer.gender === 'female' ? 'Female' : 'Male'}</span>
            <span className="base-price">Base: ₹{currentPlayer.basePrice.toLocaleString()}</span>
          </div>
        </div>

        <div className="current-bid">
          <div className="bid-display">
            <span className="bid-label">Current Bid</span>
            <span className="bid-amount">₹{currentBid.toLocaleString()}</span>
          </div>
          <div className="leading-team">
            <span className="leading-label">Leading Team</span>
            <span className="leading-name">{leadingTeamName}</span>
          </div>
        </div>

        {isManager && (
          <>
            <div className="bid-form">
              <select 
                value={selectedTeam} 
                onChange={(e) => {
                  setSelectedTeam(e.target.value);
                  setError('');
                }}
                className="input"
              >
                <option value="">Select Team</option>
                {teams.map(team => (
                  <option key={team.id} value={team.id}>
                    {team.name} (₹{team.budget.toLocaleString()})
                  </option>
                ))}
              </select>

              <div className="bid-controls">
                <button 
                  type="button"
                  className="btn btn-decrement"
                  onClick={handleDecrementBid}
                  disabled={!selectedTeam || !canDecrement || loading}
                  title="Decrease bid"
                >
                  ➖ Decrease
                </button>

                <div className="bid-amount-display">
                  <span className="next-bid-label">Next Bid</span>
                  <span className="next-bid-value">₹{nextBidAmount.toLocaleString()}</span>
                  <span className="increment-hint">+₹{minIncrement.toLocaleString()}</span>
                </div>

                <button 
                  type="button"
                  className="btn btn-increment"
                  onClick={handleIncrementBid}
                  disabled={!selectedTeam || loading}
                  title="Increase bid"
                >
                  ➕ Increase
                </button>
              </div>
            </div>

            {error && <p className="error-message">{error}</p>}

            <div className="modal-actions">
              <button 
                className="btn btn-success btn-large" 
                onClick={handleSell}
                disabled={!leadingTeam || loading}
              >
                {loading ? '🔄 Selling...' : `🔨 SOLD to ${leadingTeamName}`}
              </button>
              
              <button 
                className="btn btn-warning btn-large" 
                onClick={handleMarkUnsold}
                disabled={loading}
              >
                {loading ? '🔄 Marking...' : '❌ Mark as UNSOLD'}
              </button>
            </div>
          </>
        )}

        {!isManager && (
          <div className="public-view-message">
            <p>👀 Watching live auction in progress...</p>
            <p className="public-hint">Only the auction manager can place bids and sell players</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default BiddingModal;
