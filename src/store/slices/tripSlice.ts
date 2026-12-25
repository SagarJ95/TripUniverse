import { createAsyncThunk, createSlice, PayloadAction } from '@reduxjs/toolkit';
import { calculateDaysBetween, type ArtworkKey } from '../../data/travelCatalog';
import { isJwtExpired, isJwtFormat, logout, normalizeToken } from './authSlice';
import { showToast } from './uiSlice';
import {
  SaveTripAuthError,
  compactPlanForStorage,
  saveTripToServer,
} from '../../services/saveTripApi';
import {
  ApiMyTripRecord,
  MyTripsAuthError,
  NormalizedTripDetailsResult,
  fetchMyTripsFromServer,
  fetchTripDetailsById,
} from '../../services/myTripsApi';
import { extractPlanData } from '../../utils/planData';

const TRAVEL_PLAN_API_URL = 'https://travel-trip-site.onrender.com/api/ai/travel/plan';

export interface TripRecord {
  id: string;
  title: string;
  fromCity: string;
  toCity: string;
  fromDate: string;
  toDate: string;
  days: number;
  budget: number;
  travelers: number;
  status: 'Active' | 'Upcoming' | 'Completed';
  artwork: ArtworkKey;
}

export interface PlanTripApiPayload {
  fromCity: string;
  toCity: string;
  fromDate: string;
  toDate: string;
  budget: number;
  travelers: number;
}

export interface PlanFormState {
  fromCity: string;
  toCity: string;
  fromDate: string;
  toDate: string;
  budget: string;
  travelers: string;
}

export const EMPTY_PLAN_FORM: PlanFormState = {
  fromCity: '',
  toCity: '',
  fromDate: '',
  toDate: '',
  budget: '',
  travelers: '1',
};

export interface SavedTripPlan {
  id: string;
  serverId?: string | number;
  syncedRemote: boolean;
  savedAt: string;
  title: string;
  fromCity: string;
  toCity: string;
  startDate: string;
  endDate: string;
  days: number;
  budget: number;
  travelers: number;
  artwork: ArtworkKey;
  status?: '0' | '2';
  planResponse: Record<string, unknown>;
}

export interface TripState {
  activeTripId: string;
  trips: TripRecord[];
  remoteTrips: ApiMyTripRecord[];
  remoteTripsLoading: boolean;
  remoteTripsError: string | null;
  remoteTripsLoaded: boolean;
  tripDetailsLoadingId: string | number | null;
  savedPlans: SavedTripPlan[];
  saveLoading: boolean;
  saveError: string | null;
  planForm: PlanFormState;
  planLoading: boolean;
  planError: string | null;
  planResponse: Record<string, unknown> | null;
  lastPlannedAt: string | null;
  lastSavedPlannedAt: string | null;
  openedFromMyTrips: boolean;
  tripStatusOverrides: Record<string, '0' | '2'>;
}

const initialState: TripState = {
  activeTripId: 'trip-delhi',
  trips: [
    {
      id: 'trip-delhi',
      title: 'New Delhi Trip',
      fromCity: 'Mumbai',
      toCity: 'New Delhi',
      fromDate: '2026-10-12',
      toDate: '2026-10-15',
      days: 3,
      budget: 68500,
      travelers: 2,
      status: 'Active',
      artwork: 'india-gate',
    },
    {
      id: 'trip-paris',
      title: 'Delhi to Paris',
      fromCity: 'New Delhi',
      toCity: 'Paris',
      fromDate: '2026-10-15',
      toDate: '2026-10-20',
      days: 5,
      budget: 185000,
      travelers: 2,
      status: 'Upcoming',
      artwork: 'paris',
    },
    {
      id: 'trip-goa',
      title: 'Mumbai to Goa',
      fromCity: 'Mumbai',
      toCity: 'Goa',
      fromDate: '2026-10-24',
      toDate: '2026-10-29',
      days: 5,
      budget: 42000,
      travelers: 2,
      status: 'Upcoming',
      artwork: 'goa',
    },
  ],
  remoteTrips: [],
  remoteTripsLoading: false,
  remoteTripsError: null,
  remoteTripsLoaded: false,
  tripDetailsLoadingId: null,
  savedPlans: [],
  saveLoading: false,
  saveError: null,
  planForm: { ...EMPTY_PLAN_FORM },
  planLoading: false,
  planError: null,
  planResponse: null,
  lastPlannedAt: null,
  lastSavedPlannedAt: null,
  openedFromMyTrips: false,
  tripStatusOverrides: {},
};

