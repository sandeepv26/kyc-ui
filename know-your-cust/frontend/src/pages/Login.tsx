import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  Container,
  Card,
  CardContent,
  Typography,
  TextField,
  Button,
  Box,
  Tabs,
  Tab,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  Snackbar,
  Grid,
} from '@mui/material';
import { Security as SecurityIcon } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';

export const Login: React.FC = () => {
  const { login, register, user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [tab, setTab] = useState(0); // 0 = Login, 1 = Register

  // Login Form States
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');

  // Register Form States
  const [regUsername, setRegUsername] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regRole, setRegRole] = useState('ROLE_CUSTOMER');
  const [regFullName, setRegFullName] = useState('');
  const [regPhone, setRegPhone] = useState('');
  const [regPassport, setRegPassport] = useState('');
  const [regAddress, setRegAddress] = useState('');
  const [regInstName, setRegInstName] = useState('');
  const [regInstType, setRegInstType] = useState('GOVERNMENT');

  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);
  const [submitting, setLoading] = useState(false);

  // Redirect if already logged in
  React.useEffect(() => {
    if (user) {
      const from = (location.state as any)?.from?.pathname;
      if (from) {
        navigate(from, { replace: true });
      } else {
        const homeMap: Record<string, string> = {
          ROLE_CUSTOMER: '/customer',
          ROLE_ISSUER: '/issuer',
          ROLE_BANK_OFFICER: '/bank',
          ROLE_ADMIN: '/bank',
        };
        navigate(homeMap[user.role] || '/customer', { replace: true });
      }
    }
  }, [user, navigate, location]);

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setTab(newValue);
    setError(null);
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !password) {
      setError('Username and password are required');
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const session = await login({ username, password });
      setSuccessMsg('Logged in successfully!');
      
      const homeMap: Record<string, string> = {
        ROLE_CUSTOMER: '/customer',
        ROLE_ISSUER: '/issuer',
        ROLE_BANK_OFFICER: '/bank',
        ROLE_ADMIN: '/bank',
      };
      setTimeout(() => navigate(homeMap[session.role] || '/customer', { replace: true }), 500);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Authentication failed. Please verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regUsername || !regPassword || !regEmail) {
      setError('Username, password, and email are required');
      return;
    }

    setLoading(true);
    setError(null);

    const payload: any = {
      username: regUsername,
      password: regPassword,
      email: regEmail,
      role: regRole,
    };

    if (regRole === 'ROLE_CUSTOMER') {
      payload.fullName = regFullName;
      payload.phone = regPhone;
      payload.passportNumber = regPassport;
      payload.address = regAddress;
    } else if (regRole === 'ROLE_ISSUER') {
      payload.institutionName = regInstName;
      payload.institutionType = regInstType;
    }

    try {
      const session = await register(payload);
      setSuccessMsg('Account created successfully!');
      
      const homeMap: Record<string, string> = {
        ROLE_CUSTOMER: '/customer',
        ROLE_ISSUER: '/issuer',
        ROLE_BANK_OFFICER: '/bank',
        ROLE_ADMIN: '/bank',
      };
      setTimeout(() => navigate(homeMap[session.role] || '/customer', { replace: true }), 500);
    } catch (err: any) {
      setError(err.response?.data?.error || 'Registration failed. Check if username or email is already in use.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container maxWidth="sm" sx={{ py: 10 }}>
      {/* Brand Header */}
      <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', mb: 4 }}>
        <Box
          sx={{
            p: 2,
            borderRadius: '50%',
            bgcolor: 'rgba(99, 102, 241, 0.1)',
            border: '2px solid',
            borderColor: 'primary.main',
            boxShadow: '0 0 20px rgba(99, 102, 241, 0.25)',
            mb: 2,
          }}
        >
          <SecurityIcon sx={{ fontSize: 40, color: 'primary.light' }} />
        </Box>
        <Typography
          variant="h4"
          sx={{
            fontFamily: '"Outfit", sans-serif',
            fontWeight: 800,
            textAlign: 'center',
            letterSpacing: '-0.03em',
          }}
        >
          TrustID Reusable KYC Ledger
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ textAlign: 'center', mt: 1 }}>
          Secure, Customer-controlled verifiable credentials
        </Typography>
      </Box>

      {/* Main Authentication Card */}
      <Card>
        <Tabs
          value={tab}
          onChange={handleTabChange}
          indicatorColor="secondary"
          textColor="secondary"
          variant="fullWidth"
          sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#151c2c' }}
        >
          <Tab label="Sign In" sx={{ py: 2, fontWeight: 600 }} />
          <Tab label="Register Wallet" sx={{ py: 2, fontWeight: 600 }} />
        </Tabs>
        <CardContent sx={{ p: 4 }}>
          {error && (
            <Alert severity="error" sx={{ mb: 3 }}>
              {error}
            </Alert>
          )}

          {/* Login Form */}
          {tab === 0 && (
            <Box component="form" onSubmit={handleLoginSubmit} noValidate>
              <TextField
                margin="normal"
                required
                fullWidth
                label="Username"
                autoComplete="username"
                autoFocus
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                sx={{ mb: 2 }}
              />
              <TextField
                margin="normal"
                required
                fullWidth
                label="Password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                sx={{ mb: 3 }}
              />
              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={submitting}
                sx={{
                  py: 1.5,
                  background: 'linear-gradient(45deg, #4f46e5 0%, #6366f1 100%)',
                  fontWeight: 700,
                  fontSize: 16,
                }}
              >
                {submitting ? 'Authenticating...' : 'Sign In'}
              </Button>
            </Box>
          )}

          {/* Register Form */}
          {tab === 1 && (
            <Box component="form" onSubmit={handleRegisterSubmit} noValidate>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    required
                    fullWidth
                    label="Username"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                  />
                </Grid>
                <Grid size={{ xs: 12, sm: 6 }}>
                  <TextField
                    required
                    fullWidth
                    label="Password"
                    type="password"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                  />
                </Grid>
                <Grid size={12}>
                  <TextField
                    required
                    fullWidth
                    label="Email Address"
                    type="email"
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                  />
                </Grid>
                <Grid size={12}>
                  <FormControl fullWidth>
                    <InputLabel id="role-select-label">Account Role</InputLabel>
                    <Select
                      labelId="role-select-label"
                      value={regRole}
                      label="Account Role"
                      onChange={(e) => setRegRole(e.target.value)}
                    >
                      <MenuItem value="ROLE_CUSTOMER">Customer (Wallet Holder)</MenuItem>
                      <MenuItem value="ROLE_ISSUER">Credential Issuer (Verification Bureau)</MenuItem>
                      <MenuItem value="ROLE_BANK_OFFICER">Bank Officer (Product Approver)</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>

                {/* Customer Fields */}
                {regRole === 'ROLE_CUSTOMER' && (
                  <>
                    <Grid size={12}>
                      <TextField
                        fullWidth
                        label="Full Legal Name"
                        placeholder="Johnathan Doe"
                        value={regFullName}
                        onChange={(e) => setRegFullName(e.target.value)}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        label="Phone Number"
                        value={regPhone}
                        onChange={(e) => setRegPhone(e.target.value)}
                      />
                    </Grid>
                    <Grid size={{ xs: 12, sm: 6 }}>
                      <TextField
                        fullWidth
                        label="Passport Number"
                        value={regPassport}
                        onChange={(e) => setRegPassport(e.target.value)}
                      />
                    </Grid>
                    <Grid size={12}>
                      <TextField
                        fullWidth
                        multiline
                        rows={2}
                        label="Residential Address"
                        value={regAddress}
                        onChange={(e) => setRegAddress(e.target.value)}
                      />
                    </Grid>
                  </>
                )}

                {/* Issuer Fields */}
                {regRole === 'ROLE_ISSUER' && (
                  <>
                    <Grid size={12}>
                      <TextField
                        fullWidth
                        label="Institution Name"
                        placeholder="Government Identification Office"
                        value={regInstName}
                        onChange={(e) => setRegInstName(e.target.value)}
                      />
                    </Grid>
                    <Grid size={12}>
                      <FormControl fullWidth>
                        <InputLabel id="inst-type-label">Institution Type</InputLabel>
                        <Select
                          labelId="inst-type-label"
                          value={regInstType}
                          label="Institution Type"
                          onChange={(e) => setRegInstType(e.target.value)}
                        >
                          <MenuItem value="GOVERNMENT">Government Bureau (Identity)</MenuItem>
                          <MenuItem value="EMPLOYER">Corporate Employer (Employment)</MenuItem>
                          <MenuItem value="BANK">National Bank (Income)</MenuItem>
                          <MenuItem value="UTILITY">Utility Corporation (Address)</MenuItem>
                        </Select>
                      </FormControl>
                    </Grid>
                  </>
                )}
              </Grid>

              <Button
                type="submit"
                fullWidth
                variant="contained"
                size="large"
                disabled={submitting}
                sx={{
                  mt: 4,
                  py: 1.5,
                  background: 'linear-gradient(45deg, #14b8a6 0%, #0d9488 100%)',
                  fontWeight: 700,
                  fontSize: 16,
                }}
              >
                {submitting ? 'Registering Account...' : 'Create Secure Wallet'}
              </Button>
            </Box>
          )}
        </CardContent>
      </Card>

      <Snackbar
        open={Boolean(successMsg)}
        autoHideDuration={3000}
        onClose={() => setSuccessMsg(null)}
      >
        <Alert severity="success" sx={{ width: '100%' }}>
          {successMsg}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default Login;
