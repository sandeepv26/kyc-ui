import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  IconButton,
  Badge,
  Box,
  Container,
  Avatar,
  Menu,
  MenuItem,
  Chip,
  Divider,
} from '@mui/material';
import {
  Security as SecurityIcon,
  Notifications as NotificationsIcon,
  AccountBalanceWallet as WalletIcon,
  Description as DocIcon,
  Gavel as AuditIcon,
  Logout as LogoutIcon,
  AssignmentTurnedIn as VerifiedIcon,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import api from '../api';

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [unreadCount, setUnreadCount] = useState(0);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  useEffect(() => {
    if (user) {
      fetchUnreadCount();
      const interval = setInterval(fetchUnreadCount, 15000); // Check notifications every 15s
      return () => clearInterval(interval);
    }
  }, [user]);

  const fetchUnreadCount = async () => {
    try {
      const response = await api.get('/notifications/unread');
      setUnreadCount(response.data.length);
    } catch (e) {
      console.error('Error fetching unread notification count', e);
    }
  };

  const handleMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = () => {
    handleMenuClose();
    logout();
    navigate('/login');
  };

  const getRoleLabel = (role: string) => {
    switch (role) {
      case 'ROLE_CUSTOMER':
        return 'Customer';
      case 'ROLE_ISSUER':
        return 'KYC Issuer';
      case 'ROLE_BANK_OFFICER':
        return 'Bank Officer';
      case 'ROLE_ADMIN':
        return 'Admin';
      default:
        return 'User';
    }
  };

  const isSelected = (path: string) => location.pathname.startsWith(path);

  if (!user) return null;

  return (
    <AppBar position="sticky">
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ justifyContent: 'space-between' }}>
          {/* Logo */}
          <Box
            sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
            onClick={() => navigate('/')}
          >
            <SecurityIcon
              sx={{
                mr: 1,
                fontSize: 28,
                color: 'secondary.main',
                filter: 'drop-shadow(0 0 8px rgba(20, 184, 166, 0.5))',
              }}
            />
            <Typography
              variant="h6"
              noWrap
              sx={{
                fontFamily: '"Outfit", sans-serif',
                fontWeight: 800,
                background: 'linear-gradient(90deg, #f3f4f6 0%, #a5f3fc 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                letterSpacing: '.05rem',
              }}
            >
              TrustID
            </Typography>
            <Chip
              label="Ledger"
              size="small"
              sx={{
                ml: 1,
                height: 18,
                fontSize: '10px',
                fontWeight: 700,
                backgroundColor: 'rgba(20, 184, 166, 0.1)',
                border: '1px solid rgba(20, 184, 166, 0.2)',
                color: 'secondary.main',
              }}
            />
          </Box>

          {/* Nav Links (Desktop) */}
          <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
            {user.role === 'ROLE_CUSTOMER' && (
              <>
                <Button
                  startIcon={<WalletIcon />}
                  sx={{
                    color: isSelected('/customer') ? 'primary.light' : 'text.secondary',
                    fontWeight: isSelected('/customer') ? 700 : 500,
                    borderBottom: isSelected('/customer') ? '2px solid' : 'none',
                    borderRadius: 0,
                    borderColor: 'primary.main',
                  }}
                  onClick={() => navigate('/customer')}
                >
                  My Wallet & KYC
                </Button>
              </>
            )}

            {user.role === 'ROLE_ISSUER' && (
              <Button
                startIcon={<DocIcon />}
                sx={{
                  color: isSelected('/issuer') ? 'primary.light' : 'text.secondary',
                  fontWeight: isSelected('/issuer') ? 700 : 500,
                  borderBottom: isSelected('/issuer') ? '2px solid' : 'none',
                  borderRadius: 0,
                  borderColor: 'primary.main',
                }}
                onClick={() => navigate('/issuer')}
              >
                Verification Desk
              </Button>
            )}

            {(user.role === 'ROLE_BANK_OFFICER' || user.role === 'ROLE_ADMIN') && (
              <Button
                startIcon={<VerifiedIcon />}
                sx={{
                  color: isSelected('/bank') ? 'primary.light' : 'text.secondary',
                  fontWeight: isSelected('/bank') ? 700 : 500,
                  borderBottom: isSelected('/bank') ? '2px solid' : 'none',
                  borderRadius: 0,
                  borderColor: 'primary.main',
                }}
                onClick={() => navigate('/bank')}
              >
                Audit Console
              </Button>
            )}

            {/* Public/Shared Links */}
            <Button
              startIcon={<AuditIcon />}
              sx={{
                color: isSelected('/blockchain') ? 'primary.light' : 'text.secondary',
                fontWeight: isSelected('/blockchain') ? 700 : 500,
                borderBottom: isSelected('/blockchain') ? '2px solid' : 'none',
                borderRadius: 0,
                borderColor: 'primary.main',
              }}
              onClick={() => navigate('/blockchain')}
            >
              Ledger Blocks
            </Button>
          </Box>

          {/* User Profile and Notifications */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Notification Badge */}
            <IconButton
              size="large"
              color="inherit"
              onClick={() => navigate('/notifications')}
              sx={{
                color: unreadCount > 0 ? 'secondary.main' : 'text.secondary',
                '&:hover': { color: 'text.primary' },
              }}
            >
              <Badge badgeContent={unreadCount} color="error">
                <NotificationsIcon />
              </Badge>
            </IconButton>

            {/* User Dropdown */}
            <IconButton onClick={handleMenuOpen} sx={{ p: 0, ml: 1 }}>
              <Avatar
                sx={{
                  bgcolor: 'primary.main',
                  width: 36,
                  height: 36,
                  fontSize: 14,
                  fontWeight: 700,
                  border: '2px solid',
                  borderColor: 'secondary.main',
                }}
              >
                {user.username.substring(0, 2).toUpperCase()}
              </Avatar>
            </IconButton>

            <Menu
              anchorEl={anchorEl}
              open={Boolean(anchorEl)}
              onClose={handleMenuClose}
              slotProps={{
                paper: {
                  sx: {
                    mt: 1.5,
                    minWidth: 200,
                    border: '1px solid #1f2937',
                    backgroundColor: '#111827',
                    boxShadow: '0 10px 40px rgba(0,0,0,0.5)',
                  },
                },
              }}
              transformOrigin={{ horizontal: 'right', vertical: 'top' }}
              anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
            >
              <Box sx={{ px: 2, py: 1.5 }}>
                <Typography variant="subtitle1" noWrap sx={{ fontWeight: 700 }}>
                  {user.username}
                </Typography>
                <Typography variant="body2" color="text.secondary" noWrap sx={{ mb: 1 }}>
                  {user.email}
                </Typography>
                <Chip
                  label={getRoleLabel(user.role)}
                  color={
                    user.role === 'ROLE_CUSTOMER'
                      ? 'secondary'
                      : user.role === 'ROLE_ISSUER'
                      ? 'warning'
                      : 'primary'
                  }
                  size="small"
                  sx={{ fontWeight: 600, height: 20 }}
                />
              </Box>
              <Divider sx={{ my: 1 }} />
              <MenuItem onClick={() => { handleMenuClose(); navigate('/notifications'); }}>
                Notifications
              </MenuItem>
              <MenuItem onClick={handleLogout}>
                <LogoutIcon sx={{ fontSize: 18, mr: 1, color: 'text.secondary' }} />
                Sign Out
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </Container>
    </AppBar>
  );
};

export default Navbar;
