import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Link,
  Divider,
  Grid,
} from '@mui/material';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Alert } from '../ui/Alert';
import { useAuth } from '../../context/AuthContext';
import { RegisterData, ApiError } from '../../types/auth';
import { colors } from '../../config/colors';
// Logo import - using public path

export const SignUp: React.FC = () => {
  const { register, isLoading } = useAuth();

  const [formData, setFormData] = useState<RegisterData>({
    username: '',
    email: '',
    first_name: '',
    last_name: '',
    password: '',
    password_confirm: '',
  });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [apiError, setApiError] = useState<string>('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev: RegisterData) => ({
      ...prev,
      [name]: value,
    }));
    // Clear field error when user starts typing
    if (errors[name]) {
      setErrors((prev: Record<string, string[]>) => ({
        ...prev,
        [name]: [],
      }));
    }
    setApiError('');
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string[]> = {};

    if (!formData.username) {
      newErrors.username = ['Username is required'];
    } else if (formData.username.length < 3) {
      newErrors.username = ['Username must be at least 3 characters'];
    }

    if (!formData.email) {
      newErrors.email = ['Email is required'];
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = ['Please enter a valid email address'];
    }

    if (!formData.first_name) {
      newErrors.first_name = ['First name is required'];
    }

    if (!formData.last_name) {
      newErrors.last_name = ['Last name is required'];
    }

    if (!formData.password) {
      newErrors.password = ['Password is required'];
    } else if (formData.password.length < 8) {
      newErrors.password = ['Password must be at least 8 characters'];
    }

    if (!formData.password_confirm) {
      newErrors.password_confirm = ['Please confirm your password'];
    } else if (formData.password !== formData.password_confirm) {
      newErrors.password_confirm = ['Passwords do not match'];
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
      await register(formData);
      // Let the PublicRoute component handle the redirect
      // This prevents redirect loops and uses the proper location state
    } catch (error) {
      const apiError = error as ApiError;
      if (apiError.errors) {
        setErrors(apiError.errors);
      } else {
        setApiError(apiError.message);
      }
    }
  };

  return (
    <Box
      sx={{
        minHeight: '100vh',
        backgroundColor: colors.background,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 2,
      }}
    >
      <Card
        sx={{
          maxWidth: 500,
          width: '100%',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.1)',
        }}
      >
        <CardContent sx={{ padding: 4 }}>
          <Box sx={{ display: 'flex', justifyContent: 'center', mb: 2 }}>
            <img
              src="/logo-icon.svg"
              alt="Health Monitor Logo"
              style={{
                height: '48px',
                width: '48px',
              }}
            />
          </Box>

          <Typography
            variant="h4"
            component="h1"
            sx={{
              textAlign: 'center',
              marginBottom: 1,
              color: colors.typography,
              fontWeight: 700,
              fontFamily: 'Space Grotesk, system-ui, sans-serif',
            }}
          >
            Create Account
          </Typography>

          <Typography
            variant="body2"
            sx={{
              textAlign: 'center',
              marginBottom: 3,
              color: colors.muted,
              fontFamily: 'Inter, system-ui, sans-serif',
            }}
          >
            Join Health Monitor to track your wellness journey
          </Typography>

          {apiError && (
            <Alert color="error" message={apiError} sx={{ mb: 2 }} />
          )}

          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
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

            <Input
              name="password"
              type="password"
              label="Password"
              value={formData.password}
              onChange={handleChange}
              error={!!errors.password}
              helperText={errors.password?.[0]}
              margin="normal"
              autoComplete="new-password"
              showPasswordToggle
            />

            <Input
              name="password_confirm"
              type="password"
              label="Confirm Password"
              value={formData.password_confirm}
              onChange={handleChange}
              error={!!errors.password_confirm}
              helperText={errors.password_confirm?.[0]}
              margin="normal"
              autoComplete="new-password"
              showPasswordToggle
            />

            <Button
              type="submit"
              fullWidth
              loading={isLoading}
              sx={{ mt: 3, mb: 2 }}
            >
              Create Account
            </Button>

            <Divider sx={{ my: 2 }}>
              <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                or
              </Typography>
            </Divider>

            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                Already have an account?{' '}
                <Link
                  component={RouterLink}
                  to="/login"
                  sx={{
                    color: colors.primary,
                    textDecoration: 'none',
                    fontWeight: 500,
                    fontFamily: 'Inter, system-ui, sans-serif',
                    '&:hover': {
                      textDecoration: 'underline',
                    },
                  }}
                >
                  Sign in
                </Link>
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};
