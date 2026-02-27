import { useState, useEffect } from 'react';
import './App.css';
import LandingPage from './components/LandingPage';
import AuctionDashboard from './components/AuctionDashboard';
import { AuctionProvider } from './context/AuctionContext';

function App() {
  const [mode, setMode] = useState(null); // null | 'manager' | 'public'
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  // Check for existing session on mount
  useEffect(() => {
    const isManager = localStorage.getItem('isManager') === 'true';
    const loginTime = localStorage.getItem('loginTime');
    
    if (isManager && loginTime) {
      const sessionAge = Date.now() - parseInt(loginTime);
      const twentyFourHours = 24 * 60 * 60 * 1000;
      
      // Session valid for 24 hours
      if (sessionAge < twentyFourHours) {
        setIsAuthenticated(true);
        setMode('manager');
      } else {
        // Session expired, clear it
        localStorage.removeItem('isManager');
        localStorage.removeItem('loginTime');
      }
    }
  }, []);

  const handleManagerLogin = (password) => {
    // Validate against environment variable password
    const correctPassword = import.meta.env.VITE_MANAGER_PASSWORD;
    
    if (password === correctPassword) {
      setIsAuthenticated(true);
      setMode('manager');
      // Store session with timestamp
      localStorage.setItem('isManager', 'true');
      localStorage.setItem('loginTime', Date.now().toString());
      return true;
    }
    return false;
  };

  const handlePublicView = () => {
    setMode('public');
  };

  const handleLogout = () => {
    setMode(null);
    setIsAuthenticated(false);
    // Clear session from localStorage
    localStorage.removeItem('isManager');
    localStorage.removeItem('loginTime');
  };

  if (!mode) {
    return (
      <LandingPage 
        onManagerLogin={handleManagerLogin}
        onPublicView={handlePublicView}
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
