import { useEffect } from 'react';
import './Toast.css';

const Toast = ({ message, type = 'info', onClose, duration = 5000 }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, duration);

    return () => clearTimeout(timer);
  }, [onClose, duration]);

  return (
    <div className={`toast toast-${type}`}>
      <div className="toast-content">
        {type === 'sold' && <span className="toast-icon">🔨</span>}
        {type === 'unsold' && <span className="toast-icon">❌</span>}
        <span className="toast-message">{message}</span>
      </div>
    </div>
  );
};

export default Toast;
