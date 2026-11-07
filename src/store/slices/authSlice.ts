import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthSessionUser, SubscriptionPlan } from '@/types';
import {
  verifyToken,
  verifySessionWithServer,
  getStoredSession,
  persistSession,
  clearStoredSession,
  isValidSessionProof,
  calculateDaysRemaining,
} from '@/services/tokenAuth';

export interface AuthState {
  user: AuthSessionUser | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
  expiredNotice: string | null;
  plan: SubscriptionPlan | null;
  expiresAt: string | null;
  daysRemaining: number;
  isHydrated: boolean;
}

const initialState: AuthState = {
  user: null,
  isAuthenticated: false,
  loading: true,
  error: null,
  expiredNotice: null,
  plan: null,
  expiresAt: null,
  daysRemaining: 0,
  isHydrated: false,
};

/**
 * Async Thunk: Verify token directly with Next.js /api/verify-token backend (MongoDB Atlas)
 */
export const verifyTokenThunk = createAsyncThunk<
  AuthSessionUser,
  string,
  { rejectValue: { message: string; expired?: boolean } }
>('auth/verifyToken', async (token: string, { rejectWithValue }) => {
  const result = await verifyToken(token);
  if (!result.valid || !result.user) {
    return rejectWithValue({
      message: result.message || result.error || 'Token is invalid or has expired!',
      expired: Boolean(result.expired),
    });
  }

  // Persist valid cryptographically verified session
  persistSession(result.user);
  return result.user;
});

/**
 * Async Thunk: Heartbeat and Action Session Verification with MongoDB Atlas
 */
export const verifySessionThunk = createAsyncThunk<
  AuthSessionUser,
  void,
  { state: { auth: AuthState }; rejectValue: { message: string; expired?: boolean } }
>('auth/verifySession', async (_, { getState, rejectWithValue }) => {
  const currentUser = getState().auth.user || getStoredSession();

  if (!currentUser) {
    return rejectWithValue({ message: 'No active session', expired: false });
  }

  // Check local expiration first
  if (currentUser.expiresAt && new Date() >= new Date(currentUser.expiresAt)) {
    clearStoredSession();
    return rejectWithValue({ message: 'Token is invalid or has expired!', expired: true });
  }

  const result = await verifySessionWithServer(currentUser);
  if (!result.valid) {
    clearStoredSession();
    return rejectWithValue({
      message: result.message || 'Token is invalid or has expired!',
      expired: Boolean(result.expired),
    });
  }

  const updatedUser: AuthSessionUser = result.user || currentUser;
  persistSession(updatedUser);
  return updatedUser;
});

/**
 * Async Thunk: Hydrate Auth State on Client Mount (Prevents SSR / Client hydration mismatch)
 */
export const hydrateAuthThunk = createAsyncThunk<
  AuthSessionUser | null,
  void,
  { rejectValue: { message: string; expired?: boolean } }
>('auth/hydrateAuth', async (_, { rejectWithValue }) => {
  if (typeof window === 'undefined') {
    return null;
  }

  const session = getStoredSession();
  if (!session || !isValidSessionProof(session)) {
    clearStoredSession();
    return null;
  }

  // Check expiration immediately
  if (session.expiresAt && new Date() >= new Date(session.expiresAt)) {
    clearStoredSession();
    return rejectWithValue({ message: 'Token is invalid or has expired!', expired: true });
  }

  // Live recalculate days remaining
  session.daysRemaining = calculateDaysRemaining(session.expiresAt);

  // Trigger server re-check in background
  try {
    const serverCheck = await verifySessionWithServer(session);
    if (!serverCheck.valid) {
      clearStoredSession();
      return rejectWithValue({
        message: serverCheck.message || 'Token is invalid or has expired!',
        expired: Boolean(serverCheck.expired),
      });
    }
    if (serverCheck.user) {
      persistSession(serverCheck.user);
      return serverCheck.user;
    }
  } catch {
    // Retain valid cryptographic session if network hiccup
  }

  return session;
});

export const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    logout: (state, action: PayloadAction<string | undefined>) => {
      clearStoredSession();
      state.user = null;
      state.isAuthenticated = false;
      state.loading = false;
      state.plan = null;
      state.expiresAt = null;
      state.daysRemaining = 0;
      state.error = null;
      if (action.payload) {
        state.expiredNotice = action.payload;
      }
    },
    clearExpiredNotice: (state) => {
      state.expiredNotice = null;
      state.error = null;
    },
    updateDaysRemaining: (state) => {
      if (state.user?.expiresAt) {
        state.daysRemaining = calculateDaysRemaining(state.user.expiresAt);
        state.user.daysRemaining = state.daysRemaining;
      }
    },
    setAuthLoading: (state, action: PayloadAction<boolean>) => {
      state.loading = action.payload;
    },
  },
  extraReducers: (builder) => {
    // 1. verifyTokenThunk
    builder.addCase(verifyTokenThunk.pending, (state) => {
      state.loading = true;
      state.error = null;
    });
    builder.addCase(verifyTokenThunk.fulfilled, (state, action) => {
      state.loading = false;
      state.user = action.payload;
      state.isAuthenticated = true;
      state.plan = action.payload.plan;
      state.expiresAt = action.payload.expiresAt;
      state.daysRemaining = action.payload.daysRemaining;
      state.error = null;
      state.expiredNotice = null;
      state.isHydrated = true;
    });
    builder.addCase(verifyTokenThunk.rejected, (state, action) => {
      state.loading = false;
      state.user = null;
      state.isAuthenticated = false;
      state.error = action.payload?.message || 'টোকেন যাচাইকরণ ব্যর্থ হয়েছে।';
      if (action.payload?.expired) {
        state.expiredNotice = action.payload.message;
      }
    });

    // 2. verifySessionThunk
    builder.addCase(verifySessionThunk.fulfilled, (state, action) => {
      state.user = action.payload;
      state.isAuthenticated = true;
      state.plan = action.payload.plan;
      state.expiresAt = action.payload.expiresAt;
      state.daysRemaining = action.payload.daysRemaining;
      state.error = null;
    });
    builder.addCase(verifySessionThunk.rejected, (state, action) => {
      if (action.payload?.expired) {
        state.user = null;
        state.isAuthenticated = false;
        state.plan = null;
        state.expiresAt = null;
        state.daysRemaining = 0;
        state.expiredNotice = action.payload.message;
      }
    });

    // 3. hydrateAuthThunk
    builder.addCase(hydrateAuthThunk.pending, (state) => {
      state.loading = true;
    });
    builder.addCase(hydrateAuthThunk.fulfilled, (state, action) => {
      state.loading = false;
      state.isHydrated = true;
      if (action.payload) {
        state.user = action.payload;
        state.isAuthenticated = true;
        state.plan = action.payload.plan;
        state.expiresAt = action.payload.expiresAt;
        state.daysRemaining = action.payload.daysRemaining;
      } else {
        state.user = null;
        state.isAuthenticated = false;
      }
    });
    builder.addCase(hydrateAuthThunk.rejected, (state, action) => {
      state.loading = false;
      state.isHydrated = true;
      state.user = null;
      state.isAuthenticated = false;
      if (action.payload?.expired) {
        state.expiredNotice = action.payload.message;
      }
    });
  },
});

export const { logout, clearExpiredNotice, updateDaysRemaining, setAuthLoading } =
  authSlice.actions;

export default authSlice.reducer;
