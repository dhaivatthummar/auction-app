import { useState } from 'react';
import { useAuction } from '../context/AuctionContext';
import { generateDemoData } from '../utils/demoData';
import './SetupWizard.css';

const SetupWizard = () => {
  const { createTeam, addPlayer, teams, players, setSetupComplete, constants } = useAuction();
  const [step, setStep] = useState(1);
  const [teamName, setTeamName] = useState('');
  const [playerName, setPlayerName] = useState('');
  const [playerGender, setPlayerGender] = useState('Male');
  const [selectedTeam, setSelectedTeam] = useState('');
  const [loading, setLoading] = useState(false);

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    if (teamName.trim() && teams.length < 4) {
      setLoading(true);
      try {
        await createTeam(teamName.trim());
        setTeamName('');
      } catch (error) {
        alert('Error creating team: ' + error.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleAddCaptain = async (e) => {
    e.preventDefault();
    if (playerName.trim() && selectedTeam) {
      setLoading(true);
      try {
        await addPlayer(playerName.trim(), playerGender, 0, selectedTeam, true);
        setPlayerName('');
        setPlayerGender('Male');
        setSelectedTeam('');
      } catch (error) {
        alert('Error adding captain: ' + error.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleAddPreSelected = async (e) => {
    e.preventDefault();
    if (playerName.trim() && selectedTeam) {
      setLoading(true);
      try {
        await addPlayer(playerName.trim(), playerGender, constants.PRESELECTED_PRICE, selectedTeam, false, true);
        setPlayerName('');
        setPlayerGender('Male');
        setSelectedTeam('');
      } catch (error) {
        alert('Error adding pre-selected player: ' + error.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const handleAddAuctionPlayer = async (e) => {
    e.preventDefault();
    if (playerName.trim()) {
      setLoading(true);
      try {
        await addPlayer(playerName.trim(), playerGender, constants.BASE_PRICE, null, false);
        setPlayerName('');
        setPlayerGender('Male');
      } catch (error) {
        alert('Error adding auction player: ' + error.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const captains = players.filter(p => p.isCaptain);
  const preSelected = players.filter(p => p.isPreSelected && p.status === 'sold');
  const auctionPlayers = players.filter(p => p.status === 'unsold');

  const canProceed = () => {
    if (step === 1) return teams.length === 4;
    if (step === 2) return captains.length === 4;
    if (step === 3) return preSelected.length === 4;
    if (step === 4) return auctionPlayers.length >= 1; // At least 1 player required
    return false;
  };

  const handleComplete = async () => {
    if (window.confirm('Complete setup and start auction?')) {
      setLoading(true);
      try {
        await setSetupComplete(true);
      } catch (error) {
        alert('Error completing setup: ' + error.message);
      } finally {
        setLoading(false);
      }
    }
  };

  const loadDemoData = async () => {
    if (window.confirm('Load demo data? This will populate all teams and players automatically.')) {
      setLoading(true);
      try {
        const demo = generateDemoData();
        
        // Create teams
        const createdTeams = [];
        for (const t of demo.teams) {
          const team = await createTeam(t.name, t.logo);
          createdTeams.push(team);
        }
        
        // Add captains
        for (let idx = 0; idx < demo.captains.length; idx++) {
          const captain = demo.captains[idx];
          await addPlayer(captain.name, captain.gender, 0, createdTeams[idx].id, true);
        }
        
        // Add pre-selected players
        for (let idx = 0; idx < demo.preSelected.length; idx++) {
          const player = demo.preSelected[idx];
          await addPlayer(player.name, player.gender, constants.PRESELECTED_PRICE, createdTeams[idx].id, false, true);
        }
        
        // Add auction players
        for (const player of demo.auctionPlayers) {
          await addPlayer(player.name, player.gender, constants.BASE_PRICE, null, false);
        }
        
        setStep(4);
      } catch (error) {
        alert('Error loading demo data: ' + error.message);
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="setup-wizard">
      <div className="setup-container">
        <h1>🏗️ CPL 2026 - Auction Setup Wizard</h1>
        
        {step === 1 && teams.length === 0 && (
          <div className="demo-data-section">
            <button className="btn btn-success" onClick={loadDemoData}>
              ⚡ Quick Start with Demo Data
            </button>
            <p style={{ textAlign: 'center', margin: '16px 0', opacity: 0.7 }}>or set up manually below</p>
          </div>
        )}
        
        <div className="setup-progress">
          <div className={`step ${step >= 1 ? 'active' : ''}`}>1. Teams</div>
          <div className={`step ${step >= 2 ? 'active' : ''}`}>2. Captains</div>
          <div className={`step ${step >= 3 ? 'active' : ''}`}>3. Pre-Selected</div>
          <div className={`step ${step >= 4 ? 'active' : ''}`}>4. Players</div>
        </div>

        {step === 1 && (
          <div className="setup-step">
            <h2>Step 1: Create 4 Teams</h2>
            <form onSubmit={handleCreateTeam}>
              <input
                type="text"
                placeholder="Team Name"
                value={teamName}
                onChange={(e) => setTeamName(e.target.value)}
                className="input"
              />
              <button type="submit" className="btn btn-primary" disabled={teams.length >= 4 || loading}>
                {loading ? 'Adding...' : `Add Team (${teams.length}/4)`}
              </button>
            </form>
            <div className="teams-list">
              {teams.map(team => (
                <div key={team.id} className="team-item">
                  {team.name} - Budget: ₹{(team.budget || 300000).toLocaleString()}
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="setup-step">
            <h2>Step 2: Add Captains (1 per team)</h2>
            <form onSubmit={handleAddCaptain}>
              <input
                type="text"
                placeholder="Captain Name"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="input"
              />
              <select value={playerGender} onChange={(e) => setPlayerGender(e.target.value)} className="input">
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
              <select value={selectedTeam} onChange={(e) => setSelectedTeam(e.target.value)} className="input">
                <option value="">Select Team</option>
                {teams.filter(t => !captains.find(c => c.teamId === t.id)).map(team => (
                  <option key={team.id} value={team.id}>{team.name}</option>
                ))}
              </select>
              <button type="submit" className="btn btn-primary" disabled={captains.length >= 4 || loading}>
                {loading ? 'Adding...' : `Add Captain (${captains.length}/4)`}
              </button>
            </form>
            <div className="players-list">
              {captains.map(player => (
                <div key={player.id} className="player-item">
                  {player.name} ({player.gender}) - {teams.find(t => t.id === player.teamId)?.name}
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="setup-step">
            <h2>Step 3: Add Pre-Selected Players (1 per team - ₹100,000 each)</h2>
            <form onSubmit={handleAddPreSelected}>
              <input
                type="text"
                placeholder="Player Name"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="input"
              />
              <select value={playerGender} onChange={(e) => setPlayerGender(e.target.value)} className="input">
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
              <select value={selectedTeam} onChange={(e) => setSelectedTeam(e.target.value)} className="input">
                <option value="">Select Team</option>
                {teams.map(team => (
                  <option key={team.id} value={team.id}>{team.name}</option>
                ))}
              </select>
              <button type="submit" className="btn btn-primary" disabled={preSelected.length >= 4 || loading}>
                {loading ? 'Adding...' : `Add Pre-Selected (${preSelected.length}/4)`}
              </button>
            </form>
            <div className="players-list">
              {preSelected.map(player => (
                <div key={player.id} className="player-item">
                  {player.name} ({player.gender}) - {teams.find(t => t.id === player.teamId)?.name} - ₹100,000
                </div>
              ))}
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="setup-step">
            <h2>Step 4: Add Auction Players (Minimum 1)</h2>
            <form onSubmit={handleAddAuctionPlayer}>
              <input
                type="text"
                placeholder="Player Name"
                value={playerName}
                onChange={(e) => setPlayerName(e.target.value)}
                className="input"
              />
              <select value={playerGender} onChange={(e) => setPlayerGender(e.target.value)} className="input">
                <option value="Male">Male</option>
                <option value="Female">Female</option>
              </select>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? 'Adding...' : `Add Player (${auctionPlayers.length})`}
              </button>
            </form>
            <p style={{ textAlign: 'center', fontSize: '14px', opacity: 0.7, margin: '8px 0' }}>
              You can add more players anytime during the auction
            </p>
            <div className="players-list scrollable">
              {auctionPlayers.map(player => (
                <div key={player.id} className="player-item">
                  {player.name} ({player.gender}) - Base: ₹{player.basePrice.toLocaleString()}
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="setup-navigation">
          {step > 1 && (
            <button className="btn btn-secondary" onClick={() => setStep(step - 1)}>
              Previous
            </button>
          )}
          {step < 4 && (
            <button className="btn btn-primary" onClick={() => setStep(step + 1)} disabled={!canProceed()}>
              Next
            </button>
          )}
          {step === 4 && canProceed() && (
            <button className="btn btn-success" onClick={handleComplete} disabled={loading}>
              {loading ? 'Completing...' : 'Complete Setup & Start Auction'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default SetupWizard;
