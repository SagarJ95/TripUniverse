import { combineReducers, configureStore } from '@reduxjs/toolkit';
import authReducer, { isJwtExpired, isJwtFormat, normalizeToken } from './slices/authSlice';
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
        const cleanedToken = normalizeToken(parsed.auth.token);
        const hasValidToken = isJwtFormat(cleanedToken) && !isJwtExpired(cleanedToken);
        parsed.auth = {
          ...parsed.auth,
          isAuthenticated: Boolean(parsed.auth.isAuthenticated && hasValidToken),
          token: hasValidToken ? cleanedToken : null,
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
    const persisted = {
      auth: state.auth,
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
