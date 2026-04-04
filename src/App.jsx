import { useState } from 'react';
import './App.css';
import LandingPage from './components/LandingPage';
import AuctionDashboard from './components/AuctionDashboard';
import { AuctionProvider } from './context/AuctionContext';

const isManagerRoute = () => window.location.pathname === '/manager';

const getInitialMode = () => {
  if (!isManagerRoute()) return 'public';

  // /manager route — check for valid session
  const isManager = localStorage.getItem('isManager') === 'true';
  const loginTime = localStorage.getItem('loginTime');
  if (isManager && loginTime) {
    const sessionAge = Date.now() - parseInt(loginTime);
    if (sessionAge < 24 * 60 * 60 * 1000) return 'manager';
    localStorage.removeItem('isManager');
    localStorage.removeItem('loginTime');
  }
  return null; // needs login
};

function App() {
  const [mode, setMode] = useState(getInitialMode);

  const handleManagerLogin = (password) => {
    const correctPassword = import.meta.env.VITE_MANAGER_PASSWORD;
    if (password === correctPassword) {
      setMode('manager');
      localStorage.setItem('isManager', 'true');
      localStorage.setItem('loginTime', Date.now().toString());
      return true;
    }
    return false;
  };

  const handleLogout = () => {
    localStorage.removeItem('isManager');
    localStorage.removeItem('loginTime');
    setMode('public');
  };

  // /manager route but not yet authenticated — show password prompt
  if (mode === null) {
    return (
      <LandingPage
        onManagerLogin={handleManagerLogin}
        onPublicView={() => { window.location.pathname = '/'; }}
        autoOpenLogin={true}
      />
    );
  }

  return (
    <AuctionProvider>
      <AuctionDashboard
        isManager={mode === 'manager'}
        onLogout={handleLogout}
      />
    </AuctionProvider>
  );
}

export default App;
