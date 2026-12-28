import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  ApiUserDetails,
  UserAuthError,
  fetchUserDetailsFromServer,
  updateUserDetailsOnServer,
} from '../../services/userApi';
import { showToast } from './uiSlice';

export const CSRF_HEADER = { 'X-Requested-With': 'TripUniverse' };

export interface UserProfile {
  id?: string | number;
  firstName: string;
  lastName: string;
  mobile: string;
  countryCode: string;
  email: string;
  memberSince: string;
  travelStyle: string;
}

export interface AuthState {
  isAuthenticated: boolean;
  sessionChecked: boolean;
  expiresAt: number | null;
  loading: boolean;
  error: string | null;
  profileLoading: boolean;
  profileSaving: boolean;
  profileError: string | null;
  user: UserProfile;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  first_name: string;
  last_name: string;
  email: string;
  mobile: string;
  password: string;
  confirm_password: string;
  countryCode?: string;
}

interface NormalizedAuthResult {
  hasSession: boolean;
  expiresAt: number | null;
  message: string;
  user: Partial<UserProfile>;
}

function extractMessage(data: unknown, fallback: string): string {
  if (!data || typeof data !== 'object') return fallback;
  const obj = data as Record<string, unknown>;
  if (typeof obj.message === 'string' && obj.message.trim()) return obj.message;
  if (typeof obj.error === 'string' && obj.error.trim()) return obj.error;
  if (typeof obj.detail === 'string' && obj.detail.trim()) return obj.detail;
  return fallback;
}

export const checkSession = createAsyncThunk<
  { authenticated: boolean; expiresAt: number | null },
  void
>('auth/checkSession', async () => {
  try {
    const response = await fetch('/api/auth/session', {
      method: 'GET',
      credentials: 'include',
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) {
      return { authenticated: false, expiresAt: null };
    }
    const data = (await response.json()) as { authenticated?: boolean; expiresAt?: number | null };
    return {
      authenticated: Boolean(data.authenticated),
      expiresAt: typeof data.expiresAt === 'number' ? data.expiresAt : null,
    };
  } catch {
    return { authenticated: false, expiresAt: null };
  }
});

export const logoutUser = createAsyncThunk<void, void>(
  'auth/logoutUser',
  async () => {
    try {
      await fetch('/api/auth/logout', {
        method: 'POST',
        credentials: 'include',
        headers: {
          Accept: 'application/json',
          ...CSRF_HEADER,
        },
      });
    } catch {
      // Even if the network call fails, reducer clears client auth state
    }
  },
);

export const signupUser = createAsyncThunk<
  NormalizedAuthResult,
  SignupPayload,
  { rejectValue: string }
>('auth/signupUser', async (payload, { rejectWithValue }) => {
  try {
    const response = await fetch('/api/auth/signup', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...CSRF_HEADER,
      },
      body: JSON.stringify({
        first_name: payload.first_name.trim(),
        last_name: payload.last_name.trim(),
        email: payload.email.trim(),
        mobile: payload.mobile.trim(),
        password: payload.password,
        confirm_password: payload.confirm_password,
        countryCode: payload.countryCode || '+91',
      }),
    });

    let data: Record<string, unknown> = {};
    try {
      data = (await response.json()) as Record<string, unknown>;
    } catch {
      data = {};
    }

    if (!response.ok || data.success === false) {
      return rejectWithValue(
        extractMessage(data, `Signup failed (${response.status || 'Error'}). Please check your details.`),
      );
    }

    const userObj = (data.user && typeof data.user === 'object' ? data.user : {}) as Partial<UserProfile>;

    return {
      hasSession: Boolean(data.hasSession),
      expiresAt: typeof data.expiresAt === 'number' ? data.expiresAt : null,
      message: extractMessage(data, 'Account created successfully.'),
      user: {
        ...userObj,
        firstName: userObj.firstName || payload.first_name.trim(),
        lastName: userObj.lastName || payload.last_name.trim(),
        email: userObj.email || payload.email.trim(),
        mobile: userObj.mobile || payload.mobile.trim(),
        countryCode: payload.countryCode || '+91',
      },
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach signup server. Please try again.';
    return rejectWithValue(message);
  }
});

export const loginUser = createAsyncThunk<
  NormalizedAuthResult,
  LoginPayload,
  { rejectValue: string }
>('auth/loginUser', async (payload, { rejectWithValue }) => {
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      credentials: 'include',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        ...CSRF_HEADER,
      },
      body: JSON.stringify({
        email: payload.email.trim(),
        password: payload.password,
      }),
    });

    let data: Record<string, unknown> = {};
    try {
      data = (await response.json()) as Record<string, unknown>;
    } catch {
      data = {};
    }

    if (!response.ok || data.success === false) {
      return rejectWithValue(extractMessage(data, 'Invalid email or password.'));
    }

    const userObj = (data.user && typeof data.user === 'object' ? data.user : {}) as Partial<UserProfile>;

    return {
      hasSession: true,
      expiresAt: typeof data.expiresAt === 'number' ? data.expiresAt : null,
      message: extractMessage(data, 'Signed in successfully.'),
      user: {
        ...userObj,
        email: userObj.email || payload.email.trim(),
      },
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach login server. Please try again.';
    return rejectWithValue(message);
  }
});

