import React, { useState } from 'react';
import {
  Box,
  Typography,
  Container,
  Grid,
  Card,
  CardContent,
  Avatar,
  Divider,
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { ChangePassword } from './auth/ChangePassword';
import { ProfileEdit } from './auth/ProfileEdit';
import { Header } from './ui/Header';
import { colors } from '../config/colors';

export const Profile: React.FC = () => {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile');

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: colors.background }}>
      <Header />

      <Container maxWidth="lg" sx={{ py: 4, mt: 8 }}>
        <Typography
          variant="h4"
          component="h1"
          sx={{
            mb: 1,
            color: colors.typography,
            fontWeight: 700,
            fontFamily: 'Space Grotesk, system-ui, sans-serif',
          }}
        >
          Profile
        </Typography>

        <Typography
          variant="body1"
          sx={{
            mb: 4,
            color: colors.muted,
            fontFamily: 'Inter, system-ui, sans-serif',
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
                    <Typography variant="h6" sx={{ fontWeight: 600, fontFamily: 'Inter, system-ui, sans-serif' }}>
                      {user?.first_name} {user?.last_name}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                      @{user?.username}
                    </Typography>
                  </Box>
                </Box>

                <Divider sx={{ my: 2 }} />

                <Box sx={{ mb: 1 }}>
                  <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                    Email
                  </Typography>
                  <Typography variant="body1" sx={{ fontFamily: 'Inter, system-ui, sans-serif' }}>{user?.email}</Typography>
                </Box>

                <Box>
                  <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                    Member since
                  </Typography>
                  <Typography variant="body1" sx={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                    {user?.created_at
                      ? new Date(user.created_at).toLocaleDateString()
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
