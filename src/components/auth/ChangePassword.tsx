import React, { useState } from 'react';
import { Box, Card, CardContent, Typography } from '@mui/material';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Alert } from '../ui/Alert';
import { useAuth } from '../../context/AuthContext';
import { ChangePasswordData, ApiError } from '../../types/auth';
import { colors } from '../../config/colors';

export const ChangePassword: React.FC = () => {
  const { changePassword } = useAuth();

  const [formData, setFormData] = useState<ChangePasswordData>({
    old_password: '',
    new_password: '',
    new_password_confirm: '',
  });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [apiError, setApiError] = useState<string>('');
  const [successMessage, setSuccessMessage] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev: ChangePasswordData) => ({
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
    setSuccessMessage('');
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string[]> = {};

    if (!formData.old_password) {
      newErrors.old_password = ['Current password is required'];
    }

    if (!formData.new_password) {
      newErrors.new_password = ['New password is required'];
    } else if (formData.new_password.length < 8) {
      newErrors.new_password = ['New password must be at least 8 characters'];
    }

    if (!formData.new_password_confirm) {
      newErrors.new_password_confirm = ['Please confirm your new password'];
    } else if (formData.new_password !== formData.new_password_confirm) {
      newErrors.new_password_confirm = ['Passwords do not match'];
    }

    if (formData.old_password === formData.new_password) {
      newErrors.new_password = [
        'New password must be different from current password',
      ];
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
      await changePassword(formData);
      setSuccessMessage('Password changed successfully!');
      setFormData({
        old_password: '',
        new_password: '',
        new_password_confirm: '',
      });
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

  return (
    <Card
      sx={{
        maxWidth: 400,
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
          Change Password
        </Typography>

        <Typography
          variant="body2"
          sx={{
            marginBottom: 3,
            color: colors.muted,
          }}
        >
          Update your password to keep your account secure
        </Typography>

        {apiError && <Alert color="error" message={apiError} sx={{ mb: 2 }} />}

        {successMessage && (
          <Alert color="success" message={successMessage} sx={{ mb: 2 }} />
        )}

        <Box component="form" onSubmit={handleSubmit}>
          <Input
            name="old_password"
            type="password"
            label="Current Password"
            value={formData.old_password}
            onChange={handleChange}
            error={!!errors.old_password}
            helperText={errors.old_password?.[0]}
            margin="normal"
            autoComplete="current-password"
            showPasswordToggle
            autoFocus
          />

          <Input
            name="new_password"
            type="password"
            label="New Password"
            value={formData.new_password}
            onChange={handleChange}
            error={!!errors.new_password}
            helperText={errors.new_password?.[0]}
            margin="normal"
            autoComplete="new-password"
            showPasswordToggle
          />

          <Input
            name="new_password_confirm"
            type="password"
            label="Confirm New Password"
            value={formData.new_password_confirm}
            onChange={handleChange}
            error={!!errors.new_password_confirm}
            helperText={errors.new_password_confirm?.[0]}
            margin="normal"
            autoComplete="new-password"
            showPasswordToggle
          />

          <Button type="submit" fullWidth loading={isLoading} sx={{ mt: 3 }}>
            Change Password
          </Button>
        </Box>
      </CardContent>
    </Card>
  );
};
