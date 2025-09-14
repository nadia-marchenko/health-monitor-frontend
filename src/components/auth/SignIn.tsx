import React, { useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Link,
  Divider,
} from '@mui/material';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Alert } from '../ui/Alert';
import { useAuth } from '../../context/AuthContext';
import { LoginCredentials, ApiError } from '../../types/auth';
import { colors } from '../../config/colors';
// Logo import - using public path

export const SignIn: React.FC = () => {
  const { login, isLoading } = useAuth();

  const [formData, setFormData] = useState<LoginCredentials>({
    email: '',
    password: '',
  });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [apiError, setApiError] = useState<string>('');

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev: LoginCredentials) => ({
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

    if (!formData.email) {
      newErrors.email = ['Email is required'];
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = ['Please enter a valid email address'];
    }

    if (!formData.password) {
      newErrors.password = ['Password is required'];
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
      await login(formData);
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
          maxWidth: 400,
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
            Welcome Back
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
            Sign in to your Health Monitor account
          </Typography>

          {apiError && (
            <Alert color="error" message={apiError} sx={{ mb: 2 }} />
          )}

          <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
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
              autoFocus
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
              autoComplete="current-password"
              showPasswordToggle
            />

            <Button
              type="submit"
              fullWidth
              loading={isLoading}
              sx={{ mt: 3, mb: 2 }}
            >
              Sign In
            </Button>

            <Divider sx={{ my: 2 }}>
              <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                or
              </Typography>
            </Divider>

            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                Don't have an account?{' '}
                <Link
                  component={RouterLink}
                  to="/register"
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
                  Sign up
                </Link>
              </Typography>
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
};
