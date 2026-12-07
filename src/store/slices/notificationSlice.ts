import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import { logout } from './authSlice';

interface NotificationState {
  unreadCount: number;
}

const initialState: NotificationState = { unreadCount: 0 };

const notificationSlice = createSlice({
  name: 'notification',
  initialState,
  reducers: {
    setUnreadCount(state, action: PayloadAction<number>) {
      state.unreadCount = Math.max(0, action.payload);
    },
    incrementUnread(state) {
      state.unreadCount += 1;
    },
    decrementUnread(state) {
      state.unreadCount = Math.max(0, state.unreadCount - 1);
    },
    resetUnread(state) {
      state.unreadCount = 0;
    },
  },
  extraReducers: (builder) => {
    builder.addCase(logout, () => initialState);
  },
});

export const { setUnreadCount, incrementUnread, decrementUnread, resetUnread } = notificationSlice.actions;
export default notificationSlice.reducer;
