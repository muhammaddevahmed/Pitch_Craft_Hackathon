import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  // Modal states
  modal: {
    isOpen: false,
    type: null, // 'login', 'register', 'export', etc.
    data: null
  },
  
  // Loading states for different components
  loading: {
    global: false,
    dashboard: false,
    pitchGeneration: false,
    export: false
  },
  
  // Notification system
  notification: {
    show: false,
    type: 'info', // 'success', 'error', 'warning', 'info'
    message: '',
    duration: 3000
  },
  
  // Theme and UI preferences
  theme: {
    mode: 'light', // 'light' or 'dark'
    language: 'en', // 'en' for English, 'ur' for Urdu
    fontSize: 'medium' // 'small', 'medium', 'large'
  },
  
  // Sidebar and navigation states
  sidebar: {
    isOpen: false
  },
  
  // Form states
  forms: {
    createPitch: {
      isSubmitting: false,
      errors: {}
    }
  }
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    // Modal actions
    openModal: (state, action) => {
      state.modal = {
        isOpen: true,
        type: action.payload.type,
        data: action.payload.data || null
      };
    },
    
    closeModal: (state) => {
      state.modal = {
        isOpen: false,
        type: null,
        data: null
      };
    },
    
    // Loading actions
    setGlobalLoading: (state, action) => {
      state.loading.global = action.payload;
    },
    
    setDashboardLoading: (state, action) => {
      state.loading.dashboard = action.payload;
    },
    
    setPitchGenerationLoading: (state, action) => {
      state.loading.pitchGeneration = action.payload;
    },
    
    setExportLoading: (state, action) => {
      state.loading.export = action.payload;
    },
    
    // Notification actions
    showNotification: (state, action) => {
      state.notification = {
        show: true,
        type: action.payload.type || 'info',
        message: action.payload.message,
        duration: action.payload.duration || 3000
      };
    },
    
    hideNotification: (state) => {
      state.notification = {
        ...state.notification,
        show: false
      };
    },
    
    // Theme actions
    toggleTheme: (state) => {
      state.theme.mode = state.theme.mode === 'light' ? 'dark' : 'light';
    },
    
    setLanguage: (state, action) => {
      state.theme.language = action.payload;
    },
    
    setFontSize: (state, action) => {
      state.theme.fontSize = action.payload;
    },
    
    // Sidebar actions
    toggleSidebar: (state) => {
      state.sidebar.isOpen = !state.sidebar.isOpen;
    },
    
    openSidebar: (state) => {
      state.sidebar.isOpen = true;
    },
    
    closeSidebar: (state) => {
      state.sidebar.isOpen = false;
    },
    
    // Form actions
    setFormSubmitting: (state, action) => {
      const { formName, isSubmitting } = action.payload;
      if (state.forms[formName]) {
        state.forms[formName].isSubmitting = isSubmitting;
      }
    },
    
    setFormErrors: (state, action) => {
      const { formName, errors } = action.payload;
      if (state.forms[formName]) {
        state.forms[formName].errors = errors;
      }
    },
    
    clearFormErrors: (state, action) => {
      const formName = action.payload;
      if (state.forms[formName]) {
        state.forms[formName].errors = {};
      }
    },
    
    // Reset UI state
    resetUI: (state) => {
      return {
        ...initialState,
        theme: state.theme // Keep theme preferences
      };
    }
  }
});

export const {
  openModal,
  closeModal,
  setGlobalLoading,
  setDashboardLoading,
  setPitchGenerationLoading,
  setExportLoading,
  showNotification,
  hideNotification,
  toggleTheme,
  setLanguage,
  setFontSize,
  toggleSidebar,
  openSidebar,
  closeSidebar,
  setFormSubmitting,
  setFormErrors,
  clearFormErrors,
  resetUI
} = uiSlice.actions;

export default uiSlice.reducer;