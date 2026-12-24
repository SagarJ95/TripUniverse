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
  items: [
    {
      id: 'it-1',
      day: 1,
      time: '9:00 AM',
      title: 'India Gate',
      location: 'India Gate, New Delhi',
      category: 'Monument',
      note: 'Morning walk along the lawn promenade',
      artwork: 'india-gate',
    },
    {
      id: 'it-2',
      day: 1,
      time: '12:30 PM',
      title: 'Chandni Chowk',
      location: 'Old Delhi',
      category: 'Market',
      note: 'Lunch and spice market tour',
      artwork: 'chandni-chowk',
    },
    {
      id: 'it-3',
      day: 1,
      time: '4:00 PM',
      title: "Humayun's Tomb",
      location: 'Nizamuddin',
      category: 'Monument',
      note: 'Evening visit in golden hour light',
      artwork: 'humayun-tomb',
    },
    {
      id: 'it-4',
      day: 2,
      time: '10:00 AM',
      title: 'Red Fort',
      location: 'Old Delhi',
      category: 'Monument',
      note: 'Morning heritage courtyard visit',
      artwork: 'red-fort',
    },
    {
      id: 'it-5',
      day: 2,
      time: '2:00 PM',
      title: 'Lotus Temple',
      location: 'Nehru Place',
      category: 'Temple',
      note: 'Afternoon quiet reflection visit',
      artwork: 'lotus-temple',
    },
    {
      id: 'it-6',
      day: 3,
      time: '11:00 AM',
      title: 'Qutub Minar',
      location: 'Mehrauli',
      category: 'Monument',
      note: 'Morning architectural walk',
      artwork: 'qutub-minar',
    },
    {
      id: 'it-7',
      day: 3,
      time: '7:00 PM',
      title: 'Connaught Place',
      location: 'New Delhi',
      category: 'Market',
      note: 'Dinner at the colonnaded circle',
      artwork: 'connaught-place',
    },
  ],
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
