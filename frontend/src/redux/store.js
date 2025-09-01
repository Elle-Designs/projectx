import { configureStore } from '@reduxjs/toolkit';
import { combineReducers } from 'redux';

// Import reducers (we'll create these next)
import authReducer from './slices/authSlice';
import propertyReducer from './slices/propertySlice';
import tenantReducer from './slices/tenantSlice';
import paymentReducer from './slices/paymentSlice';
import expenseReducer from './slices/expenseSlice';
import accessReducer from './slices/accessSlice';

const rootReducer = combineReducers({
  auth: authReducer,
  property: propertyReducer,
  tenant: tenantReducer,
  payment: paymentReducer,
  expense: expenseReducer,
  access: accessReducer,
});

const store = configureStore({
  reducer: rootReducer,
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware({
      serializableCheck: false,
    }),
});

export default store;