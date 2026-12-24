import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface NotificationItem {
  id: string;
  title: string;
  detail: string;
  time: string;
  read: boolean;
  linkTo: string;
}

export interface ToastMessage {
  id: number;
  message: string;
  tone: 'success' | 'info' | 'warning';
  linkLabel?: string;
  linkTo?: string;
}

export interface UiState {
  hasSeenIntro: boolean;
  notifications: NotificationItem[];
  toast: ToastMessage | null;
}

const initialState: UiState = {
  hasSeenIntro: false,
  notifications: [
    {
      id: 'nt-1',
      title: 'Hotel reservation confirmed',
      detail: 'The Lodhi check-in is scheduled for 12 Oct at 2:00 PM.',
      time: '2h ago',
      read: false,
      linkTo: '/trips',
    },
    {
      id: 'nt-2',
      title: 'New Delhi forecast update',
      detail: 'Clear sunny skies expected for your morning India Gate visit.',
      time: '6h ago',
      read: false,
      linkTo: '/explore/weather',
    },
    {
      id: 'nt-3',
      title: 'Itinerary synced',
      detail: '7 stops organized across 3 days for New Delhi Trip.',
      time: 'Yesterday',
      read: true,
      linkTo: '/explore/itinerary',
    },
  ],
  toast: null,
};

const uiSlice = createSlice({
  name: 'ui',
  initialState,
  reducers: {
    showToast: (
      state,
      action: PayloadAction<{
        message: string;
        tone?: 'success' | 'info' | 'warning';
        linkLabel?: string;
        linkTo?: string;
      }>,
    ) => {
      state.toast = {
        id: Date.now(),
        message: action.payload.message,
        tone: action.payload.tone ?? 'success',
        linkLabel: action.payload.linkLabel,
        linkTo: action.payload.linkTo,
      };
    },
    clearToast: (state) => {
      state.toast = null;
    },
    addNotification: (
      state,
      action: PayloadAction<{ title: string; detail: string; linkTo: string }>,
    ) => {
      state.notifications.unshift({
        id: `nt-${Date.now()}`,
        title: action.payload.title,
        detail: action.payload.detail,
        time: 'Just now',
        read: false,
        linkTo: action.payload.linkTo,
      });
    },
    markAllNotificationsRead: (state) => {
      state.notifications.forEach((n) => {
        n.read = true;
      });
    },
    markIntroSeen: (state) => {
      state.hasSeenIntro = true;
    },
  },
});

export const {
  showToast,
  clearToast,
  addNotification,
  markAllNotificationsRead,
  markIntroSeen,
} = uiSlice.actions;
export default uiSlice.reducer;
