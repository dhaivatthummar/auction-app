import { useState } from 'react';
import './LandingPage.css';
import { CONFIG } from '../config';

const LandingPage = ({ onManagerLogin, onPublicView, autoOpenLogin = false }) => {
  const [showPasswordModal, setShowPasswordModal] = useState(autoOpenLogin);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleManagerClick = () => {
    setShowPasswordModal(true);
    setError('');
  };

  const handlePasswordSubmit = (e) => {
    e.preventDefault();
    const success = onManagerLogin(password);
    if (!success) {
      setError('Incorrect password');
      setPassword('');
    }
  };

  return (
    <div className="landing-page">
      <div className="landing-content">
        <h1 className="landing-title">🏆 {CONFIG.LEAGUE_NAME}</h1>
        <p className="landing-subtitle">{CONFIG.LEAGUE_SHORT} - Player Auction Management</p>
        
        <div className="landing-buttons">
          <button className="btn btn-manager" onClick={handleManagerClick}>
            🔐 Enter as Auction Manager
          </button>
          <button className="btn btn-public" onClick={onPublicView}>
            👀 View Auction (Public Mode)
          </button>
        </div>
      </div>

      {showPasswordModal && (
        <div className="modal-overlay" onClick={() => setShowPasswordModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2>Manager Login</h2>
            <form onSubmit={handlePasswordSubmit}>
              <input
                type="password"
                placeholder="Enter password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoFocus
                className="password-input"
              />
              {error && <p className="error-message">{error}</p>}
              <div className="modal-buttons">
                <button type="submit" className="btn btn-primary">Login</button>
                <button type="button" className="btn btn-secondary" onClick={() => setShowPasswordModal(false)}>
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

export default LandingPage;
