import React, { useState, useEffect } from 'react';
import { Box, Card, CardContent, Typography, Grid } from '@mui/material';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Alert } from '../ui/Alert';
import { useAuth } from '../../context/AuthContext';
import { ProfileUpdateData, ApiError } from '../../types/auth';
import { colors } from '../../config/colors';

export const ProfileEdit: React.FC = () => {
  const { user, updateProfile } = useAuth();

  const [formData, setFormData] = useState<ProfileUpdateData>({
    first_name: '',
    last_name: '',
    username: '',
    email: '',
  });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [apiError, setApiError] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    if (user) {
      setFormData({
        first_name: user.first_name,
        last_name: user.last_name,
        username: user.username,
        email: user.email,
      });
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
    // Clear field error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: [],
      }));
    }
    setApiError('');
    setSuccessMessage('');
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string[]> = {};

    if (!formData.first_name?.trim()) {
      newErrors.first_name = ['First name is required'];
    }

    if (!formData.last_name?.trim()) {
      newErrors.last_name = ['Last name is required'];
    }

    if (!formData.username?.trim()) {
      newErrors.username = ['Username is required'];
    } else if (formData.username.length < 3) {
      newErrors.username = ['Username must be at least 3 characters'];
    }

    if (!formData.email?.trim()) {
      newErrors.email = ['Email is required'];
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = ['Please enter a valid email address'];
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      setIsLoading(true);
      await updateProfile(formData);
      setSuccessMessage('Profile updated successfully!');
    } catch (error) {
      const apiError = error as ApiError;
      if (apiError.errors) {
        setErrors(apiError.errors);
      } else {
        setApiError(apiError.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return null;
  }

  return (
    <Card
      sx={{
        maxWidth: 500,
        width: '100%',
        boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
      }}
    >
      <CardContent sx={{ padding: 3 }}>
        <Typography
          variant="h5"
          component="h2"
          sx={{
            marginBottom: 1,
            color: colors.typography,
            fontWeight: 600,
          }}
        >
          Edit Profile
        </Typography>

        <Typography
          variant="body2"
          sx={{
            marginBottom: 3,
            color: colors.muted,
          }}
        >
          Update your personal information
        </Typography>

        {apiError && <Alert color="error" message={apiError} sx={{ mb: 2 }} />}

        {successMessage && (
          <Alert color="success" message={successMessage} sx={{ mb: 2 }} />
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <Input
                name="first_name"
                label="First Name"
                value={formData.first_name}
                onChange={handleChange}
                error={!!errors.first_name}
                helperText={errors.first_name?.[0]}
                autoComplete="given-name"
                autoFocus
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <Input
                name="last_name"
                label="Last Name"
                value={formData.last_name}
                onChange={handleChange}
                error={!!errors.last_name}
                helperText={errors.last_name?.[0]}
                autoComplete="family-name"
              />
            </Grid>
          </Grid>

          <Input
            name="username"
            label="Username"
            value={formData.username}
            onChange={handleChange}
            error={!!errors.username}
            helperText={errors.username?.[0]}
            margin="normal"
            autoComplete="username"
          />

          <Input
            name="email"
            type="email"
            label="Email Address"
            value={formData.email}
            onChange={handleChange}
            error={!!errors.email}
            helperText={errors.email?.[0]}
            margin="normal"
            autoComplete="email"
          />

          <Button type="submit" fullWidth loading={isLoading} sx={{ mt: 3 }}>
            Update Profile
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};
