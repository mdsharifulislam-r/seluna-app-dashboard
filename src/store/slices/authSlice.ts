import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { AdminProfile, Role } from '@/api/types';

export interface AuthState {
  token: string | null;
  role: Role | null;
  user: AdminProfile | null;
}

const STORAGE_KEY = 'seluna.auth';

export function loadAuthState(): AuthState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as AuthState;
      if (parsed?.token) return { token: parsed.token, role: parsed.role ?? null, user: parsed.user ?? null };
    }
  } catch {
    /* ignore corrupted storage */
  }
  return { token: null, role: null, user: null };
}

export function persistAuthState(state: AuthState) {
  try {
    if (state.token) localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    else localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* storage unavailable */
  }
}

export const ADMIN_ROLES: Role[] = ['ADMIN', 'SUPER_ADMIN'];

const authSlice = createSlice({
  name: 'auth',
  initialState: loadAuthState,
  reducers: {
    setCredentials(state, action: PayloadAction<{ token: string; role: Role }>) {
      state.token = action.payload.token;
      state.role = action.payload.role;
    },
    setUser(state, action: PayloadAction<AdminProfile | null>) {
      state.user = action.payload;
      if (action.payload?.role) state.role = action.payload.role;
    },
    logout(state) {
      state.token = null;
      state.role = null;
      state.user = null;
    },
  },
});

export const { setCredentials, setUser, logout } = authSlice.actions;
export default authSlice.reducer;
