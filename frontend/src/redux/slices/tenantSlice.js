import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const initialState = {
  tenants: [],
  tenant: null,
  loading: false,
  error: null,
  success: false,
};

// Get all tenants
export const getTenants = createAsyncThunk(
  'tenant/getAll',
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

      const { data } = await axios.get('/api/tenants', config);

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

// Get tenant by ID
export const getTenantById = createAsyncThunk(
  'tenant/getById',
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

      const { data } = await axios.get(`/api/tenants/${id}`, config);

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

// Get tenant by user ID
export const getTenantByUserId = createAsyncThunk(
  'tenant/getByUserId',
  async (userId, { getState, rejectWithValue }) => {
    try {
      const {
        auth: { userInfo },
      } = getState();

      const config = {
        headers: {
          Authorization: `Bearer ${userInfo.token}`,
        },
      };

      const { data } = await axios.get(`/api/tenants/user/${userId}`, config);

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

// Create tenant
export const createTenant = createAsyncThunk(
  'tenant/create',
  async (tenantData, { getState, rejectWithValue }) => {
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

      const { data } = await axios.post('/api/tenants', tenantData, config);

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

// Update tenant
export const updateTenant = createAsyncThunk(
  'tenant/update',
  async ({ id, tenantData }, { getState, rejectWithValue }) => {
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

      const { data } = await axios.put(`/api/tenants/${id}`, tenantData, config);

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

// Delete tenant
export const deleteTenant = createAsyncThunk(
  'tenant/delete',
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

      await axios.delete(`/api/tenants/${id}`, config);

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

// Tenant move out
export const tenantMoveOut = createAsyncThunk(
  'tenant/moveOut',
  async ({ id, moveOutData }, { getState, rejectWithValue }) => {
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

      const { data } = await axios.put(`/api/tenants/${id}/moveout`, moveOutData, config);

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

const tenantSlice = createSlice({
  name: 'tenant',
  initialState,
  reducers: {
    clearTenantError: (state) => {
      state.error = null;
    },
    resetTenantSuccess: (state) => {
      state.success = false;
    },
    resetTenant: (state) => {
      state.tenant = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get all tenants
      .addCase(getTenants.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTenants.fulfilled, (state, action) => {
        state.loading = false;
        state.tenants = action.payload;
      })
      .addCase(getTenants.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get tenant by ID
      .addCase(getTenantById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTenantById.fulfilled, (state, action) => {
        state.loading = false;
        state.tenant = action.payload;
      })
      .addCase(getTenantById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get tenant by user ID
      .addCase(getTenantByUserId.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTenantByUserId.fulfilled, (state, action) => {
        state.loading = false;
        state.tenant = action.payload;
      })
      .addCase(getTenantByUserId.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create tenant
      .addCase(createTenant.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createTenant.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.tenants.push(action.payload);
      })
      .addCase(createTenant.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Update tenant
      .addCase(updateTenant.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateTenant.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.tenant = action.payload;
        state.tenants = state.tenants.map((tenant) =>
          tenant._id === action.payload._id ? action.payload : tenant
        );
      })
      .addCase(updateTenant.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Delete tenant
      .addCase(deleteTenant.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteTenant.fulfilled, (state, action) => {
        state.loading = false;
        state.tenants = state.tenants.filter((tenant) => tenant._id !== action.payload);
        state.success = true;
      })
      .addCase(deleteTenant.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Tenant move out
      .addCase(tenantMoveOut.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(tenantMoveOut.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.tenant = action.payload;
        state.tenants = state.tenants.map((tenant) =>
          tenant._id === action.payload._id ? action.payload : tenant
        );
      })
      .addCase(tenantMoveOut.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      });
  },
});

export const { clearTenantError, resetTenantSuccess, resetTenant } = tenantSlice.actions;

export default tenantSlice.reducer;