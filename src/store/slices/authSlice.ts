import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  ApiUserDetails,
  UserAuthError,
  fetchUserDetailsFromServer,
  updateUserDetailsOnServer,
} from '../../services/userApi';
import { showToast } from './uiSlice';

const API_BASE_URL = 'https://travel-trip-site.onrender.com/api/ai/user';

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
  token: string | null;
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
  token: string | null;
  message: string;
  user: Partial<UserProfile>;
}

function extractMessage(data: unknown, fallback: string): string {
  if (!data || typeof data !== 'object') return fallback;
  const obj = data as Record<string, unknown>;
  if (typeof obj.message === 'string' && obj.message.trim()) return obj.message;
  if (typeof obj.error === 'string' && obj.error.trim()) return obj.error;
  if (typeof obj.detail === 'string' && obj.detail.trim()) return obj.detail;
  if (Array.isArray(obj.errors) && obj.errors.length > 0) {
    const first = obj.errors[0];
    if (typeof first === 'string') return first;
    if (first && typeof first === 'object' && 'msg' in first) {
      return String((first as { msg: unknown }).msg);
    }
  }
  return fallback;
}

export function normalizeToken(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  let cleaned = raw.trim();
  if (!cleaned) return null;
  if (
    (cleaned.startsWith('"') && cleaned.endsWith('"')) ||
    (cleaned.startsWith("'") && cleaned.endsWith("'"))
  ) {
    cleaned = cleaned.slice(1, -1).trim();
  }
  cleaned = cleaned.replace(/^Bearer\s+/i, '').trim();
  if (!cleaned || cleaned.startsWith('session-')) return null;
  return cleaned;
}

export function isJwtFormat(token: string | null | undefined): token is string {
  if (!token || typeof token !== 'string') return false;
  const parts = token.split('.');
  return parts.length === 3 && parts.every((part) => part.length > 0 && !/\s/.test(part));
}

export function getJwtExpiryMs(token: string | null | undefined): number | null {
  if (!isJwtFormat(token)) return null;
  try {
    const payloadSegment = token.split('.')[1];
    const base64 = payloadSegment.replace(/-/g, '+').replace(/_/g, '/');
    const padded = base64 + '='.repeat((4 - (base64.length % 4)) % 4);
    const decoded = JSON.parse(atob(padded)) as Record<string, unknown>;
    if (typeof decoded.exp === 'number' && Number.isFinite(decoded.exp)) {
      return decoded.exp * 1000;
    }
    return null;
  } catch {
    return null;
  }
}

export function isJwtExpired(token: string | null | undefined): boolean {
  if (!isJwtFormat(token)) return true;
  const expiryMs = getJwtExpiryMs(token);
  if (expiryMs === null) return false;
  return Date.now() >= expiryMs;
}

function extractToken(data: Record<string, unknown>, headers?: Headers): string | null {
  const candidates: unknown[] = [];

  if (headers) {
    candidates.push(
      headers.get('authorization'),
      headers.get('x-auth-token'),
      headers.get('x-access-token'),
      headers.get('token'),
    );
  }

  // Exact known backend shape: { data: [{ id, token: { access_token, refresh_Token } }] }
  if (Array.isArray(data.data) && data.data[0] && typeof data.data[0] === 'object') {
    const first = data.data[0] as Record<string, unknown>;
    if (first.token && typeof first.token === 'object') {
      const tokenObj = first.token as Record<string, unknown>;
      candidates.push(
        tokenObj.access_token,
        tokenObj.accessToken,
        tokenObj.token,
        tokenObj.jwt,
      );
    }
    candidates.push(first.access_token, first.accessToken, first.token, first.jwt);
  }

  const preferredKeys = new Set([
    'access_token',
    'accessToken',
    'token',
    'jwt',
    'jwtToken',
    'auth_token',
    'authToken',
    'id_token',
    'idToken',
    'bearerToken',
  ]);

  const seen = new Set<unknown>();
  const walk = (node: unknown, depth: number) => {
    if (!node || depth > 5 || seen.has(node)) return;
    if (typeof node === 'object') {
      seen.add(node);
      if (Array.isArray(node)) {
        for (const item of node.slice(0, 3)) {
          walk(item, depth + 1);
        }
        return;
      }
      const obj = node as Record<string, unknown>;
      for (const [key, val] of Object.entries(obj)) {
        if (preferredKeys.has(key)) {
          if (typeof val === 'string') {
            candidates.push(val);
          } else if (val && typeof val === 'object') {
            walk(val, depth + 1);
          }
        }
      }
      for (const [key, val] of Object.entries(obj)) {
        if (!preferredKeys.has(key) && val && typeof val === 'object') {
          walk(val, depth + 1);
        }
      }
    }
  };
  walk(data, 0);

  const normalized = candidates
    .map((val) => normalizeToken(val))
    .filter((val): val is string => Boolean(val));

  const jwtMatch = normalized.find((val) => isJwtFormat(val));
  if (jwtMatch) return jwtMatch;

  return normalized[0] ?? null;
}