export function artworkForCity(city: string): ArtworkKey {
  const lower = city.toLowerCase();
  if (lower.includes('paris')) return 'paris';
  if (lower.includes('goa')) return 'goa';
  if (lower.includes('dubai')) return 'skyline';
  if (lower.includes('jaipur')) return 'desert';
  if (lower.includes('mumbai')) return 'beach';
  return 'india-gate';
}

function extractErrorMessage(data: unknown, fallback: string): string {
  if (!data || typeof data !== 'object') return fallback;
  const obj = data as Record<string, unknown>;
  if (Array.isArray(obj.errors) && obj.errors.length > 0) {
    const details = obj.errors
      .map((e) => {
        if (typeof e === 'string') return e;
        if (e && typeof e === 'object') {
          const item = e as Record<string, unknown>;
          const field = typeof item.field === 'string' ? item.field : '';
          const msg = typeof item.message === 'string' ? item.message : '';
          return field && msg ? `${field}: ${msg}` : msg || field;
        }
        return '';
      })
      .filter(Boolean)
      .join(', ');
    if (details) return details;
  }
  if (typeof obj.message === 'string' && obj.message.trim()) return obj.message;
  if (typeof obj.error === 'string' && obj.error.trim()) return obj.error;
  if (typeof obj.detail === 'string' && obj.detail.trim()) return obj.detail;
  return fallback;
}

export const planTripApi = createAsyncThunk<
  { request: PlanTripApiPayload & { days: number }; response: Record<string, unknown> },
  PlanTripApiPayload,
  { state: { auth: { token: string | null } }; rejectValue: string }
>('trips/planTripApi', async (payload, { getState, dispatch, rejectWithValue }) => {
  const cleanToken = normalizeToken(getState().auth.token);
  if (!cleanToken || !isJwtFormat(cleanToken) || isJwtExpired(cleanToken)) {
    dispatch(logout());
    dispatch(showToast({ message: 'Session expired. Please log in again.', tone: 'warning' }));
    return rejectWithValue('Session expired. Please log in again.');
  }

  const days = calculateDaysBetween(payload.fromDate, payload.toDate);
  const requestBody = {
    from: payload.fromCity,
    to: payload.toCity,
    budget: Number(payload.budget),
    startDate: payload.fromDate,
    endDate: payload.toDate,
    days,
    travelers: String(payload.travelers),
  };

  try {
    const res = await fetch(TRAVEL_PLAN_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
        Authorization: `Bearer ${cleanToken}`,
      },
      body: JSON.stringify(requestBody),
    });

    let data: Record<string, unknown> = {};
    try {
      data = (await res.json()) as Record<string, unknown>;
    } catch {
      data = {};
    }

    if (!res.ok || data.success === false || data.status === false) {
      const serverMsg = extractErrorMessage(
        data,
        res.status === 401 || res.status === 403
          ? 'Session expired or unauthorized. Please log in again.'
          : `Trip planning failed (${res.status || 'Error'}). Please try again.`,
      );
      const isJwtError =
        res.status === 401 ||
        res.status === 403 ||
        /jwt|token|expir|unauthori[sz]ed/i.test(serverMsg);
      if (isJwtError) {
        dispatch(logout());
        dispatch(showToast({ message: 'Session expired. Please log in again.', tone: 'warning' }));
        return rejectWithValue('Session expired or invalid token. Please log in again.');
      }
      return rejectWithValue(serverMsg);
    }

    return {
      request: { ...payload, days },
      response: data,
    };
  } catch (err) {
    const message =
      err instanceof Error ? err.message : 'Unable to reach travel planning server.';
    return rejectWithValue(message);
  }
});

export const saveTripPlan = createAsyncThunk<
  SavedTripPlan,
  void,
  { state: { auth: { token: string | null }; trips: TripState }; rejectValue: string }
>('trips/saveTripPlan', async (_, { getState, dispatch, rejectWithValue }) => {
  const { planResponse, planForm } = getState().trips;
  const token = getState().auth.token;
  if (!planResponse) {
    return rejectWithValue('No trip plan data to save yet.');
  }

  try {
    const remoteResult = await saveTripToServer(planResponse, token, planForm);
    const parsed = extractPlanData(planResponse);
    const info = parsed?.planInfo;
    const fromCity = info?.from || planForm.fromCity || 'Origin';
    const toCity = info?.to || planForm.toCity || 'Destination';
    const startDate = info?.startDate || planForm.fromDate || '';
    const endDate = info?.endDate || planForm.toDate || '';
    const days = info?.days || parsed?.budget?.days || calculateDaysBetween(startDate, endDate);
    const budget = info?.budget || parsed?.budget?.totalBudget || Number(planForm.budget) || 0;
    const travelers = parsed?.budget?.travelers || Number(planForm.travelers) || 1;

    return {
      id: `saved-plan-${Date.now()}`,
      serverId: remoteResult.serverId,
      syncedRemote: remoteResult.syncedRemote,
      savedAt: new Date().toISOString(),
      title: `${fromCity} to ${toCity}`,
      fromCity,
      toCity,
      startDate,
      endDate,
      days,
      budget,
      travelers,
      artwork: artworkForCity(toCity),
      planResponse: compactPlanForStorage(planResponse, 220),
    };
  } catch (err) {
    if (err instanceof SaveTripAuthError) {
      dispatch(logout());
      dispatch(showToast({ message: 'Session expired. Please log in again.', tone: 'warning' }));
    }
    const msg = err instanceof Error ? err.message : 'Unable to save trip plan.';
    return rejectWithValue(msg);
  }
});

