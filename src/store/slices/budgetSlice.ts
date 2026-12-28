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
  totalBudget: 0,
  categories: [
    { id: 'hotels', label: 'Hotels', allocated: 0, spent: 0 },
    { id: 'food', label: 'Food & Dining', allocated: 0, spent: 0 },
    { id: 'transport', label: 'Transport', allocated: 0, spent: 0 },
    { id: 'attractions', label: 'Attractions & Tickets', allocated: 0, spent: 0 },
    { id: 'shopping', label: 'Shopping', allocated: 0, spent: 0 },
    { id: 'misc', label: 'Misc', allocated: 0, spent: 0 },
  ],
  expenses: [],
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
