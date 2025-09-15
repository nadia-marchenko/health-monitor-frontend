import React, { useMemo, useState } from 'react';
import {
  Box,
  Typography,
  Container,
  Grid,
  Card,
  CardContent,
  Avatar,
  Divider,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { ChangePassword } from './auth/ChangePassword';
import { ProfileEdit } from './auth/ProfileEdit';
import { PageLayout } from './ui/PageLayout';
import { colors } from '../config/colors';
import { Button } from './ui/Button';
import { useNavigate } from 'react-router-dom';
import { PATHS } from '../config/paths';
import { toast } from 'react-hot-toast';

export const Profile: React.FC = () => {
  const { user, deleteAccount } = useAuth();
  const [activeTab, setActiveTab] = useState<'profile' | 'password'>('profile');
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();

  const requiresPassword = useMemo(() => {
    // If backend exposes whether user has a usable password, prefer that.
    // Fallback heuristic: if the user registered with email/password, we expect a password.
    return true;
  }, []);

  const handleDelete = async () => {
    try {
      setSubmitting(true);
      setError(null);
      await deleteAccount(requiresPassword ? password : undefined);
      toast.success('Account deleted successfully');
      navigate(PATHS.LOGIN, { replace: true });
    } catch (e: any) {
      const msg = e?.errors?.password?.[0] || e?.message || 'Failed to delete account';
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PageLayout title="Profile" description="Manage your health monitoring profile and settings" backTo={true}>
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

              <Divider sx={{ my: 2 }} />

              <Box sx={{ display: 'flex', gap: 1 }}>
                <Button
                  variant="outlined"
                  color="gray"
                  size="small"
                  onClick={() => setActiveTab('profile')}
                >
                  Edit profile
                </Button>
                <Button
                  variant="outlined"
                  color="error"
                  size="small"
                  onClick={() => setConfirmOpen(true)}
                >
                  Delete account
                </Button>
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

      <Dialog open={confirmOpen} onClose={() => setConfirmOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle sx={{ fontWeight: 600 }}>Confirm account deletion</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 2 }}>
            This action is permanent. Your data will be deleted. Continue?
          </Typography>
          {requiresPassword && (
            <TextField
              type="password"
              label="Current password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              fullWidth
              autoFocus
              margin="dense"
            />
          )}
          {error && (
            <Typography variant="body2" color="error" sx={{ mt: 1 }}>
              {error}
            </Typography>
          )}
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button variant="text" color="gray" onClick={() => setConfirmOpen(false)} disabled={submitting}>
            Cancel
          </Button>
          <Button
            variant="contained"
            color="error"
            onClick={handleDelete}
            loading={submitting}
            disabled={requiresPassword && password.length === 0}
          >
            Delete
          </Button>
        </DialogActions>
      </Dialog>
    </PageLayout>
  );
};
