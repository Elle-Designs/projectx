import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const initialState = {
  payments: [],
  payment: null,
  tenantPayments: [],
  propertyPayments: [],
  statistics: null,
  mpesaPayment: null,
  loading: false,
  error: null,
  success: false,
};

// Get all payments
export const getPayments = createAsyncThunk(
  'payment/getAll',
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

      const { data } = await axios.get('/api/payments', config);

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

// Get payment by ID
export const getPaymentById = createAsyncThunk(
  'payment/getById',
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

      const { data } = await axios.get(`/api/payments/${id}`, config);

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

// Create payment
export const createPayment = createAsyncThunk(
  'payment/create',
  async (paymentData, { getState, rejectWithValue }) => {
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

      const { data } = await axios.post('/api/payments', paymentData, config);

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

// Update payment
export const updatePayment = createAsyncThunk(
  'payment/update',
  async ({ id, paymentData }, { getState, rejectWithValue }) => {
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

      const { data } = await axios.put(`/api/payments/${id}`, paymentData, config);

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

// Delete payment
export const deletePayment = createAsyncThunk(
  'payment/delete',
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

      await axios.delete(`/api/payments/${id}`, config);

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

// Get tenant payments
export const getTenantPayments = createAsyncThunk(
  'payment/getTenantPayments',
  async (tenantId, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { userInfo },
      } = getState();

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const { data } = await axios.get(`/api/payments/tenant/${tenantId}`, config);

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

// Get property payments
export const getPropertyPayments = createAsyncThunk(
  'payment/getPropertyPayments',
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

      const { data } = await axios.get(`/api/payments/property/${propertyId}`, config);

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

// Get payment statistics
export const getPaymentStatistics = createAsyncThunk(
  'payment/getStatistics',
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

      const { data } = await axios.get('/api/payments/statistics', config);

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

// Initiate M-Pesa payment
export const initiateMpesaPayment = createAsyncThunk(
  'payment/initiateMpesa',
  async (mpesaData, { getState, rejectWithValue }) => {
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

      const { data } = await axios.post('/api/payments/mpesa/initiate', mpesaData, config);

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

// Check M-Pesa payment status
export const checkMpesaPaymentStatus = createAsyncThunk(
  'payment/checkMpesaStatus',
  async (checkoutRequestID, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { userInfo },
      } = getState();

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const { data } = await axios.get(
        `/api/payments/mpesa/status/${checkoutRequestID}`,
        config
      );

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

const paymentSlice = createSlice({
  name: 'payment',
  initialState,
  reducers: {
    clearPaymentError: (state) => {
      state.error = null;
    },
    resetPaymentSuccess: (state) => {
      state.success = false;
    },
    resetPayment: (state) => {
      state.payment = null;
    },
    resetMpesaPayment: (state) => {
      state.mpesaPayment = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get all payments
      .addCase(getPayments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPayments.fulfilled, (state, action) => {
        state.loading = false;
        state.payments = action.payload;
      })
      .addCase(getPayments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get payment by ID
      .addCase(getPaymentById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPaymentById.fulfilled, (state, action) => {
        state.loading = false;
        state.payment = action.payload;
      })
      .addCase(getPaymentById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create payment
      .addCase(createPayment.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createPayment.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.payments.push(action.payload);
      })
      .addCase(createPayment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Update payment
      .addCase(updatePayment.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updatePayment.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.payment = action.payload;
        state.payments = state.payments.map((payment) =>
          payment._id === action.payload._id ? action.payload : payment
        );
      })
      .addCase(updatePayment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Delete payment
      .addCase(deletePayment.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deletePayment.fulfilled, (state, action) => {
        state.loading = false;
        state.payments = state.payments.filter((payment) => payment._id !== action.payload);
        state.success = true;
      })
      .addCase(deletePayment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get tenant payments
      .addCase(getTenantPayments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTenantPayments.fulfilled, (state, action) => {
        state.loading = false;
        state.tenantPayments = action.payload;
      })
      .addCase(getTenantPayments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get property payments
      .addCase(getPropertyPayments.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPropertyPayments.fulfilled, (state, action) => {
        state.loading = false;
        state.propertyPayments = action.payload;
      })
      .addCase(getPropertyPayments.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get payment statistics
      .addCase(getPaymentStatistics.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPaymentStatistics.fulfilled, (state, action) => {
        state.loading = false;
        state.statistics = action.payload;
      })
      .addCase(getPaymentStatistics.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Initiate M-Pesa payment
      .addCase(initiateMpesaPayment.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(initiateMpesaPayment.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.mpesaPayment = action.payload;
      })
      .addCase(initiateMpesaPayment.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Check M-Pesa payment status
      .addCase(checkMpesaPaymentStatus.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(checkMpesaPaymentStatus.fulfilled, (state, action) => {
        state.loading = false;
        state.mpesaPayment = action.payload;
      })
      .addCase(checkMpesaPaymentStatus.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const {
  clearPaymentError,
  resetPaymentSuccess,
  resetPayment,
  resetMpesaPayment,
} = paymentSlice.actions;

export default paymentSlice.reducer;