import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Box,
  Card,
  CardContent,
  IconButton,
  Button,
  Tabs,
  Tab,
  Chip,
  List,
  ListItem,
  ListItemText,
  ListItemIcon,
  Divider,
  CircularProgress,
  Alert,
  Fade,
} from '@mui/material';
import {
  Notifications as BellIcon,
  Mail as MailIcon,
  Sms as SmsIcon,
  CheckCircle as CheckIcon,
  MarkEmailRead as ReadAllIcon,
  Circle as DotIcon,
} from '@mui/icons-material';
import api from '../api';
import { useAuth } from '../context/AuthContext';

interface Notification {
  id: string;
  recipientUserId: string;
  title: string;
  message: string;
  type: 'EMAIL' | 'SMS' | 'IN_APP';
  status: 'UNREAD' | 'READ';
  createdAt: string;
}

const Notifications: React.FC = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>('');
  const [activeTab, setActiveTab] = useState<number>(0); // 0: All, 1: Unread, 2: In-App, 3: Email/SMS

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const response = await api.get('/notifications');
      // Sort newest first
      const sorted = response.data.sort(
        (a: Notification, b: Notification) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      setNotifications(sorted);
      setError('');
    } catch (err: any) {
      console.error(err);
      setError('Failed to fetch notifications. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user) {
      fetchNotifications();
    }
  }, [user]);

  const handleMarkAsRead = async (id: string) => {
    try {
      await api.post(`/notifications/${id}/read`);
      setNotifications((prev) =>
        prev.map((n) => (n.id === id ? { ...n, status: 'READ' } : n))
      );
    } catch (err: any) {
      console.error(err);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await api.post('/notifications/read');
      setNotifications((prev) => prev.map((n) => ({ ...n, status: 'READ' })));
    } catch (err: any) {
      console.error(err);
    }
  };

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'EMAIL':
        return <MailIcon sx={{ color: '#10b981' }} />; // Success Green
      case 'SMS':
        return <SmsIcon sx={{ color: '#f59e0b' }} />; // Warning Yellow
      default:
        return <BellIcon sx={{ color: '#6366f1' }} />; // Primary Indigo
    }
  };

  const getNotificationTypeColor = (type: string) => {
    switch (type) {
      case 'EMAIL':
        return 'success';
      case 'SMS':
        return 'warning';
      default:
        return 'primary';
    }
  };

  const handleTabChange = (_event: React.SyntheticEvent, newValue: number) => {
    setActiveTab(newValue);
  };

  const filteredNotifications = notifications.filter((n) => {
    if (activeTab === 0) return true;
    if (activeTab === 1) return n.status === 'UNREAD';
    if (activeTab === 2) return n.type === 'IN_APP';
    if (activeTab === 3) return n.type === 'EMAIL' || n.type === 'SMS';
    return true;
  });

  const unreadCount = notifications.filter((n) => n.status === 'UNREAD').length;

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 6 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 4 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom sx={{ fontWeight: 'bold' }}>
            Notifications Hub
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Stay updated on credential issues, consent updates, and loan approvals.
          </Typography>
        </Box>
        {unreadCount > 0 && (
          <Button
            variant="outlined"
            color="primary"
            startIcon={<ReadAllIcon />}
            onClick={handleMarkAllAsRead}
            sx={{ borderRadius: '20px' }}
          >
            Mark All as Read
          </Button>
        )}
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }} onClose={() => setError('')}>
          {error}
        </Alert>
      )}

      <Card sx={{ borderRadius: 4, overflow: 'hidden', boxShadow: '0 8px 32px 0 rgba(0,0,0,0.37)' }}>
        <Box sx={{ borderBottom: 1, borderColor: 'divider', bgcolor: '#151c2c' }}>
          <Tabs
            value={activeTab}
            onChange={handleTabChange}
            indicatorColor="primary"
            textColor="primary"
            variant="scrollable"
            scrollButtons="auto"
            sx={{ px: 2 }}
          >
            <Tab label="All Notifications" sx={{ py: 2 }} />
            <Tab
              label={
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <span>Unread</span>
                  {unreadCount > 0 && (
                    <Chip
                      label={unreadCount}
                      size="small"
                      color="error"
                      sx={{ height: 18, fontSize: '0.75rem', fontWeight: 'bold' }}
                    />
                  )}
                </Box>
              }
              sx={{ py: 2 }}
            />
            <Tab label="In-App Alerts" sx={{ py: 2 }} />
            <Tab label="Email & SMS Logs" sx={{ py: 2 }} />
          </Tabs>
        </Box>

        <CardContent sx={{ p: 0 }}>
          {loading ? (
            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', py: 8 }}>
              <CircularProgress color="primary" />
            </Box>
          ) : filteredNotifications.length === 0 ? (
            <Box sx={{ textAlign: 'center', py: 8, px: 3 }}>
              <BellIcon sx={{ fontSize: 60, color: 'text.secondary', opacity: 0.3, mb: 2 }} />
              <Typography variant="h6" color="text.secondary" gutterBottom>
                No Notifications Found
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {activeTab === 1
                  ? "You've read all your notifications! Nice job."
                  : "We'll let you know when something important happens."}
              </Typography>
            </Box>
          ) : (
            <List disablePadding>
              {filteredNotifications.map((notification, index) => {
                const isUnread = notification.status === 'UNREAD';
                return (
                  <Fade in={true} timeout={300 + index * 50} key={notification.id}>
                    <Box>
                      <ListItem
                        sx={{
                          py: 2.5,
                          px: 3,
                          bgcolor: isUnread ? 'rgba(99, 102, 241, 0.04)' : 'transparent',
                          transition: 'background-color 0.2s',
                          '&:hover': {
                            bgcolor: isUnread ? 'rgba(99, 102, 241, 0.08)' : 'rgba(255,255,255,0.02)',
                          },
                        }}
                        secondaryAction={
                          isUnread && (
                            <IconButton
                              edge="end"
                              color="primary"
                              title="Mark as Read"
                              onClick={() => handleMarkAsRead(notification.id)}
                              sx={{
                                border: '1px solid',
                                borderColor: 'primary.main',
                                borderRadius: '50%',
                                p: 1,
                                '&:hover': {
                                  bgcolor: 'primary.main',
                                  color: 'white',
                                },
                              }}
                            >
                              <CheckIcon fontSize="small" />
                            </IconButton>
                          )
                        }
                      >
                        <ListItemIcon sx={{ minWidth: 48 }}>
                          {getNotificationIcon(notification.type)}
                        </ListItemIcon>
                        <ListItemText
                          primary={
                            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
                              <Typography
                                variant="subtitle1"
                                sx={{
                                  fontWeight: isUnread ? 700 : 500,
                                  color: isUnread ? 'text.primary' : 'text.secondary',
                                }}
                              >
                                {notification.title}
                              </Typography>
                              <Chip
                                label={notification.type}
                                size="small"
                                color={getNotificationTypeColor(notification.type)}
                                variant="outlined"
                                sx={{ fontSize: '0.65rem', height: 16 }}
                              />
                              {isUnread && (
                                <DotIcon sx={{ color: 'error.main', fontSize: 10 }} />
                              )}
                            </Box>
                          }
                          secondary={
                            <Box>
                              <Typography
                                variant="body2"
                                color={isUnread ? 'text.primary' : 'text.secondary'}
                                sx={{ mb: 1, opacity: isUnread ? 0.95 : 0.7 }}
                              >
                                {notification.message}
                              </Typography>
                              <Typography variant="caption" color="text.secondary">
                                {new Date(notification.createdAt).toLocaleString(undefined, {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </Typography>
                            </Box>
                          }
                        />
                      </ListItem>
                      {index < filteredNotifications.length - 1 && <Divider />}
                    </Box>
                  </Fade>
                );
              })}
            </List>
          )}
        </CardContent>
      </Card>
    </Container>
  );
};

export default Notifications;
