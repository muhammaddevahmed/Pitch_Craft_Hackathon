import { createSlice } from '@reduxjs/toolkit';

// Get initial state from localStorage
const getInitialState = () => {
  const savedAuth = localStorage.getItem('pitchcraft_auth');
  return savedAuth ? JSON.parse(savedAuth) : {
    user: null,
    isLoading: false,
    error: null,
  };
};

const authSlice = createSlice({
  name: 'auth',
  initialState: getInitialState(),
  reducers: {
    setUser: (state, action) => {
      state.user = action.payload;
      state.error = null;
      // Save to localStorage
      localStorage.setItem('pitchcraft_auth', JSON.stringify(state));
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
    logout: (state) => {
      state.user = null;
      state.error = null;
      // Clear localStorage on logout
      localStorage.removeItem('pitchcraft_auth');
    },
  },
});

export const { setUser, setLoading, setError, logout } = authSlice.actions;
export default authSlice.reducer;