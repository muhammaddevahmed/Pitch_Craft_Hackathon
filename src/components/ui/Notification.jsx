import React, { useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { hideNotification } from '../../store/slices/uiSlice';
import './Notification.css';

const Notification = () => {
  const { notification } = useSelector((state) => state.ui);
  const dispatch = useDispatch();

  useEffect(() => {
    if (notification.show) {
      const timer = setTimeout(() => {
        dispatch(hideNotification());
      }, notification.duration);

      return () => clearTimeout(timer);
    }
  }, [notification.show, notification.duration, dispatch]);

  if (!notification.show) return null;

  const getNotificationIcon = () => {
    switch (notification.type) {
      case 'success':
        return '✅';
      case 'error':
        return '❌';
      case 'warning':
        return '⚠️';
      case 'info':
        return 'ℹ️';
      default:
        return '💡';
    }
  };

  const handleClose = () => {
    dispatch(hideNotification());
  };

  return (
    <div className={`notification notification-${notification.type}`}>
      <div className="notification-content">
        <span className="notification-icon">
          {getNotificationIcon()}
        </span>
        <span className="notification-message">
          {notification.message}
        </span>
        <button 
          className="notification-close"
          onClick={handleClose}
        >
          ×
        </button>
      </div>
    </div>
  );
};

export default Notification;