export const fetchUserDetails = createAsyncThunk<
  { user: ApiUserDetails; message: string },
  void,
  { rejectValue: string }
>('auth/fetchUserDetails', async (_, { dispatch, rejectWithValue }) => {
  try {
    return await fetchUserDetailsFromServer();
  } catch (err) {
    if (err instanceof UserAuthError) {
      dispatch(logout());
      dispatch(showToast({ message: 'Session expired. Please log in again.', tone: 'warning' }));
    }
    const msg = err instanceof Error ? err.message : 'Unable to fetch user details.';
    return rejectWithValue(msg);
  }
});

export const updateUserDetails = createAsyncThunk<
  { user: ApiUserDetails; message: string },
  ApiUserDetails,
  { rejectValue: string }
>('auth/updateUserDetails', async (payload, { dispatch, rejectWithValue }) => {
  try {
    return await updateUserDetailsOnServer(payload);
  } catch (err) {
    if (err instanceof UserAuthError) {
      dispatch(logout());
      dispatch(showToast({ message: 'Session expired. Please log in again.', tone: 'warning' }));
    }
    const msg = err instanceof Error ? err.message : 'Unable to update user details.';
    return rejectWithValue(msg);
  }
});

const emptyUser: UserProfile = {
  firstName: '',
  lastName: '',
  mobile: '',
  countryCode: '+91',
  email: '',
  memberSince: String(new Date().getFullYear()),
  travelStyle: 'Heritage & City Breaks',
};

export const initialState: AuthState = {
  isAuthenticated: false,
  sessionChecked: false,
  expiresAt: null,
  loading: false,
  error: null,
  profileLoading: false,
  profileSaving: false,
  profileError: null,
  user: emptyUser,
};

const authSlice = createSlice({
  name: 'auth',
  initialState,
  reducers: {
    clearAuthError: (state) => {
      state.error = null;
    },
    updateProfile: (state, action: PayloadAction<Partial<UserProfile>>) => {
      state.user = { ...state.user, ...action.payload };
    },
    logout: (state) => {
      state.isAuthenticated = false;
      state.sessionChecked = true;
      state.expiresAt = null;
      state.loading = false;
      state.error = null;
      state.profileLoading = false;
      state.profileSaving = false;
      state.profileError = null;
      state.user = emptyUser;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(checkSession.fulfilled, (state, action) => {
        state.sessionChecked = true;
        state.isAuthenticated = action.payload.authenticated;
        state.expiresAt = action.payload.authenticated ? action.payload.expiresAt : null;
        if (!action.payload.authenticated) {
          state.user = emptyUser;
        }
      })
      .addCase(checkSession.rejected, (state) => {
        state.sessionChecked = true;
        state.isAuthenticated = false;
        state.expiresAt = null;
        state.user = emptyUser;
      })
      .addCase(logoutUser.fulfilled, (state) => {
        state.isAuthenticated = false;
        state.sessionChecked = true;
        state.expiresAt = null;
        state.loading = false;
        state.error = null;
        state.profileLoading = false;
        state.profileSaving = false;
        state.profileError = null;
        state.user = emptyUser;
      })
      .addCase(signupUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.sessionChecked = true;
        if (action.payload.hasSession) {
          state.isAuthenticated = true;
          state.expiresAt = action.payload.expiresAt;
        }
        state.user = {
          ...state.user,
          ...action.payload.user,
          memberSince: String(new Date().getFullYear()),
        };
      })
      .addCase(signupUser.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.expiresAt = null;
        state.error = action.payload ?? 'Signup failed. Please try again.';
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.sessionChecked = true;
        state.isAuthenticated = true;
        state.expiresAt = action.payload.expiresAt;
        state.user = {
          ...state.user,
          ...action.payload.user,
        };
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.expiresAt = null;
        state.error = action.payload ?? 'Login failed. Please check your credentials.';
      })
      .addCase(fetchUserDetails.pending, (state) => {
        state.profileLoading = true;
        state.profileError = null;
      })
      .addCase(fetchUserDetails.fulfilled, (state, action) => {
        state.profileLoading = false;
        state.profileError = null;
        const u = action.payload.user;
        state.user = {
          ...state.user,
          firstName: u.first_name || state.user.firstName,
          lastName: u.last_name || state.user.lastName,
          email: u.email || state.user.email,
          mobile: u.mobile || state.user.mobile,
        };
      })
      .addCase(fetchUserDetails.rejected, (state, action) => {
        state.profileLoading = false;
        state.profileError = action.payload ?? 'Unable to load user details.';
      })
      .addCase(updateUserDetails.pending, (state) => {
        state.profileSaving = true;
        state.profileError = null;
      })
      .addCase(updateUserDetails.fulfilled, (state, action) => {
        state.profileSaving = false;
        state.profileError = null;
        const u = action.payload.user;
        state.user = {
          ...state.user,
          firstName: u.first_name,
          lastName: u.last_name,
          email: u.email,
          mobile: u.mobile,
        };
      })
      .addCase(updateUserDetails.rejected, (state, action) => {
        state.profileSaving = false;
        state.profileError = action.payload ?? 'Unable to update user details.';
      });
  },
});

export const { clearAuthError, updateProfile, logout } = authSlice.actions;
export default authSlice.reducer;
