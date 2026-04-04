import { useState } from 'react';
import { useAuction } from '../context/AuctionContext';
import { CONFIG } from '../config';
import './SetupWizard.css';

const TOTAL_TEAMS = 5;
const ICONS_PER_TEAM = CONFIG.ICON_PLAYERS_PER_TEAM;

const SetupWizard = () => {
  const { createTeam, addPlayer, assignPlayerRole, teams, players, setSetupComplete } = useAuction();

  const [step, setStep] = useState(1);
  const [teamName, setTeamName] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [playerPoster, setPlayerPoster] = useState('');
  const [selectedTeam, setSelectedTeam] = useState('');
  const [selectedPlayer, setSelectedPlayer] = useState('');
  const [loading, setLoading] = useState(false);

  const handlePosterChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setPlayerPoster(ev.target.result);
    reader.readAsDataURL(file);
  };

  // Derived lists
  const captains    = players.filter(p => p.isCaptain);
  const iconPlayers = players.filter(p => p.isPreSelected);
  const poolPlayers = players.filter(p => !p.isCaptain && !p.isPreSelected);
  // Players not yet assigned as captain or icon
  const freePool    = poolPlayers.filter(p => !p.teamId);
  const unassignedPool = freePool; // alias for clarity

  const teamsNeedingCaptain = teams.filter(t => !captains.find(c => c.teamId === t.id));
  const teamsNeedingIcons   = teams.filter(t => iconPlayers.filter(p => p.teamId === t.id).length < ICONS_PER_TEAM);

  // --- Step 1: Create teams ---
  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (!teamName.trim() || teams.length >= TOTAL_TEAMS) return;
    setLoading(true);
    try { await createTeam(teamName.trim()); setTeamName(''); }
    catch (err) { alert(err.message); }
    finally { setLoading(false); }
  };

  // --- Step 2: Add players to pool ---
  const handleAddPoolPlayer = async (e) => {
    e.preventDefault();
    if (!playerName.trim()) return;
    setLoading(true);
    try {
      await addPlayer(playerName.trim(), 'male', CONFIG.BASE_PRICE, null, false, false, playerPoster);
      setPlayerName(''); setPlayerPoster('');
    }
    catch (err) { alert(err.message); }
    finally { setLoading(false); }
  };

  // --- Step 3: Assign captain from pool ---
  const handleAssignCaptain = async (e) => {
    e.preventDefault();
    if (!selectedTeam || !selectedPlayer) return;
    setLoading(true);
    try {
      await assignPlayerRole(selectedPlayer, selectedTeam, 'captain');
      setSelectedTeam(''); setSelectedPlayer('');
    }
    catch (err) { alert(err.message); }
    finally { setLoading(false); }
  };

  // --- Step 4: Assign icon players from pool ---
  const handleAssignIcon = async (e) => {
    e.preventDefault();
    if (!selectedTeam || !selectedPlayer) return;
    setLoading(true);
    try {
      await assignPlayerRole(selectedPlayer, selectedTeam, 'icon');
      setSelectedTeam(''); setSelectedPlayer('');
    }
    catch (err) { alert(err.message); }
    finally { setLoading(false); }
  };

  const canProceed = () => {
    if (step === 1) return teams.length === TOTAL_TEAMS;
    if (step === 2) return poolPlayers.length >= 1;
    if (step === 3) return captains.length === TOTAL_TEAMS;
    if (step === 4) return iconPlayers.length === TOTAL_TEAMS * ICONS_PER_TEAM;
    return false;
  };

  const handleComplete = async () => {
    if (window.confirm('Complete setup and start auction?')) {
      setLoading(true);
      try { await setSetupComplete(true); }
      catch (err) { alert(err.message); }
      finally { setLoading(false); }
    }
  };

  const steps = ['1. Teams', '2. Players', '3. Captains', '4. Icon Players'];

  return (
    <div className="setup-wizard">
      <div className="setup-container">
        <h1>🏗️ {CONFIG.LEAGUE_SHORT} — Auction Setup</h1>

        <div className="setup-progress">
          {steps.map((s, i) => (
            <div key={i} className={`step ${step >= i + 1 ? 'active' : ''}`}>{s}</div>
          ))}
        </div>

        {/* STEP 1 — Teams */}
        {step === 1 && (
          <div className="setup-step">
            <h2>Create {TOTAL_TEAMS} Teams</h2>
            <form onSubmit={handleCreateTeam}>
              <input
                type="text" placeholder="Team Name" value={teamName}
                onChange={e => setTeamName(e.target.value)} className="input"
              />
              <button type="submit" className="btn btn-primary" disabled={teams.length >= TOTAL_TEAMS || loading}>
                {loading ? 'Adding...' : `Add Team (${teams.length}/${TOTAL_TEAMS})`}
              </button>
            </form>
            <div className="teams-list">
              {teams.map(t => (
                <div key={t.id} className="team-item">
                  {t.name} — ₹{(t.budget || CONFIG.INITIAL_BUDGET).toLocaleString()}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 2 — Add all players */}
        {step === 2 && (
          <div className="setup-step">
            <h2>Add All Players</h2>
            <p className="step-hint">Add everyone here. You'll pick captains and icon players from this list next.</p>
            <form onSubmit={handleAddPoolPlayer}>
              <input
                type="text" placeholder="Player Name" value={playerName}
                onChange={e => setPlayerName(e.target.value)} className="input" autoFocus
              />
              <label className="poster-label">
                Player Poster (optional)
                <input type="file" accept="image/*" onChange={handlePosterChange} className="poster-input" />
              </label>
              {playerPoster && <img src={playerPoster} alt="preview" className="poster-preview" />}
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Adding...' : `Add Player (${poolPlayers.length} added)`}
              </button>
            </form>
            <div className="players-list scrollable">
              {poolPlayers.map(p => (
                <div key={p.id} className="player-item">{p.name}</div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 3 — Pick captains from pool */}
        {step === 3 && (
          <div className="setup-step">
            <h2>Assign Captains (1 per team)</h2>
            <p className="step-hint">Select a player from the pool and assign them as captain for a team.</p>
            <form onSubmit={handleAssignCaptain}>
              <select value={selectedPlayer} onChange={e => setSelectedPlayer(e.target.value)} className="input">
                <option value="">Select Player</option>
                {freePool.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <select value={selectedTeam} onChange={e => setSelectedTeam(e.target.value)} className="input">
                <option value="">Select Team</option>
                {teamsNeedingCaptain.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
              <button type="submit" className="btn btn-primary" disabled={!selectedPlayer || !selectedTeam || loading}>
                {loading ? 'Assigning...' : `⭐ Assign as Captain (${captains.length}/${TOTAL_TEAMS})`}
              </button>
            </form>
            <div className="players-list">
              {captains.map(p => (
                <div key={p.id} className="player-item">
                  ⭐ {p.name}
                  <span className="team-tag">{teams.find(t => t.id === p.teamId)?.name}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* STEP 4 — Pick icon players from pool */}
        {step === 4 && (
          <div className="setup-step">
            <h2>Assign Icon Players ({ICONS_PER_TEAM} per team)</h2>
            <p className="step-hint">Remaining players after this step will go to auction.</p>
            <form onSubmit={handleAssignIcon}>
              <select value={selectedPlayer} onChange={e => setSelectedPlayer(e.target.value)} className="input">
                <option value="">Select Player</option>
                {freePool.map(p => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </select>
              <select value={selectedTeam} onChange={e => setSelectedTeam(e.target.value)} className="input">
                <option value="">Select Team</option>
                {teamsNeedingIcons.map(t => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
              <button type="submit" className="btn btn-primary" disabled={!selectedPlayer || !selectedTeam || loading}>
                {loading ? 'Assigning...' : `🌟 Assign as Icon (${iconPlayers.length}/${TOTAL_TEAMS * ICONS_PER_TEAM})`}
              </button>
            </form>
            <div className="players-list">
              {iconPlayers.map(p => (
                <div key={p.id} className="player-item">
                  🌟 {p.name}
                  <span className="team-tag">{teams.find(t => t.id === p.teamId)?.name}</span>
                </div>
              ))}
            </div>
            {unassignedPool.length > 0 && (
              <div className="pool-summary">
                🎯 {unassignedPool.length} players will go to auction
              </div>
            )}
          </div>
        )}

        <div className="setup-navigation">
          {step > 1 && (
            <button className="btn btn-secondary" onClick={() => setStep(step - 1)}>Previous</button>
          )}
          {step < 4 && (
            <button className="btn btn-primary" onClick={() => setStep(step + 1)} disabled={!canProceed()}>
              Next
            </button>
          )}
          {step === 4 && canProceed() && (
            <button className="btn btn-success" onClick={handleComplete} disabled={loading}>
              {loading ? 'Starting...' : '🚀 Start Auction'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SetupWizard;
