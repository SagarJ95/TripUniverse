import { combineReducers, configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import tripReducer, { EMPTY_PLAN_FORM } from './slices/tripSlice';
import bookingsReducer from './slices/bookingsSlice';
import itineraryReducer from './slices/itinerarySlice';
import budgetReducer from './slices/budgetSlice';
import savedReducer from './slices/savedSlice';
import locationReducer from './slices/locationSlice';
import uiReducer from './slices/uiSlice';

const STORAGE_KEY = 'lunex_travel_trip_redux_v1';

const rootReducer = combineReducers({
  auth: authReducer,
  trips: tripReducer,
  bookings: bookingsReducer,
  itinerary: itineraryReducer,
  budget: budgetReducer,
  saved: savedReducer,
  location: locationReducer,
  ui: uiReducer,
});

function loadPersistedState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      if (parsed.auth && typeof parsed.auth === 'object') {
        // Strip any legacy token immediately; session lives exclusively in the HttpOnly cookie
        const { token: _legacyToken, ...restAuth } = parsed.auth as Record<string, unknown>;
        void _legacyToken;
        parsed.auth = {
          ...restAuth,
          isAuthenticated: false,
          sessionChecked: false,
          expiresAt: null,
          loading: false,
          error: null,
          profileLoading: false,
          profileSaving: false,
          profileError: null,
        };
      }
      if (parsed.trips && typeof parsed.trips === 'object') {
        parsed.trips = {
          ...parsed.trips,
          savedPlans: Array.isArray(parsed.trips.savedPlans) ? parsed.trips.savedPlans : [],
          remoteTrips: Array.isArray(parsed.trips.remoteTrips) ? parsed.trips.remoteTrips : [],
          remoteTripsLoading: false,
          remoteTripsError: null,
          remoteTripsLoaded: false,
          tripDetailsLoadingId: null,
          saveLoading: false,
          saveError: null,
          planForm: { ...EMPTY_PLAN_FORM },
          planResponse: null,
          lastPlannedAt: null,
          lastSavedPlannedAt: null,
          openedFromMyTrips: false,
          tripStatusOverrides:
            parsed.trips.tripStatusOverrides &&
            typeof parsed.trips.tripStatusOverrides === 'object' &&
            !Array.isArray(parsed.trips.tripStatusOverrides)
              ? parsed.trips.tripStatusOverrides
              : {},
          planLoading: false,
          planError: null,
        };
      }
      return parsed;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export const store = configureStore({
  reducer: rootReducer,
  preloadedState: loadPersistedState(),
});

// Immediately scrub any legacy token persisted in localStorage before this update
try {
  const existing = localStorage.getItem(STORAGE_KEY);
  if (existing && existing.includes('"token"')) {
    const parsed = JSON.parse(existing) as Record<string, unknown>;
    if (parsed.auth && typeof parsed.auth === 'object') {
      delete (parsed.auth as Record<string, unknown>).token;
      delete (parsed.auth as Record<string, unknown>).isAuthenticated;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(parsed));
    }
  }
} catch {
  // Ignore storage errors
}

let lastRawPlan: Record<string, unknown> | null = null;
let lastCompactedPlan: Record<string, unknown> | null = null;

function compactPlanResponseForStorage(
  raw: Record<string, unknown> | null,
): Record<string, unknown> | null {
  if (raw === lastRawPlan) return lastCompactedPlan;
  lastRawPlan = raw;
  if (!raw || typeof raw !== 'object') {
    lastCompactedPlan = null;
    return null;
  }
  try {
    const clone = JSON.parse(JSON.stringify(raw)) as Record<string, unknown>;
    const root = Array.isArray(clone.data)
      ? (clone.data[0] as Record<string, unknown> | undefined)
      : (clone.data as Record<string, unknown> | undefined);
    const routes = root?.route;
    if (Array.isArray(routes)) {
      routes.forEach((rt) => {
        if (rt && typeof rt === 'object') {
          const geom = (rt as Record<string, unknown>).geometry as
            | { coordinates?: unknown[] }
            | undefined;
          if (Array.isArray(geom?.coordinates) && geom.coordinates.length > 250) {
            const step = Math.max(1, Math.floor(geom.coordinates.length / 250));
            geom.coordinates = geom.coordinates.filter(
              (_, i, arr) => i % step === 0 || i === arr.length - 1,
            );
          }
        }
      });
    }
    lastCompactedPlan = clone;
    return clone;
  } catch {
    lastCompactedPlan = null;
    return null;
  }
}

store.subscribe(() => {
  try {
    const state = store.getState();
    // Never persist auth tokens or auth session flags into localStorage
    const persisted = {
      auth: {
        user: state.auth.user,
      },
      trips: {
        ...state.trips,
        planResponse: compactPlanResponseForStorage(state.trips.planResponse),
      },
      bookings: state.bookings,
      itinerary: state.itinerary,
      budget: state.budget,
      saved: state.saved,
      location: state.location,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(persisted));
  } catch {
    // Ignore storage quota errors
  }
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
