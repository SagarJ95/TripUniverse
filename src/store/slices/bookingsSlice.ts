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
  items: [
    {
      id: 'bk-init-hotel',
      tripId: 'trip-delhi',
      type: 'hotel',
      title: 'The Lodhi',
      subtitle: 'Lodhi Road, New Delhi',
      dateLabel: '12 Oct – 14 Oct · 2 nights',
      tierLabel: 'Deluxe Suite',
      amount: 36000,
      confirmationCode: 'LNX-HTL-8421',
      bookedAt: '2026-10-01',
    },
    {
      id: 'bk-init-train',
      tripId: 'trip-delhi',
      type: 'train',
      title: 'Rajdhani Express 12952',
      subtitle: 'NDLS → BCT · 16:55 – 08:25',
      dateLabel: '12 Oct · 2 Travelers',
      tierLabel: '1A',
      amount: 6000,
      confirmationCode: 'LNX-TRN-2952',
      bookedAt: '2026-10-02',
    },
  ],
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
