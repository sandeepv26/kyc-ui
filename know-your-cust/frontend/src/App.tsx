import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { ThemeProvider } from '@mui/material/styles';
import CssBaseline from '@mui/material/CssBaseline';
import Box from '@mui/material/Box';

import theme from './theme';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import ProtectedRoute from './components/ProtectedRoute';

// Pages
import Login from './pages/Login';
import CustomerDashboard from './pages/CustomerDashboard';
import IssuerDashboard from './pages/IssuerDashboard';
import BankDashboard from './pages/BankDashboard';
import BlockchainAudit from './pages/BlockchainAudit';
import Notifications from './pages/Notifications';

// Simple component to redirect '/' based on authenticated user's role
const HomeRedirect: React.FC = () => {
  const { user, loading } = useAuth();

  if (loading) return null;

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  const homeMap: Record<string, string> = {
    ROLE_CUSTOMER: '/customer',
    ROLE_ISSUER: '/issuer',
    ROLE_BANK_OFFICER: '/bank',
    ROLE_ADMIN: '/bank',
  };

  return <Navigate to={homeMap[user.role] || '/login'} replace />;
};

const AppContent: React.FC = () => {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh', bgcolor: 'background.default' }}>
      <Navbar />
      <Box sx={{ flexGrow: 1, py: 3 }}>
        <Routes>
          <Route path="/login" element={<Login />} />
          
          <Route
            path="/customer"
            element={
              <ProtectedRoute allowedRoles={['ROLE_CUSTOMER']}>
                <CustomerDashboard />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/issuer"
            element={
              <ProtectedRoute allowedRoles={['ROLE_ISSUER']}>
                <IssuerDashboard />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/bank"
            element={
              <ProtectedRoute allowedRoles={['ROLE_BANK_OFFICER', 'ROLE_ADMIN']}>
                <BankDashboard />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/blockchain"
            element={
              <ProtectedRoute>
                <BlockchainAudit />
              </ProtectedRoute>
            }
          />
          
          <Route
            path="/notifications"
            element={
              <ProtectedRoute>
                <Notifications />
              </ProtectedRoute>
            }
          />
          
          <Route path="/" element={<HomeRedirect />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Box>
    </Box>
  );
};

const App: React.FC = () => {
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <BrowserRouter>
        <AuthProvider>
          <AppContent />
        </AuthProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
};

export default App;
