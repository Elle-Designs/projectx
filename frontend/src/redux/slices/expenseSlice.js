import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const initialState = {
  expenses: [],
  expense: null,
  propertyExpenses: [],
  recurringExpenses: [],
  statistics: null,
  loading: false,
  error: null,
  success: false,
};

// Get all expenses
export const getExpenses = createAsyncThunk(
  'expense/getAll',
  async (_, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { userInfo },
      } = getState();

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const { data } = await axios.get('/api/expenses', config);

      return data;
    } catch (error) {
      return rejectWithValue(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  }
);

// Get expense by ID
export const getExpenseById = createAsyncThunk(
  'expense/getById',
  async (id, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { userInfo },
      } = getState();

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const { data } = await axios.get(`/api/expenses/${id}`, config);

      return data;
    } catch (error) {
      return rejectWithValue(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  }
);

// Create expense
export const createExpense = createAsyncThunk(
  'expense/create',
  async (expenseData, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { userInfo },
      } = getState();

      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const { data } = await axios.post('/api/expenses', expenseData, config);

      return data;
    } catch (error) {
      return rejectWithValue(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  }
);

// Update expense
export const updateExpense = createAsyncThunk(
  'expense/update',
  async ({ id, expenseData }, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { userInfo },
      } = getState();

      const config = {
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const { data } = await axios.put(`/api/expenses/${id}`, expenseData, config);

      return data;
    } catch (error) {
      return rejectWithValue(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  }
);

// Delete expense
export const deleteExpense = createAsyncThunk(
  'expense/delete',
  async (id, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { userInfo },
      } = getState();

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      await axios.delete(`/api/expenses/${id}`, config);

      return id;
    } catch (error) {
      return rejectWithValue(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  }
);

// Get property expenses
export const getPropertyExpenses = createAsyncThunk(
  'expense/getPropertyExpenses',
  async (propertyId, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { userInfo },
      } = getState();

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const { data } = await axios.get(`/api/expenses/property/${propertyId}`, config);

      return data;
    } catch (error) {
      return rejectWithValue(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  }
);

// Get expense statistics
export const getExpenseStatistics = createAsyncThunk(
  'expense/getStatistics',
  async (params, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { userInfo },
      } = getState();

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
        params,
      };

      const { data } = await axios.get('/api/expenses/statistics', config);

      return data;
    } catch (error) {
      return rejectWithValue(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  }
);

// Get recurring expenses
export const getRecurringExpenses = createAsyncThunk(
  'expense/getRecurring',
  async (_, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { userInfo },
      } = getState();

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const { data } = await axios.get('/api/expenses/recurring', config);

      return data;
    } catch (error) {
      return rejectWithValue(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  }
);

const expenseSlice = createSlice({
  name: 'expense',
  initialState,
  reducers: {
    clearExpenseError: (state) => {
      state.error = null;
    },
    resetExpenseSuccess: (state) => {
      state.success = false;
    },
    resetExpense: (state) => {
      state.expense = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get all expenses
      .addCase(getExpenses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getExpenses.fulfilled, (state, action) => {
        state.loading = false;
        state.expenses = action.payload;
      })
      .addCase(getExpenses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get expense by ID
      .addCase(getExpenseById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getExpenseById.fulfilled, (state, action) => {
        state.loading = false;
        state.expense = action.payload;
      })
      .addCase(getExpenseById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create expense
      .addCase(createExpense.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createExpense.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.expenses.push(action.payload);
      })
      .addCase(createExpense.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Update expense
      .addCase(updateExpense.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateExpense.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.expense = action.payload;
        state.expenses = state.expenses.map((expense) =>
          expense._id === action.payload._id ? action.payload : expense
        );
      })
      .addCase(updateExpense.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Delete expense
      .addCase(deleteExpense.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteExpense.fulfilled, (state, action) => {
        state.loading = false;
        state.expenses = state.expenses.filter((expense) => expense._id !== action.payload);
        state.success = true;
      })
      .addCase(deleteExpense.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get property expenses
      .addCase(getPropertyExpenses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPropertyExpenses.fulfilled, (state, action) => {
        state.loading = false;
        state.propertyExpenses = action.payload;
      })
      .addCase(getPropertyExpenses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get expense statistics
      .addCase(getExpenseStatistics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getExpenseStatistics.fulfilled, (state, action) => {
        state.loading = false;
        state.statistics = action.payload;
      })
      .addCase(getExpenseStatistics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get recurring expenses
      .addCase(getRecurringExpenses.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getRecurringExpenses.fulfilled, (state, action) => {
        state.loading = false;
        state.recurringExpenses = action.payload;
      })
      .addCase(getRecurringExpenses.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearExpenseError, resetExpenseSuccess, resetExpense } =
  expenseSlice.actions;

export default expenseSlice.reducer;