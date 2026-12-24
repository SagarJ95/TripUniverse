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
  items: [
    {
      id: 'htl-lodhi',
      kind: 'hotel',
      title: 'The Lodhi',
      subtitle: 'Lodhi Road, New Delhi',
      meta: '₹18,500 / night',
      artwork: 'the-lodhi',
      routeTarget: '/explore/hotels',
      city: 'New Delhi',
    },
    {
      id: 'plc-humayun-tomb',
      kind: 'place',
      title: "Humayun's Tomb",
      subtitle: 'Nizamuddin, New Delhi',
      meta: 'Monument · Evening',
      artwork: 'humayun-tomb',
      routeTarget: '/explore/places',
      city: 'New Delhi',
    },
    {
      id: 'dest-goa',
      kind: 'destination',
      title: 'Coastal Goa',
      subtitle: 'India',
      meta: 'Best Nov – Feb',
      artwork: 'beach',
      routeTarget: '/explore/plan',
      city: 'Goa',
    },
  ],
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
