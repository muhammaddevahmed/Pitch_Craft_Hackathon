import { store } from '../store/store';
import { showNotification } from '../store/slices/uiSlice';

export const showSuccess = (message, duration = 3000) => {
  store.dispatch(showNotification({
    type: 'success',
    message,
    duration
  }));
};

export const showError = (message, duration = 5000) => {
  store.dispatch(showNotification({
    type: 'error',
    message,
    duration
  }));
};

export const showWarning = (message, duration = 4000) => {
  store.dispatch(showNotification({
    type: 'warning',
    message,
    duration
  }));
};

export const showInfo = (message, duration = 3000) => {
  store.dispatch(showNotification({
    type: 'info',
    message,
    duration
  }));
};

// Common notification messages
export const NOTIFICATION_MESSAGES = {
  PITCH_SAVED: 'Pitch saved successfully!',
  PITCH_UPDATED: 'Pitch updated successfully!',
  PITCH_DELETED: 'Pitch deleted successfully!',
  PITCH_REGENERATED: 'Pitch regenerated successfully!',
  LOGIN_SUCCESS: 'Welcome back!',
  LOGOUT_SUCCESS: 'Logged out successfully!',
  REGISTER_SUCCESS: 'Account created successfully!',
  EXPORT_SUCCESS: 'Pitch exported successfully!',
  ERROR_GENERIC: 'Something went wrong. Please try again.',
  ERROR_NETWORK: 'Network error. Please check your connection.',
  ERROR_AUTH: 'Authentication failed. Please check your credentials.',
  ERROR_PITCH_GENERATION: 'Failed to generate pitch. Please try again.'
};