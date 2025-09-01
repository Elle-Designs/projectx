import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { Container } from 'react-bootstrap';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

// Layout Components
import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import Sidebar from './components/layout/Sidebar';

// Auth Screens
import LoginScreen from './screens/auth/LoginScreen';
import RegisterScreen from './screens/auth/RegisterScreen';
import ForgotPasswordScreen from './screens/auth/ForgotPasswordScreen';

// Dashboard Screens
import DashboardScreen from './screens/dashboard/DashboardScreen';

// Property Screens
import PropertyListScreen from './screens/property/PropertyListScreen';
import PropertyDetailScreen from './screens/property/PropertyDetailScreen';
import PropertyCreateScreen from './screens/property/PropertyCreateScreen';
import PropertyEditScreen from './screens/property/PropertyEditScreen';

// Tenant Screens
import TenantListScreen from './screens/tenant/TenantListScreen';
import TenantDetailScreen from './screens/tenant/TenantDetailScreen';
import TenantCreateScreen from './screens/tenant/TenantCreateScreen';
import TenantEditScreen from './screens/tenant/TenantEditScreen';

// Payment Screens
import PaymentListScreen from './screens/payment/PaymentListScreen';
import PaymentDetailScreen from './screens/payment/PaymentDetailScreen';
import PaymentCreateScreen from './screens/payment/PaymentCreateScreen';
import MpesaPaymentScreen from './screens/payment/MpesaPaymentScreen';

// Expense Screens
import ExpenseListScreen from './screens/expense/ExpenseListScreen';
import ExpenseDetailScreen from './screens/expense/ExpenseDetailScreen';
import ExpenseCreateScreen from './screens/expense/ExpenseCreateScreen';
import ExpenseEditScreen from './screens/expense/ExpenseEditScreen';

// Access Control Screens
import AccessListScreen from './screens/access/AccessListScreen';
import AccessDetailScreen from './screens/access/AccessDetailScreen';
import AccessCreateScreen from './screens/access/AccessCreateScreen';
import AccessEditScreen from './screens/access/AccessEditScreen';

// Tenant Portal Screens
import TenantPortalScreen from './screens/tenant/TenantPortalScreen';
import TenantPaymentScreen from './screens/tenant/TenantPaymentScreen';
import TenantAccessScreen from './screens/tenant/TenantAccessScreen';

const App = () => {
  return (
    <Router>
      <ToastContainer position="top-right" autoClose={5000} />
      <Header />
      <div className="app-container">
        <Sidebar />
        <main className="main-content">
          <Container>
            <Routes>
              {/* Auth Routes */}
              <Route path="/login" element={<LoginScreen />} />
              <Route path="/register" element={<RegisterScreen />} />
              <Route path="/forgot-password" element={<ForgotPasswordScreen />} />

              {/* Dashboard Routes */}
              <Route path="/" element={<DashboardScreen />} />
              <Route path="/dashboard" element={<DashboardScreen />} />

              {/* Property Routes */}
              <Route path="/properties" element={<PropertyListScreen />} />
              <Route path="/properties/:id" element={<PropertyDetailScreen />} />
              <Route path="/properties/create" element={<PropertyCreateScreen />} />
              <Route path="/properties/:id/edit" element={<PropertyEditScreen />} />

              {/* Tenant Routes */}
              <Route path="/tenants" element={<TenantListScreen />} />
              <Route path="/tenants/:id" element={<TenantDetailScreen />} />
              <Route path="/tenants/create" element={<TenantCreateScreen />} />
              <Route path="/tenants/:id/edit" element={<TenantEditScreen />} />

              {/* Payment Routes */}
              <Route path="/payments" element={<PaymentListScreen />} />
              <Route path="/payments/:id" element={<PaymentDetailScreen />} />
              <Route path="/payments/create" element={<PaymentCreateScreen />} />
              <Route path="/payments/mpesa" element={<MpesaPaymentScreen />} />

              {/* Expense Routes */}
              <Route path="/expenses" element={<ExpenseListScreen />} />
              <Route path="/expenses/:id" element={<ExpenseDetailScreen />} />
              <Route path="/expenses/create" element={<ExpenseCreateScreen />} />
              <Route path="/expenses/:id/edit" element={<ExpenseEditScreen />} />

              {/* Access Control Routes */}
              <Route path="/access" element={<AccessListScreen />} />
              <Route path="/access/:id" element={<AccessDetailScreen />} />
              <Route path="/access/create" element={<AccessCreateScreen />} />
              <Route path="/access/:id/edit" element={<AccessEditScreen />} />

              {/* Tenant Portal Routes */}
              <Route path="/tenant-portal" element={<TenantPortalScreen />} />
              <Route path="/tenant-portal/payments" element={<TenantPaymentScreen />} />
              <Route path="/tenant-portal/access" element={<TenantAccessScreen />} />
            </Routes>
          </Container>
        </main>
      </div>
      <Footer />
    </Router>
  );
};

export default App;