import { useState, useEffect } from 'react';
import { CONFIG } from '../config';
import './CountdownScreen.css';

const getTimeLeft = () => {
  const target = new Date(CONFIG.AUCTION_DATE).getTime();
  const now = Date.now();
  const diff = target - now;

  if (diff <= 0) return null; // event has started

  return {
    days:    Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours:   Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
  };
};

const Pad = (n) => String(n).padStart(2, '0');

const CountdownScreen = () => {
  const [timeLeft, setTimeLeft] = useState(getTimeLeft);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(getTimeLeft());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Once countdown hits zero, reload so the auction view kicks in
  useEffect(() => {
    if (timeLeft === null) {
      window.location.reload();
    }
  }, [timeLeft]);

  const eventDate = new Date(CONFIG.AUCTION_DATE).toLocaleDateString('en-IN', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
  });
  const eventTime = new Date(CONFIG.AUCTION_DATE).toLocaleTimeString('en-IN', {
    hour: '2-digit', minute: '2-digit',
  });

  return (
    <div className="countdown-screen">
      <div className="countdown-content">
        <div className="countdown-trophy">🏆</div>
        <h1 className="countdown-title">{CONFIG.LEAGUE_NAME}</h1>
        <p className="countdown-subtitle">{CONFIG.LEAGUE_SHORT} — Player Auction</p>

        <div className="countdown-date-badge">
          📅 {eventDate} at {eventTime}
        </div>

        {timeLeft ? (
          <>
            <p className="countdown-label">Auction starts in</p>
            <div className="countdown-timer">
              <div className="countdown-unit">
                <span className="countdown-value">{Pad(timeLeft.days)}</span>
                <span className="countdown-unit-label">Days</span>
              </div>
              <span className="countdown-sep">:</span>
              <div className="countdown-unit">
                <span className="countdown-value">{Pad(timeLeft.hours)}</span>
                <span className="countdown-unit-label">Hours</span>
              </div>
              <span className="countdown-sep">:</span>
              <div className="countdown-unit">
                <span className="countdown-value">{Pad(timeLeft.minutes)}</span>
                <span className="countdown-unit-label">Minutes</span>
              </div>
              <span className="countdown-sep">:</span>
              <div className="countdown-unit">
                <span className="countdown-value">{Pad(timeLeft.seconds)}</span>
                <span className="countdown-unit-label">Seconds</span>
              </div>
            </div>
          </>
        ) : (
          <p className="countdown-label">Auction is starting...</p>
        )}
      </div>
    </div>
  );
};

export default CountdownScreen;
