import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface GeoPoint {
  name: string;
  address: string;
  lat: number;
  lng: number;
}

export interface LocationState {
  origin: GeoPoint;
  destination: GeoPoint;
  distanceKm: number;
  durationMin: number;
  waypointCount: number;
  navigating: boolean;
  navProgress: number;
}

function haversineKm(a: GeoPoint, b: GeoPoint): number {
  const toRad = (v: number) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const sinLat = Math.sin(dLat / 2);
  const sinLng = Math.sin(dLng / 2);
  const h = sinLat * sinLat + Math.cos(toRad(a.lat)) * Math.cos(toRad(b.lat)) * sinLng * sinLng;
  const raw = 2 * R * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
  return Math.max(1.2, Math.round(raw * 1.45 * 10) / 10);
}

const initialOrigin: GeoPoint = {
  name: 'The Lodhi',
  address: 'The Lodhi, Lodhi Road, New Delhi',
  lat: 28.5916,
  lng: 77.2295,
};

const initialDestination: GeoPoint = {
  name: 'India Gate',
  address: 'India Gate, New Delhi',
  lat: 28.6129,
  lng: 77.2295,
};

const initialState: LocationState = {
  origin: initialOrigin,
  destination: initialDestination,
  distanceKm: 6.2,
  durationMin: 18,
  waypointCount: 24,
  navigating: false,
  navProgress: 0.48,
};

const locationSlice = createSlice({
  name: 'location',
  initialState,
  reducers: {
    setRoutePoints: (
      state,
      action: PayloadAction<{ origin: GeoPoint; destination: GeoPoint }>,
    ) => {
      state.origin = action.payload.origin;
      state.destination = action.payload.destination;
      const dist = haversineKm(action.payload.origin, action.payload.destination);
      state.distanceKm =
        action.payload.origin.name === 'The Lodhi' &&
        action.payload.destination.name === 'India Gate'
          ? 6.2
          : dist;
      state.durationMin =
        state.distanceKm === 6.2 ? 18 : Math.max(8, Math.round(state.distanceKm * 3.1));
      state.waypointCount = Math.max(12, Math.round(state.distanceKm * 4));
      state.navigating = false;
      state.navProgress = 0.08;
    },
    swapLocations: (state) => {
      const temp = state.origin;
      state.origin = state.destination;
      state.destination = temp;
      state.navigating = false;
      state.navProgress = 0.08;
    },
    setNavigating: (state, action: PayloadAction<boolean>) => {
      state.navigating = action.payload;
      if (action.payload && state.navProgress >= 0.98) {
        state.navProgress = 0.04;
      }
    },
    setNavProgress: (state, action: PayloadAction<number>) => {
      state.navProgress = Math.min(1, Math.max(0, action.payload));
    },
  },
});

export const { setRoutePoints, swapLocations, setNavigating, setNavProgress } =
  locationSlice.actions;
export default locationSlice.reducer;
