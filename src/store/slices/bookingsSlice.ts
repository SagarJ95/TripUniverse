import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export interface BookingRecord {
  id: string;
  tripId: string;
  type: 'train' | 'flight' | 'hotel';
  title: string;
  subtitle: string;
  dateLabel: string;
  tierLabel: string;
  amount: number;
  confirmationCode: string;
  bookedAt: string;
}

export interface BookingsState {
  items: BookingRecord[];
}

const initialState: BookingsState = {
  items: [],
};

const bookingsSlice = createSlice({
  name: 'bookings',
  initialState,
  reducers: {
    addBooking: (
      state,
      action: PayloadAction<Omit<BookingRecord, 'confirmationCode' | 'bookedAt'>>,
    ) => {
      const codePrefix =
        action.payload.type === 'train'
          ? 'TRN'
          : action.payload.type === 'flight'
            ? 'FLT'
            : 'HTL';
      const rand = Math.floor(1000 + Math.random() * 9000);
      state.items.unshift({
        ...action.payload,
        confirmationCode: `LNX-${codePrefix}-${rand}`,
        bookedAt: new Date().toISOString().slice(0, 10),
      });
    },
    cancelBooking: (state, action: PayloadAction<string>) => {
      state.items = state.items.filter((b) => b.id !== action.payload);
    },
  },
});

export const { addBooking, cancelBooking } = bookingsSlice.actions;
export default bookingsSlice.reducer;
