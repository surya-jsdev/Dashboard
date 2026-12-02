import {
  createAsyncThunk,
  createSelector,
  createSlice,
  PayloadAction,
} from '@reduxjs/toolkit';
import { transactionsApi } from '../../api/transactionsApi';
import { Transaction, TransactionFormPayload } from '../../types/transaction';
import {
  calculateCategoryTotals,
  calculateFinanceSummary,
  calculateMonthlySeries,
} from '../../utils/calculations';
import type { RootState } from '../index';

interface TransactionsState {
  items: Transaction[];
  loading: boolean;
  mutating: boolean;
  error: string | null;
  initialized: boolean;
}

const initialState: TransactionsState = {
  items: [],
  loading: false,
  mutating: false,
  error: null,
  initialized: false,
};

const sortByDateDesc = (items: Transaction[]): Transaction[] =>
  [...items].sort((a, b) => {
    const dateDiff = b.date.localeCompare(a.date);
    if (dateDiff !== 0) {
      return dateDiff;
    }
    return b.createdAt.localeCompare(a.createdAt);
  });

const getErrorMessage = (error: unknown, fallback: string): string =>
  error instanceof Error ? error.message : fallback;

export const fetchTransactions = createAsyncThunk<
  Transaction[],
  void,
  { rejectValue: string }
>('transactions/fetchAll', async (_, { rejectWithValue }) => {
  try {
    return await transactionsApi.getAll();
  } catch (error) {
    return rejectWithValue(
      getErrorMessage(error, 'Failed to load transactions')
    );
  }
});

export const createTransaction = createAsyncThunk<
  Transaction,
  TransactionFormPayload,
  { rejectValue: string }
>('transactions/create', async (payload, { rejectWithValue }) => {
  try {
    return await transactionsApi.create(payload);
  } catch (error) {
    return rejectWithValue(
      getErrorMessage(error, 'Failed to create transaction')
    );
  }
});

export const updateTransaction = createAsyncThunk<
  Transaction,
  { id: string; payload: TransactionFormPayload },
  { rejectValue: string }
>('transactions/update', async ({ id, payload }, { rejectWithValue }) => {
  try {
    return await transactionsApi.update(id, payload);
  } catch (error) {
    return rejectWithValue(
      getErrorMessage(error, 'Failed to update transaction')
    );
  }
});

export const deleteTransaction = createAsyncThunk<
  string,
  string,
  { rejectValue: string }
>('transactions/delete', async (id, { rejectWithValue }) => {
  try {
    await transactionsApi.remove(id);
    return id;
  } catch (error) {
    return rejectWithValue(
      getErrorMessage(error, 'Failed to delete transaction')
    );
  }
});

const transactionsSlice = createSlice({
  name: 'transactions',
  initialState,
  reducers: {
    clearTransactionsError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTransactions.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(
        fetchTransactions.fulfilled,
        (state, action: PayloadAction<Transaction[]>) => {
          state.loading = false;
          state.initialized = true;
          state.items = sortByDateDesc(action.payload);
        }
      )
      .addCase(fetchTransactions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload ?? 'Failed to load transactions';
      })
      .addCase(createTransaction.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(
        createTransaction.fulfilled,
        (state, action: PayloadAction<Transaction>) => {
          state.mutating = false;
          state.items = sortByDateDesc([action.payload, ...state.items]);
        }
      )
      .addCase(createTransaction.rejected, (state, action) => {
        state.mutating = false;
        state.error = action.payload ?? 'Failed to create transaction';
      })
      .addCase(updateTransaction.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(
        updateTransaction.fulfilled,
        (state, action: PayloadAction<Transaction>) => {
          state.mutating = false;
          const updated = action.payload;
          state.items = sortByDateDesc(
            state.items.map((item) => (item.id === updated.id ? updated : item))
          );
        }
      )
      .addCase(updateTransaction.rejected, (state, action) => {
        state.mutating = false;
        state.error = action.payload ?? 'Failed to update transaction';
      })
      .addCase(deleteTransaction.pending, (state) => {
        state.mutating = true;
        state.error = null;
      })
      .addCase(
        deleteTransaction.fulfilled,
        (state, action: PayloadAction<string>) => {
          state.mutating = false;
          state.items = state.items.filter((item) => item.id !== action.payload);
        }
      )
      .addCase(deleteTransaction.rejected, (state, action) => {
        state.mutating = false;
        state.error = action.payload ?? 'Failed to delete transaction';
      });
  },
});

export const { clearTransactionsError } = transactionsSlice.actions;

export const selectAllTransactions = (state: RootState): Transaction[] =>
  state.transactions.items;
export const selectTransactionsLoading = (state: RootState): boolean =>
  state.transactions.loading;
export const selectTransactionsMutating = (state: RootState): boolean =>
  state.transactions.mutating;
export const selectTransactionsError = (state: RootState): string | null =>
  state.transactions.error;
export const selectTransactionsInitialized = (state: RootState): boolean =>
  state.transactions.initialized;

export const selectFinanceSummary = createSelector(
  [selectAllTransactions],
  calculateFinanceSummary
);

export const selectExpenseCategoryTotals = createSelector(
  [selectAllTransactions],
  (items) => calculateCategoryTotals(items, 'expense')
);

export const selectIncomeCategoryTotals = createSelector(
  [selectAllTransactions],
  (items) => calculateCategoryTotals(items, 'income')
);

export const selectMonthlySeries = createSelector(
  [selectAllTransactions],
  calculateMonthlySeries
);

export default transactionsSlice.reducer;
