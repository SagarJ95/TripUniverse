import { createSlice, PayloadAction } from '@reduxjs/toolkit';

export type BudgetCategoryId =
  | 'hotels'
  | 'food'
  | 'transport'
  | 'attractions'
  | 'shopping'
  | 'misc';

export interface BudgetCategory {
  id: BudgetCategoryId;
  label: string;
  allocated: number;
  spent: number;
}

export interface ExpenseEntry {
  id: string;
  categoryId: BudgetCategoryId;
  title: string;
  amount: number;
  date: string;
  linkedBookingId?: string;
}

export interface BudgetState {
  totalBudget: number;
  categories: BudgetCategory[];
  expenses: ExpenseEntry[];
}

const initialState: BudgetState = {
  totalBudget: 68500,
  categories: [
    { id: 'hotels', label: 'Hotels', allocated: 45000, spent: 36000 },
    { id: 'food', label: 'Food & Dining', allocated: 8000, spent: 6000 },
    { id: 'transport', label: 'Transport', allocated: 12000, spent: 6000 },
    { id: 'attractions', label: 'Attractions & Tickets', allocated: 3500, spent: 3500 },
    { id: 'shopping', label: 'Shopping', allocated: 5000, spent: 2000 },
    { id: 'misc', label: 'Misc', allocated: 2000, spent: 1400 },
  ],
  expenses: [
    {
      id: 'exp-1',
      categoryId: 'hotels',
      title: 'The Lodhi (2 nights)',
      amount: 36000,
      date: '2026-10-01',
      linkedBookingId: 'bk-init-hotel',
    },
    {
      id: 'exp-2',
      categoryId: 'transport',
      title: 'Rajdhani Express 12952',
      amount: 6000,
      date: '2026-10-02',
      linkedBookingId: 'bk-init-train',
    },
    {
      id: 'exp-3',
      categoryId: 'food',
      title: 'Old Delhi culinary trail',
      amount: 6000,
      date: '2026-10-12',
    },
    {
      id: 'exp-4',
      categoryId: 'attractions',
      title: 'Monument passes & entry tickets',
      amount: 3500,
      date: '2026-10-12',
    },
    {
      id: 'exp-5',
      categoryId: 'shopping',
      title: 'Handcrafts at Chandni Chowk',
      amount: 2000,
      date: '2026-10-13',
    },
    {
      id: 'exp-6',
      categoryId: 'misc',
      title: 'Local cabs & tips',
      amount: 1400,
      date: '2026-10-13',
    },
  ],
};

const budgetSlice = createSlice({
  name: 'budget',
  initialState,
  reducers: {
    updateTotalBudget: (state, action: PayloadAction<number>) => {
      state.totalBudget = Math.max(5000, Math.round(action.payload));
    },
    addExpense: (
      state,
      action: PayloadAction<{
        categoryId: BudgetCategoryId;
        title: string;
        amount: number;
        linkedBookingId?: string;
      }>,
    ) => {
      const amount = Math.max(0, Math.round(action.payload.amount));
      const entry: ExpenseEntry = {
        id: `exp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
        categoryId: action.payload.categoryId,
        title: action.payload.title,
        amount,
        date: new Date().toISOString().slice(0, 10),
        linkedBookingId: action.payload.linkedBookingId,
      };
      state.expenses.unshift(entry);
      const cat = state.categories.find((c) => c.id === action.payload.categoryId);
      if (cat) cat.spent += amount;
    },
    removeExpenseByBooking: (state, action: PayloadAction<string>) => {
      const toRemove = state.expenses.filter((e) => e.linkedBookingId === action.payload);
      toRemove.forEach((entry) => {
        const cat = state.categories.find((c) => c.id === entry.categoryId);
        if (cat) cat.spent = Math.max(0, cat.spent - entry.amount);
      });
      state.expenses = state.expenses.filter((e) => e.linkedBookingId !== action.payload);
    },
    removeExpense: (state, action: PayloadAction<string>) => {
      const entry = state.expenses.find((e) => e.id === action.payload);
      if (!entry) return;
      const cat = state.categories.find((c) => c.id === entry.categoryId);
      if (cat) cat.spent = Math.max(0, cat.spent - entry.amount);
      state.expenses = state.expenses.filter((e) => e.id !== action.payload);
    },
  },
});

export const { updateTotalBudget, addExpense, removeExpenseByBooking, removeExpense } =
  budgetSlice.actions;
export default budgetSlice.reducer;
