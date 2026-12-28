import { combineReducers, configureStore } from '@reduxjs/toolkit';
import authReducer, { initialState as authInitialState } from './slices/authSlice';
import tripReducer, { initialState as tripInitialState } from './slices/tripSlice';
import bookingsReducer from './slices/bookingsSlice';
import itineraryReducer from './slices/itinerarySlice';
import budgetReducer from './slices/budgetSlice';
import savedReducer from './slices/savedSlice';
import locationReducer from './slices/locationSlice';
import uiReducer from './slices/uiSlice';

const LEGACY_STORAGE_KEY = 'lunex_travel_trip_redux_v1';
const STORAGE_KEY = 'tripuniverse_state_v2';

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
    // Wipe legacy cache that held seeded mock trips/items and pre-cookie auth data
    if (localStorage.getItem(LEGACY_STORAGE_KEY) !== null) {
      localStorage.removeItem(LEGACY_STORAGE_KEY);
    }

    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return undefined;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return undefined;

    if (parsed.auth && typeof parsed.auth === 'object') {
      parsed.auth = {
        ...authInitialState,
        user: parsed.auth.user ?? authInitialState.user,
      };
    }

    if (parsed.trips && typeof parsed.trips === 'object') {
      parsed.trips = {
        ...tripInitialState,
        savedPlans: Array.isArray(parsed.trips.savedPlans) ? parsed.trips.savedPlans : [],
        tripStatusOverrides:
          parsed.trips.tripStatusOverrides &&
          typeof parsed.trips.tripStatusOverrides === 'object' &&
          !Array.isArray(parsed.trips.tripStatusOverrides)
            ? parsed.trips.tripStatusOverrides
            : {},
      };
    }

    return parsed;
  } catch {
    return undefined;
  }
}

export const store = configureStore({
  reducer: rootReducer,
  preloadedState: loadPersistedState(),
});

store.subscribe(() => {
  try {
    const state = store.getState();
    const persisted = {
      auth: {
        user: state.auth.user,
      },
      trips: {
        savedPlans: state.trips.savedPlans,
        tripStatusOverrides: state.trips.tripStatusOverrides,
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