function extractUser(
  data: Record<string, unknown>,
  fallback: Partial<UserProfile>,
): Partial<UserProfile> {
  const nestedData = Array.isArray(data.data)
    ? data.data[0] && typeof data.data[0] === 'object'
      ? (data.data[0] as Record<string, unknown>)
      : null
    : data.data && typeof data.data === 'object'
      ? (data.data as Record<string, unknown>)
      : null;
  const userObj =
    data.user && typeof data.user === 'object'
      ? (data.user as Record<string, unknown>)
      : nestedData?.user && typeof nestedData.user === 'object'
        ? (nestedData.user as Record<string, unknown>)
        : nestedData ?? data;

  const firstName =
    typeof userObj.first_name === 'string'
      ? userObj.first_name
      : typeof userObj.firstName === 'string'
        ? userObj.firstName
        : fallback.firstName;
  const lastName =
    typeof userObj.last_name === 'string'
      ? userObj.last_name
      : typeof userObj.lastName === 'string'
        ? userObj.lastName
        : fallback.lastName;
  const email = typeof userObj.email === 'string' ? userObj.email : fallback.email;
  const mobile =
    typeof userObj.mobile === 'string' || typeof userObj.mobile === 'number'
      ? String(userObj.mobile)
      : fallback.mobile;
  const id =
    typeof userObj.id === 'string' || typeof userObj.id === 'number'
      ? userObj.id
      : typeof userObj._id === 'string'
        ? userObj._id
        : undefined;

  return {
    id,
    firstName: firstName || 'Traveler',
    lastName: lastName || '',
    email: email || '',
    mobile: mobile || '',
    countryCode: fallback.countryCode || '+91',
  };
}

function isLogicalFailure(data: Record<string, unknown>): boolean {
  if (data.success === false) return true;
  if (data.status === false) return true;
  if (typeof data.status === 'string' && data.status.toLowerCase() === 'error') return true;
  return false;
}

export const signupUser = createAsyncThunk<
  NormalizedAuthResult,
  SignupPayload,
  { rejectValue: string }
>('auth/signupUser', async (payload, { rejectWithValue }) => {
  try {
    const response = await fetch(`${API_BASE_URL}/signup`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        first_name: payload.first_name.trim(),
        last_name: payload.last_name.trim(),
        email: payload.email.trim(),
        mobile: payload.mobile.trim(),
        password: payload.password,
        confirm_password: payload.confirm_password,
      }),
    });

    let data: Record<string, unknown> = {};
    try {
      data = (await response.json()) as Record<string, unknown>;
    } catch {
      data = {};
    }

    if (!response.ok || isLogicalFailure(data)) {
      return rejectWithValue(
        extractMessage(data, `Signup failed (${response.status || 'Error'}). Please check your details.`),
      );
    }

    const token = extractToken(data, response.headers);
    const validToken = isJwtFormat(token) ? token : null;
    const user = extractUser(data, {
      firstName: payload.first_name.trim(),
      lastName: payload.last_name.trim(),
      email: payload.email.trim(),
      mobile: payload.mobile.trim(),
      countryCode: payload.countryCode || '+91',
    });

    return {
      token: validToken,
      message: extractMessage(data, 'Account created successfully.'),
      user,
    };
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : 'Unable to reach signup server. Please try again.';
    return rejectWithValue(message);
  }
});

export const loginUser = createAsyncThunk<
  NormalizedAuthResult,
  LoginPayload,
  { rejectValue: string }
>('auth/loginUser', async (payload, { rejectWithValue }) => {
  try {
    const response = await fetch(`${API_BASE_URL}/login`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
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

    if (!response.ok || isLogicalFailure(data)) {
      return rejectWithValue(
        extractMessage(data, 'Invalid email or password.'),
      );
    }

    const token = extractToken(data, response.headers);
    const user = extractUser(data, {
      email: payload.email.trim(),
    });

    if (!token || !isJwtFormat(token)) {
      return rejectWithValue(
        'Login succeeded, but the server did not return a valid JWT token. Please try again or contact support.',
      );
    }

    return {
      token,
      message: extractMessage(data, 'Signed in successfully.'),
      user,
    };
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : 'Unable to reach login server. Please try again.';
    return rejectWithValue(message);
  }
});

export const fetchUserDetails = createAsyncThunk<
  { user: ApiUserDetails; message: string },
  void,
  { state: { auth: AuthState }; rejectValue: string }
>('auth/fetchUserDetails', async (_, { getState, dispatch, rejectWithValue }) => {
  const cleanToken = normalizeToken(getState().auth.token);
  if (!cleanToken || !isJwtFormat(cleanToken) || isJwtExpired(cleanToken)) {
    dispatch(logout());
    dispatch(showToast({ message: 'Session expired. Please log in again.', tone: 'warning' }));
    return rejectWithValue('Session expired. Please log in again.');
  }

  try {
    return await fetchUserDetailsFromServer(cleanToken);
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
  { state: { auth: AuthState }; rejectValue: string }
>('auth/updateUserDetails', async (payload, { getState, dispatch, rejectWithValue }) => {
  const cleanToken = normalizeToken(getState().auth.token);
  if (!cleanToken || !isJwtFormat(cleanToken) || isJwtExpired(cleanToken)) {
    dispatch(logout());
    dispatch(showToast({ message: 'Session expired. Please log in again.', tone: 'warning' }));
    return rejectWithValue('Session expired. Please log in again.');
  }

  try {
    return await updateUserDetailsOnServer(payload, cleanToken);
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

const initialState: AuthState = {
  isAuthenticated: false,
  token: null,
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
      state.token = null;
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
      .addCase(signupUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(signupUser.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        if (action.payload.token) {
          state.isAuthenticated = true;
          state.token = action.payload.token;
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
        state.token = null;
        state.error = action.payload ?? 'Signup failed. Please try again.';
      })
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.error = null;
        state.isAuthenticated = true;
        state.token = action.payload.token;
        state.user = {
          ...state.user,
          ...action.payload.user,
        };
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.isAuthenticated = false;
        state.token = null;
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
