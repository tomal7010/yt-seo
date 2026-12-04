import { createSlice, createAsyncThunk, type PayloadAction } from '@reduxjs/toolkit';
import type { AuthSessionUser, SubscriptionPlan, AssignedServiceInfo, AssignedApiSummary } from '@/types';
import {
  verifyToken,
  verifySessionWithServer,
  getStoredSession,
  persistSession,
  clearStoredSession,
  isValidSessionProof,
  calculateDaysRemaining,
  fetchUserPermissions,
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
  hasYoutubeAccess: boolean;
  hasGeminiAccess: boolean;
  assignedApis: AssignedApiSummary[];
  allowedApis: string[];
  assignedServices: AssignedServiceInfo[];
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
  hasYoutubeAccess: false,
  hasGeminiAccess: false,
  assignedApis: [],
  allowedApis: [],
  assignedServices: [],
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
  { state: { auth: AuthState }; rejectValue: { message: string; expired?: boolean; revoked?: boolean } }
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
      revoked: !result.expired,
    });
  }

  const updatedUser: AuthSessionUser = result.user || currentUser;
  persistSession(updatedUser);
  return updatedUser;
});

/**
 * Async Thunk: Hydrate Auth State on Client Mount instantaneously from cryptographic local session.
 * Never blocks UI behind a slow MongoDB round-trip; runs background verification asynchronously.
 */
export const hydrateAuthThunk = createAsyncThunk<
  AuthSessionUser | null,
  void,
  { state: { auth: AuthState }; rejectValue: { message: string; expired?: boolean } }
>('auth/hydrateAuth', async (_, { getState, dispatch, rejectWithValue }) => {
  if (typeof window === 'undefined') {
    return null;
  }

  const existing = getState().auth;
  if (existing.isHydrated && existing.isAuthenticated && isValidSessionProof(existing.user)) {
    return existing.user;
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

  // Live recalculate days remaining on a shallow copy
  const hydratedSession: AuthSessionUser = {
    ...session,
    daysRemaining: calculateDaysRemaining(session.expiresAt),
  };

  // Trigger non-blocking server verification in background
  void dispatch(verifySessionThunk());

  return hydratedSession;
});

/**
 * Async Thunk: Live refresh user API permissions and assigned services from /api/user/permissions
 */
export const fetchUserPermissionsThunk = createAsyncThunk<
  {
    hasYoutubeAccess: boolean;
    hasGeminiAccess: boolean;
    activeCount: number;
    assignedApis: AssignedApiSummary[];
    allowedApis: string[];
    assignedServices: AssignedServiceInfo[];
  },
  { force?: boolean } | void,
  { state: { auth: AuthState } }
>('auth/fetchUserPermissions', async (arg, { getState }) => {
  const currentUser = getState().auth.user || getStoredSession();
  const force = Boolean(arg && typeof arg === 'object' && arg.force);
  const permissions = await fetchUserPermissions(currentUser, force);
  if (currentUser) {
    const updatedSession: AuthSessionUser = {
      ...currentUser,
      hasYoutubeAccess: permissions.hasYoutubeAccess,
      hasGeminiAccess: permissions.hasGeminiAccess,
      assignedApis: permissions.assignedApis,
      allowedApis: permissions.allowedApis,
      assignedServices: permissions.assignedServices,
    };
    persistSession(updatedSession);
  }
  return permissions;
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
      state.hasYoutubeAccess = false;
      state.hasGeminiAccess = false;
      state.assignedApis = [];
      state.allowedApis = [];
      state.assignedServices = [];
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
      state.hasYoutubeAccess = Boolean(action.payload.hasYoutubeAccess);
      state.hasGeminiAccess = Boolean(action.payload.hasGeminiAccess);
      state.assignedApis = action.payload.assignedApis || [];
      state.allowedApis = action.payload.allowedApis || [];
      state.assignedServices = action.payload.assignedServices || [];
      state.error = null;
      state.expiredNotice = null;
      state.isHydrated = true;
    });
    builder.addCase(verifyTokenThunk.rejected, (state, action) => {
      state.loading = false;
      state.user = null;
      state.isAuthenticated = false;
      state.hasYoutubeAccess = false;
      state.hasGeminiAccess = false;
      state.assignedApis = [];
      state.allowedApis = [];
      state.assignedServices = [];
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
      state.hasYoutubeAccess = action.payload.hasYoutubeAccess ?? state.hasYoutubeAccess;
      state.hasGeminiAccess = action.payload.hasGeminiAccess ?? state.hasGeminiAccess;
      state.assignedApis = action.payload.assignedApis || state.assignedApis;
      state.allowedApis = action.payload.allowedApis || state.allowedApis;
      state.assignedServices = action.payload.assignedServices || state.assignedServices;
      state.error = null;
    });
    builder.addCase(verifySessionThunk.rejected, (state, action) => {
      if (action.payload?.expired || action.payload?.revoked) {
        state.user = null;
        state.isAuthenticated = false;
        state.plan = null;
        state.expiresAt = null;
        state.daysRemaining = 0;
        state.hasYoutubeAccess = false;
        state.hasGeminiAccess = false;
        state.assignedApis = [];
        state.allowedApis = [];
        state.assignedServices = [];
        state.expiredNotice = action.payload.message;
      }
    });

    // 3. hydrateAuthThunk
    builder.addCase(hydrateAuthThunk.pending, (state) => {
      if (!state.isHydrated) {
        state.loading = true;
      }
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
        state.hasYoutubeAccess = Boolean(action.payload.hasYoutubeAccess);
        state.hasGeminiAccess = Boolean(action.payload.hasGeminiAccess);
        state.assignedApis = action.payload.assignedApis || [];
        state.allowedApis = action.payload.allowedApis || [];
        state.assignedServices = action.payload.assignedServices || [];
      } else {
        state.user = null;
        state.isAuthenticated = false;
        state.hasYoutubeAccess = false;
        state.hasGeminiAccess = false;
        state.assignedApis = [];
        state.allowedApis = [];
        state.assignedServices = [];
      }
    });
    builder.addCase(hydrateAuthThunk.rejected, (state, action) => {
      state.loading = false;
      state.isHydrated = true;
      state.user = null;
      state.isAuthenticated = false;
      state.hasYoutubeAccess = false;
      state.hasGeminiAccess = false;
      state.assignedApis = [];
      state.allowedApis = [];
      state.assignedServices = [];
      if (action.payload?.expired) {
        state.expiredNotice = action.payload.message;
      }
    });

    // 4. fetchUserPermissionsThunk
    builder.addCase(fetchUserPermissionsThunk.fulfilled, (state, action) => {
      state.hasYoutubeAccess = action.payload.hasYoutubeAccess;
      state.hasGeminiAccess = action.payload.hasGeminiAccess;
      state.assignedApis = action.payload.assignedApis;
      state.allowedApis = action.payload.allowedApis;
      state.assignedServices = action.payload.assignedServices;
      if (state.user) {
        state.user.hasYoutubeAccess = action.payload.hasYoutubeAccess;
        state.user.hasGeminiAccess = action.payload.hasGeminiAccess;
        state.user.assignedApis = action.payload.assignedApis;
        state.user.allowedApis = action.payload.allowedApis;
        state.user.assignedServices = action.payload.assignedServices;
      }
    });
  },
});

export const { logout, clearExpiredNotice, updateDaysRemaining, setAuthLoading } =
  authSlice.actions;

export default authSlice.reducer;
