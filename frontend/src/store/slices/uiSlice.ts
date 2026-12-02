import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type ToastVariant = 'success' | 'error' | 'info';

export interface ToastMessage {
  id: string;
  message: string;
  variant: ToastVariant;
}

interface UiState {
  darkMode: boolean;
  sidebarOpen: boolean;
  toasts: ToastMessage[];
}

const getInitialDarkMode = (): boolean => {
  if (typeof window === 'undefined') {
    return false;
  }
  const stored = window.localStorage.getItem('ledgerflow-theme');
  if (stored === 'dark') {
    return true;
  }
  if (stored === 'light') {
    return false;
  }
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
};

const initialState: UiState = {
  darkMode: getInitialDarkMode(),
  sidebarOpen: false,
  toasts: [],
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    toggleDarkMode(state) {
      state.darkMode = !state.darkMode;
    },
    setSidebarOpen(state, action: PayloadAction<boolean>) {
      state.sidebarOpen = action.payload;
    },
    addToast(
      state,
      action: PayloadAction<{ message: string; variant: ToastVariant }>
    ) {
      const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      state.toasts.push({
        id,
        message: action.payload.message,
        variant: action.payload.variant,
      });
    },
    dismissToast(state, action: PayloadAction<string>) {
      state.toasts = state.toasts.filter((toast) => toast.id !== action.payload);
    },
  },
});

export const { toggleDarkMode, setSidebarOpen, addToast, dismissToast } =
  uiSlice.actions;

export default uiSlice.reducer;
