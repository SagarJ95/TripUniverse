import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { ArtworkKey } from '../../data/travelCatalog';

export interface ItineraryItem {
  id: string;
  day: number;
  time: string;
  title: string;
  location: string;
  category: 'Monument' | 'Temple' | 'Market' | 'Park' | 'Dining' | 'Transit';
  note: string;
  artwork: ArtworkKey;
}

export interface ItineraryState {
  items: ItineraryItem[];
}

const initialState: ItineraryState = {
  items: [],
};

const itinerarySlice = createSlice({
  name: 'itinerary',
  initialState,
  reducers: {
    addItineraryItem: (state, action: PayloadAction<Omit<ItineraryItem, 'id'>>) => {
      state.items.push({
        ...action.payload,
        id: `it-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      });
    },
    removeItineraryItem: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
    moveItineraryDay: (state, action: PayloadAction<{ id: string; day: number }>) => {
      const target = state.items.find((i) => i.id === action.payload.id);
      if (target) {
        target.day = Math.max(1, action.payload.day);
      }
    },
  },
});

export const { addItineraryItem, removeItineraryItem, moveItineraryDay } = itinerarySlice.actions;
export default itinerarySlice.reducer;
