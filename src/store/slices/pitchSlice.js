import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  currentPitch: null,
  savedPitches: [],
  isLoading: false,
  error: null,
};

const pitchSlice = createSlice({
  name: 'pitch',
  initialState,
  reducers: {
    setCurrentPitch: (state, action) => {
      state.currentPitch = action.payload;
    },
    setSavedPitches: (state, action) => {
      state.savedPitches = action.payload;
    },
    addSavedPitch: (state, action) => {
      state.savedPitches.push(action.payload);
    },
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
    },
  },
});

export const { setCurrentPitch, setSavedPitches, addSavedPitch, setLoading, setError } = pitchSlice.actions;
export default pitchSlice.reducer;