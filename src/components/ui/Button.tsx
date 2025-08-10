import React from 'react';
import {
  Button as MuiButton,
  ButtonProps as MuiButtonProps,
} from '@mui/material';
import { colors } from '../../config/colors';

export interface ButtonProps extends Omit<MuiButtonProps, 'color'> {
  variant?: 'contained' | 'outlined' | 'text';
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  fullWidth?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'contained',
  color = 'primary',
  size = 'medium',
  loading = false,
  disabled,
  sx,
  ...props
}) => {
  const getButtonStyles = () => {
    const baseStyles = {
      borderRadius: '12px',
      textTransform: 'none' as const,
      fontWeight: 500,
      transition: 'all 0.2s ease-in-out',
    };

    if (variant === 'contained') {
      switch (color) {
        case 'primary':
          return {
            ...baseStyles,
            backgroundColor: colors.primary,
            color: colors.white,
            '&:hover': {
              backgroundColor: colors.secondary,
              transform: 'translateY(-1px)',
              boxShadow: `0 4px 12px ${colors.primary}40`,
            },
          };
        case 'secondary':
          return {
            ...baseStyles,
            backgroundColor: colors.accent,
            color: colors.typography,
            '&:hover': {
              backgroundColor: colors.muted,
              transform: 'translateY(-1px)',
            },
          };
        case 'success':
          return {
            ...baseStyles,
            backgroundColor: colors.success,
            color: colors.white,
            '&:hover': {
              backgroundColor: colors.success,
              filter: 'brightness(0.9)',
              transform: 'translateY(-1px)',
            },
          };
        case 'error':
          return {
            ...baseStyles,
            backgroundColor: colors.error,
            color: colors.white,
            '&:hover': {
              backgroundColor: colors.error,
              filter: 'brightness(0.9)',
              transform: 'translateY(-1px)',
            },
          };
        default:
          return baseStyles;
      }
    }

    if (variant === 'outlined') {
      switch (color) {
        case 'primary':
          return {
            ...baseStyles,
            borderColor: colors.primary,
            color: colors.primary,
            '&:hover': {
              backgroundColor: `${colors.primary}10`,
              borderColor: colors.primary,
              transform: 'translateY(-1px)',
            },
          };
        default:
          return baseStyles;
      }
    }

    return baseStyles;
  };

  return (
    <MuiButton
      variant={variant}
      size={size}
      disabled={disabled || loading}
      sx={{
        ...getButtonStyles(),
        ...sx,
      }}
      {...props}
    >
      {loading ? 'Loading...' : children}
    </MuiButton>
  );
};