export const fetchMyTrips = createAsyncThunk<
  ApiMyTripRecord[],
  void,
  { state: { auth: { token: string | null } }; rejectValue: string }
>('trips/fetchMyTrips', async (_, { getState, dispatch, rejectWithValue }) => {
  const token = getState().auth.token;
  try {
    return await fetchMyTripsFromServer(token);
  } catch (err) {
    if (err instanceof MyTripsAuthError) {
      dispatch(logout());
      dispatch(showToast({ message: 'Session expired. Please log in again.', tone: 'warning' }));
    }
    const msg = err instanceof Error ? err.message : 'Unable to fetch trips right now.';
    return rejectWithValue(msg);
  }
});

export const fetchTripDetails = createAsyncThunk<
  NormalizedTripDetailsResult,
  { id: string | number; fallbackTrip?: ApiMyTripRecord },
  { state: { auth: { token: string | null } }; rejectValue: string }
>('trips/fetchTripDetails', async ({ id, fallbackTrip }, { getState, dispatch, rejectWithValue }) => {
  const token = getState().auth.token;
  try {
    return await fetchTripDetailsById(id, token, fallbackTrip);
  } catch (err) {
    if (err instanceof MyTripsAuthError) {
      dispatch(logout());
      dispatch(showToast({ message: 'Session expired. Please log in again.', tone: 'warning' }));
    }
    const msg = err instanceof Error ? err.message : 'Unable to load trip details.';
    return rejectWithValue(msg);
  }
});

