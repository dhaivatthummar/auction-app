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
    BID_INCREMENT,
  } = useAuction();

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  if (!currentPlayer) return null;

  const nextBidAmount = currentBid === 0 ? currentPlayer.basePrice : currentBid + BID_INCREMENT;
  const leadingTeamName = leadingTeam ? teams.find(t => t.id === leadingTeam)?.name : null;

  const handleTeamBid = async (teamId) => {
    setLoading(true);
    const result = await placeBid(teamId, nextBidAmount);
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
      createConfetti();
      setError('');
    } else {
      setError(result.error);
    }
    setLoading(false);
  };

  const handleMarkUnsold = async () => {
    if (window.confirm('Mark this player as UNSOLD?')) {
      setLoading(true);
      const result = await markPlayerUnsold();
      if (!result.success) setError(result.error);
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

  return (
    <div className="modal-overlay">
      <div className="bidding-modal">

        <div className="modal-header">
          <h2>🎯 Live Auction</h2>
          <div className="live-indicator">
            <span className="live-dot"></span>
            <span className="live-text">LIVE</span>
          </div>
        </div>

        {/* Player info */}
        <div className="player-details">
          {currentPlayer.posterUrl && (
            <img src={currentPlayer.posterUrl} alt={currentPlayer.name} className="player-poster" />
          )}
          <h3>{currentPlayer.name}</h3>
          <div className="player-meta">
            <span className="gender-badge">{currentPlayer.gender === 'female' ? 'Female' : 'Male'}</span>
            <span className="base-price">Base: ₹{currentPlayer.basePrice.toLocaleString()}</span>
          </div>
        </div>

        {/* Current bid status */}
        <div className="current-bid">
          <div className="bid-display">
            <span className="bid-label">Current Bid</span>
            <span className="bid-amount">
              {currentBid === 0 ? '—' : `₹${currentBid.toLocaleString()}`}
            </span>
          </div>
          <div className="leading-team">
            <span className="leading-label">Leading Team</span>
            <span className="leading-name">{leadingTeamName ?? 'None'}</span>
          </div>
        </div>

        {/* Next bid amount */}
        <div className="next-bid-banner">
          <span className="next-bid-label">Next Bid</span>
          <span className="next-bid-value">₹{nextBidAmount.toLocaleString()}</span>
          <span className="increment-hint">{currentBid === 0 ? 'Base Price' : `+₹${BID_INCREMENT.toLocaleString()}`}</span>
        </div>

        {isManager && (
          <>
            {/* One-tap team bid buttons */}
            <div className="team-bid-grid">
              {teams.map(team => (
                <button
                  key={team.id}
                  className={`team-bid-btn ${leadingTeam === team.id ? 'leading' : ''}`}
                  onClick={() => handleTeamBid(team.id)}
                  disabled={loading}
                >
                  <span className="team-bid-name">{team.name}</span>
                  <span className="team-bid-budget">₹{team.budget.toLocaleString()}</span>
                </button>
              ))}
            </div>

            {error && <p className="error-message">{error}</p>}

            {/* SOLD / UNSOLD actions */}
            <div className="modal-actions">
              <button
                className="btn btn-success btn-large"
                onClick={handleSell}
                disabled={!leadingTeam || loading}
              >
                {loading ? '🔄...' : `🔨 SOLD${leadingTeamName ? ` → ${leadingTeamName}` : ''}`}
              </button>
              <button
                className="btn btn-warning btn-large"
                onClick={handleMarkUnsold}
                disabled={loading}
              >
                {loading ? '🔄...' : '❌ UNSOLD'}
              </button>
            </div>
          </>
        )}

        {!isManager && (
          <div className="public-view-message">
            <p>👀 Watching live auction in progress...</p>
            <p className="public-hint">Only the auction manager can place bids</p>
          </div>
        )}

      </div>
    </div>
  );
};

export default BiddingModal;
