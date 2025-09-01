import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axios from 'axios';

const initialState = {
  accessCredentials: [],
  accessCredential: null,
  tenantAccessCredentials: [],
  propertyAccessCredentials: [],
  loading: false,
  error: null,
  success: false,
  verificationResult: null,
};

// Get all access credentials
export const getAccessCredentials = createAsyncThunk(
  'access/getAll',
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

      const { data } = await axios.get('/api/access', config);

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

// Get access credential by ID
export const getAccessCredentialById = createAsyncThunk(
  'access/getById',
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

      const { data } = await axios.get(`/api/access/${id}`, config);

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

// Create access credential
export const createAccessCredential = createAsyncThunk(
  'access/create',
  async (accessData, { getState, rejectWithValue }) => {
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

      const { data } = await axios.post('/api/access', accessData, config);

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

// Update access credential
export const updateAccessCredential = createAsyncThunk(
  'access/update',
  async ({ id, accessData }, { getState, rejectWithValue }) => {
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

      const { data } = await axios.put(`/api/access/${id}`, accessData, config);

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

// Delete access credential
export const deleteAccessCredential = createAsyncThunk(
  'access/delete',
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

      await axios.delete(`/api/access/${id}`, config);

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

// Get tenant access credentials
export const getTenantAccessCredentials = createAsyncThunk(
  'access/getTenantCredentials',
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

      const { data } = await axios.get(`/api/access/tenant/${tenantId}`, config);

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

// Get property access credentials
export const getPropertyAccessCredentials = createAsyncThunk(
  'access/getPropertyCredentials',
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

      const { data } = await axios.get(`/api/access/property/${propertyId}`, config);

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

// Deactivate tenant access
export const deactivateTenantAccess = createAsyncThunk(
  'access/deactivateTenant',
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

      const { data } = await axios.put(`/api/access/deactivate-tenant/${tenantId}`, {}, config);

      return { tenantId, data };
    } catch (error) {
      return rejectWithValue(
        error.response && error.response.data.message
          ? error.response.data.message
          : error.message
      );
    }
  }
);

// Log access event
export const logAccessEvent = createAsyncThunk(
  'access/logEvent',
  async (eventData, { getState, rejectWithValue }) => {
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

      const { data } = await axios.post('/api/access/log', eventData, config);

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

// Verify access credential
export const verifyAccessCredential = createAsyncThunk(
  'access/verify',
  async (verifyData, { rejectWithValue }) => {
    try {
      const config = {
        headers: {
          'Content-Type': 'application/json',
        },
      };

      const { data } = await axios.post('/api/access/verify', verifyData, config);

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

const accessSlice = createSlice({
  name: 'access',
  initialState,
  reducers: {
    clearAccessError: (state) => {
      state.error = null;
    },
    resetAccessSuccess: (state) => {
      state.success = false;
    },
    resetAccessCredential: (state) => {
      state.accessCredential = null;
    },
    resetVerificationResult: (state) => {
      state.verificationResult = null;
    },
  },
  extraReducers: (builder) => {
    builder
      // Get all access credentials
      .addCase(getAccessCredentials.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAccessCredentials.fulfilled, (state, action) => {
        state.loading = false;
        state.accessCredentials = action.payload;
      })
      .addCase(getAccessCredentials.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get access credential by ID
      .addCase(getAccessCredentialById.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getAccessCredentialById.fulfilled, (state, action) => {
        state.loading = false;
        state.accessCredential = action.payload;
      })
      .addCase(getAccessCredentialById.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Create access credential
      .addCase(createAccessCredential.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(createAccessCredential.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.accessCredentials.push(action.payload);
      })
      .addCase(createAccessCredential.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Update access credential
      .addCase(updateAccessCredential.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(updateAccessCredential.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        state.accessCredential = action.payload;
        state.accessCredentials = state.accessCredentials.map((credential) =>
          credential._id === action.payload._id ? action.payload : credential
        );
      })
      .addCase(updateAccessCredential.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Delete access credential
      .addCase(deleteAccessCredential.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(deleteAccessCredential.fulfilled, (state, action) => {
        state.loading = false;
        state.accessCredentials = state.accessCredentials.filter(
          (credential) => credential._id !== action.payload
        );
        state.success = true;
      })
      .addCase(deleteAccessCredential.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get tenant access credentials
      .addCase(getTenantAccessCredentials.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getTenantAccessCredentials.fulfilled, (state, action) => {
        state.loading = false;
        state.tenantAccessCredentials = action.payload;
      })
      .addCase(getTenantAccessCredentials.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Get property access credentials
      .addCase(getPropertyAccessCredentials.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(getPropertyAccessCredentials.fulfilled, (state, action) => {
        state.loading = false;
        state.propertyAccessCredentials = action.payload;
      })
      .addCase(getPropertyAccessCredentials.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Deactivate tenant access
      .addCase(deactivateTenantAccess.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.success = false;
      })
      .addCase(deactivateTenantAccess.fulfilled, (state, action) => {
        state.loading = false;
        state.success = true;
        // Update credentials for this tenant to inactive
        state.accessCredentials = state.accessCredentials.map((credential) =>
          credential.tenant === action.payload.tenantId
            ? { ...credential, isActive: false }
            : credential
        );
      })
      .addCase(deactivateTenantAccess.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.success = false;
      })
      // Log access event
      .addCase(logAccessEvent.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(logAccessEvent.fulfilled, (state, action) => {
        state.loading = false;
        // We don't need to update state here as this is just logging
      })
      .addCase(logAccessEvent.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Verify access credential
      .addCase(verifyAccessCredential.pending, (state) => {
        state.loading = true;
        state.error = null;
        state.verificationResult = null;
      })
      .addCase(verifyAccessCredential.fulfilled, (state, action) => {
        state.loading = false;
        state.verificationResult = action.payload;
      })
      .addCase(verifyAccessCredential.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
        state.verificationResult = {
          valid: false,
          message: action.payload,
        };
      });
  },
});

export const {
  clearAccessError,
  resetAccessSuccess,
  resetAccessCredential,
  resetVerificationResult,
} = accessSlice.actions;

export default accessSlice.reducer;