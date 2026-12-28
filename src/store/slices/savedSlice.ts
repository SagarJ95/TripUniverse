import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import type { ArtworkKey } from '../../data/travelCatalog';

export interface SavedItem {
  id: string;
  kind: 'hotel' | 'place' | 'destination';
  title: string;
  subtitle: string;
  meta: string;
  artwork: ArtworkKey;
  routeTarget: string;
  city: string;
}

export interface SavedState {
  items: SavedItem[];
}

const initialState: SavedState = {
  items: [],
};

const savedSlice = createSlice({
  name: 'saved',
  initialState,
  reducers: {
    toggleSaved: (state, action: PayloadAction<SavedItem>) => {
      const exists = state.items.some((i) => i.id === action.payload.id);
      if (exists) {
        state.items = state.items.filter((i) => i.id !== action.payload.id);
      } else {
        state.items.unshift(action.payload);
      }
    },
    removeSaved: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((i) => i.id !== action.payload);
    },
  },
});

export const { toggleSaved, removeSaved } = savedSlice.actions;
export default savedSlice.reducer;