const tripSlice = createSlice({
  name: 'trips',
  initialState,
  reducers: {
    clearPlanError: (state) => {
      state.planError = null;
    },
    updatePlanForm: (state, action: PayloadAction<Partial<PlanFormState>>) => {
      state.planForm = { ...state.planForm, ...action.payload };
    },
    resetPlanForm: (state) => {
      state.planForm = { ...EMPTY_PLAN_FORM };
    },
    clearPlanSession: (state) => {
      state.planForm = { ...EMPTY_PLAN_FORM };
      state.planResponse = null;
      state.planError = null;
      state.saveError = null;
      state.lastPlannedAt = null;
      state.lastSavedPlannedAt = null;
      state.openedFromMyTrips = false;
    },
    loadSavedPlan: (state, action: PayloadAction<string>) => {
      const target = state.savedPlans.find((s) => s.id === action.payload);
      if (!target) return;
      state.planResponse = target.planResponse;
      state.planError = null;
      state.planLoading = false;
      state.lastPlannedAt = target.savedAt;
      state.lastSavedPlannedAt = target.savedAt;
      state.openedFromMyTrips = false;
      state.planForm = {
        fromCity: target.fromCity,
        toCity: target.toCity,
        fromDate: target.startDate,
        toDate: target.endDate,
        budget: String(target.budget || ''),
        travelers: String(target.travelers || 1),
      };
    },
    deleteSavedPlan: (state, action: PayloadAction<string>) => {
      state.savedPlans = state.savedPlans.filter((s) => s.id !== action.payload);
    },
    setRemoteTripStatus: (
      state,
      action: PayloadAction<{ key: string; status: '0' | '2' }>,
    ) => {
      state.tripStatusOverrides = {
        ...state.tripStatusOverrides,
        [action.payload.key]: action.payload.status,
      };
    },
    setSavedPlanStatus: (
      state,
      action: PayloadAction<{ id: string; status: '0' | '2' }>,
    ) => {
      const target = state.savedPlans.find((s) => s.id === action.payload.id);
      if (target) {
        target.status = action.payload.status;
      }
    },
    createTrip: (
      state,
      action: PayloadAction<{
        fromCity: string;
        toCity: string;
        fromDate: string;
        toDate: string;
        budget: number;
        travelers: number;
      }>,
    ) => {
      const { fromCity, toCity, fromDate, toDate, budget, travelers } = action.payload;
      const days = calculateDaysBetween(fromDate, toDate);
      const id = `trip-${Date.now()}`;
      state.trips.forEach((t) => {
        if (t.status === 'Active') t.status = 'Upcoming';
      });
      state.trips.unshift({
        id,
        title: `${fromCity} to ${toCity}`,
        fromCity,
        toCity,
        fromDate,
        toDate,
        days,
        budget,
        travelers,
        status: 'Active',
        artwork: artworkForCity(toCity),
      });
      state.activeTripId = id;
    },
    selectActiveTrip: (state, action: PayloadAction<string>) => {
      state.activeTripId = action.payload;
      state.trips.forEach((t) => {
        if (t.id === action.payload) t.status = 'Active';
        else if (t.status === 'Active') t.status = 'Upcoming';
      });
    },
    deleteTrip: (state, action: PayloadAction<string>) => {
      if (state.trips.length <= 1) return;
      state.trips = state.trips.filter((t) => t.id !== action.payload);
      if (state.activeTripId === action.payload && state.trips[0]) {
        state.activeTripId = state.trips[0].id;
        state.trips[0].status = 'Active';
      }
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(planTripApi.pending, (state) => {
        state.planLoading = true;
        state.planError = null;
      })
      .addCase(planTripApi.fulfilled, (state, action) => {
        const { fromCity, toCity, fromDate, toDate, budget, travelers, days } =
          action.payload.request;
        state.planLoading = false;
        state.planError = null;
        state.planResponse = action.payload.response;
        state.lastPlannedAt = new Date().toISOString();
        state.openedFromMyTrips = false;

        const id = `trip-${Date.now()}`;
        state.trips.forEach((t) => {
          if (t.status === 'Active') t.status = 'Upcoming';
        });
        state.trips.unshift({
          id,
          title: `${fromCity} to ${toCity}`,
          fromCity,
          toCity,
          fromDate,
          toDate,
          days,
          budget,
          travelers,
          status: 'Active',
          artwork: artworkForCity(toCity),
        });
        state.activeTripId = id;
      })
      .addCase(planTripApi.rejected, (state, action) => {
        state.planLoading = false;
        state.planError = action.payload ?? 'Could not generate trip plan.';
      })
      .addCase(saveTripPlan.pending, (state) => {
        state.saveLoading = true;
        state.saveError = null;
      })
      .addCase(saveTripPlan.fulfilled, (state, action) => {
        state.saveLoading = false;
        state.saveError = null;
        state.lastSavedPlannedAt = state.lastPlannedAt ?? action.payload.savedAt;
        state.remoteTripsLoaded = false;
        state.savedPlans.unshift(action.payload);
        // Keep most recent 10 saved full API snapshots to stay well within storage limits
        if (state.savedPlans.length > 10) {
          state.savedPlans = state.savedPlans.slice(0, 10);
        }
      })
      .addCase(saveTripPlan.rejected, (state, action) => {
        state.saveLoading = false;
        state.saveError = action.payload ?? 'Could not save trip plan.';
      })
      .addCase(fetchMyTrips.pending, (state) => {
        state.remoteTripsLoading = true;
        state.remoteTripsError = null;
      })
      .addCase(fetchMyTrips.fulfilled, (state, action) => {
        state.remoteTripsLoading = false;
        state.remoteTripsError = null;
        state.remoteTrips = action.payload;
        state.remoteTripsLoaded = true;
      })
      .addCase(fetchMyTrips.rejected, (state, action) => {
        state.remoteTripsLoading = false;
        state.remoteTripsError = action.payload ?? 'Failed to load trips.';
        state.remoteTripsLoaded = true;
      })
      .addCase(fetchTripDetails.pending, (state, action) => {
        state.tripDetailsLoadingId = action.meta.arg.id;
        state.planError = null;
      })
      .addCase(fetchTripDetails.fulfilled, (state, action) => {
        const now = new Date().toISOString();
        state.tripDetailsLoadingId = null;
        state.planLoading = false;
        state.planError = null;
        state.planResponse = action.payload.planResponse;
        state.planForm = action.payload.planForm;
        state.lastPlannedAt = now;
        state.lastSavedPlannedAt = now;
        state.openedFromMyTrips = true;
      })
      .addCase(fetchTripDetails.rejected, (state, action) => {
        state.tripDetailsLoadingId = null;
        state.planError = action.payload ?? 'Failed to load trip details.';
      });
  },
});

export const {
  clearPlanError,
  updatePlanForm,
  resetPlanForm,
  clearPlanSession,
  loadSavedPlan,
  deleteSavedPlan,
  setRemoteTripStatus,
  setSavedPlanStatus,
  createTrip,
  selectActiveTrip,
  deleteTrip,
} = tripSlice.actions;
export default tripSlice.reducer;
