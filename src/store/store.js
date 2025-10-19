import { configureStore } from '@reduxjs/toolkit';
import authSlice from './slices/authSlice';
import pitchSlice from './slices/pitchSlice';
import uiSlice from './slices/uiSlice'; 

export const store = configureStore({
  reducer: {
    auth: authSlice,
    pitch: pitchSlice,
    ui: uiSlice,
  },
});