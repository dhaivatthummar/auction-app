import { useAuction } from '../context/AuctionContext';
import './TeamColumn.css';

const TeamColumn = ({ team }) => {
  const { players, constants } = useAuction();
  const teamPlayers = players.filter(p => p.teamId === team.id);
  
  // Separate captain and other players
  const captain = teamPlayers.find(p => p.isCaptain);
  const otherPlayers = teamPlayers.filter(p => !p.isCaptain);
  
  const totalSpent = teamPlayers.reduce((sum, p) => sum + (p.soldPrice || 0), 0);
  const remainingSlots = constants.MAX_PLAYERS - team.playerCount;
  const femaleWarning = team.femaleCount < constants.MIN_FEMALE;

  return (
    <div className="team-column">
      <div className="team-header">
        <h2>{team.name}</h2>
        <div className="team-stats">
          <div className="stat">
            <span className="stat-label">Budget</span>
            <span className={`stat-value ${team.budget < 10000 ? 'low' : ''}`}>
              ₹{team.budget.toLocaleString()}
            </span>
          </div>
          <div className="stat">
            <span className="stat-label">Players</span>
            <span className="stat-value">{team.playerCount}/{constants.MAX_PLAYERS}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Female</span>
            <span className={`stat-value ${femaleWarning ? 'warning' : ''}`}>
              {team.femaleCount}/{constants.MIN_FEMALE}
            </span>
          </div>
          <div className="stat">
            <span className="stat-label">Spent</span>
            <span className="stat-value">₹{totalSpent.toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="team-players">
        {/* Captain at the top without price */}
        {captain && (
          <div className="player-card captain">
            <div className="player-info">
              <span className="player-name">
                ⭐ {captain.name}
              </span>
              <span className="player-gender">{captain.gender === 'female' ? '♀' : '♂'}</span>
            </div>
            <span className="captain-badge">CAPTAIN</span>
          </div>
        )}

        {/* Other players with prices */}
        {otherPlayers.map(player => (
          <div key={player.id} className="player-card">
            <div className="player-info">
              <span className="player-name">{player.name}</span>
              <span className="player-gender">{player.gender === 'female' ? '♀' : '♂'}</span>
            </div>
            <span className="player-price">₹{(player.soldPrice || 0).toLocaleString()}</span>
          </div>
        ))}
        
        {remainingSlots > 0 && (
          <div className="empty-slots">
            {Array(remainingSlots).fill(0).map((_, idx) => (
              <div key={idx} className="empty-slot">Empty Slot</div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default TeamColumn;
