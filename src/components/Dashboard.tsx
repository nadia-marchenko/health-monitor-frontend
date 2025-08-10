import React, { useState } from 'react';
import {
  Box,
  Typography,
  Container,
  AppBar,
  Toolbar,
  IconButton,
  Menu,
  MenuItem,
  Avatar,
  Grid,
  Card,
  CardContent,
  Divider,
} from '@mui/material';
import { AccountCircle, ExitToApp, Settings } from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { ChangePassword } from './auth/ChangePassword';
import { ProfileEdit } from './auth/ProfileEdit';
import { colors } from '../config/colors';

export const Dashboard: React.FC = () => {
  const { user, logout } = useAuth();
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile');

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleLogout = async () => {
    handleClose();
    await logout();
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: colors.background }}>
      <AppBar
        position="static"
        sx={{
          backgroundColor: colors.white,
          boxShadow: '0 2px 10px rgba(0, 0, 0, 0.1)',
        }}
      >
        <Toolbar>
          <Typography
            variant="h6"
            component="div"
            sx={{
              flexGrow: 1,
              color: colors.primary,
              fontWeight: 700,
            }}
          >
            Health Monitor
          </Typography>

          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <Typography
              variant="body2"
              sx={{
                color: colors.typography,
                display: { xs: 'none', sm: 'block' },
              }}
            >
              Welcome, {user?.first_name}
            </Typography>

            <IconButton
              size="large"
              aria-label="account of current user"
              aria-controls="menu-appbar"
              aria-haspopup="true"
              onClick={handleMenu}
              sx={{ color: colors.primary }}
            >
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  backgroundColor: colors.primary,
                  fontSize: '0.875rem',
                }}
              >
                {user?.first_name?.[0]}
                {user?.last_name?.[0]}
              </Avatar>
            </IconButton>

            <Menu
              id="menu-appbar"
              anchorEl={anchorEl}
              anchorOrigin={{
                vertical: 'bottom',
                horizontal: 'right',
              }}
              keepMounted
              transformOrigin={{
                vertical: 'top',
                horizontal: 'right',
              }}
              open={Boolean(anchorEl)}
              onClose={handleClose}
            >
              <MenuItem onClick={handleClose}>
                <AccountCircle sx={{ mr: 1 }} />
                Profile
              </MenuItem>
              <MenuItem onClick={handleLogout}>
                <ExitToApp sx={{ mr: 1 }} />
                Logout
              </MenuItem>
            </Menu>
          </Box>
        </Toolbar>
      </AppBar>

      <Container maxWidth="lg" sx={{ py: 4 }}>
        <Typography
          variant="h4"
          component="h1"
          sx={{
            mb: 1,
            color: colors.typography,
            fontWeight: 700,
          }}
        >
          Dashboard
        </Typography>

        <Typography
          variant="body1"
          sx={{
            mb: 4,
            color: colors.muted,
          }}
        >
          Manage your health monitoring profile and settings
        </Typography>

        <Grid container spacing={4}>
          {/* User Info Card */}
          <Grid item xs={12} md={4}>
            <Card sx={{ height: 'fit-content' }}>
              <CardContent sx={{ p: 3 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar
                    sx={{
                      width: 60,
                      height: 60,
                      backgroundColor: colors.primary,
                      fontSize: '1.5rem',
                      mr: 2,
                    }}
                  >
                    {user?.first_name?.[0]}
                    {user?.last_name?.[0]}
                  </Avatar>
                  <Box>
                    <Typography variant="h6" sx={{ fontWeight: 600 }}>
                      {user?.first_name} {user?.last_name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      @{user?.username}
                    </Typography>
                  </Box>
                </Box>

                <Divider sx={{ my: 2 }} />

                <Box sx={{ mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Email
                  </Typography>
                  <Typography variant="body1">{user?.email}</Typography>
                </Box>

                <Box>
                  <Typography variant="body2" color="text.secondary">
                    Member since
                  </Typography>
                  <Typography variant="body1">
                    {user?.date_joined
                      ? new Date(user.date_joined).toLocaleDateString()
                      : 'N/A'}
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          {/* Settings Panel */}
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent sx={{ p: 0 }}>
                <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
                  <Box sx={{ display: 'flex', px: 3, py: 2 }}>
                    <Box
                      component="button"
                      onClick={() => setActiveTab('profile')}
                      sx={{
                        px: 2,
                        py: 1,
                        mr: 1,
                        backgroundColor:
                          activeTab === 'profile'
                            ? colors.primary
                            : 'transparent',
                        color:
                          activeTab === 'profile'
                            ? colors.white
                            : colors.typography,
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: 500,
                        transition: 'all 0.2s',
                        '&:hover': {
                          backgroundColor:
                            activeTab === 'profile'
                              ? colors.primary
                              : colors.gray[100],
                        },
                      }}
                    >
                      Edit Profile
                    </Box>
                    <Box
                      component="button"
                      onClick={() => setActiveTab('password')}
                      sx={{
                        px: 2,
                        py: 1,
                        backgroundColor:
                          activeTab === 'password'
                            ? colors.primary
                            : 'transparent',
                        color:
                          activeTab === 'password'
                            ? colors.white
                            : colors.typography,
                        border: 'none',
                        borderRadius: '8px',
                        cursor: 'pointer',
                        fontWeight: 500,
                        transition: 'all 0.2s',
                        '&:hover': {
                          backgroundColor:
                            activeTab === 'password'
                              ? colors.primary
                              : colors.gray[100],
                        },
                      }}
                    >
                      Change Password
                    </Box>
                  </Box>
                </Box>

                <Box sx={{ p: 3 }}>
                  {activeTab === 'profile' && <ProfileEdit />}
                  {activeTab === 'password' && <ChangePassword />}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};
