import React from 'react';
import {
  Button as MuiButton,
  ButtonProps as MuiButtonProps,
  CircularProgress,
} from '@mui/material';
import { colors } from '../../config/colors';

export interface ButtonProps extends Omit<MuiButtonProps, 'color' | 'variant'> {
  variant?: 'contained' | 'outlined' | 'text' | 'ghost';
  color?: 'primary' | 'secondary' | 'success' | 'warning' | 'error' | 'gray';
  size?: 'small' | 'medium' | 'large';
  loading?: boolean;
  fullWidth?: boolean;
  loadingText?: string;
  startIcon?: React.ReactNode;
  endIcon?: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'contained',
  color = 'primary',
  size = 'medium',
  loading = false,
  disabled,
  loadingText,
  startIcon,
  endIcon,
  sx,
  ...props
}) => {
  const getButtonStyles = () => {
    const baseStyles = {
      borderRadius: '12px',
      textTransform: 'none' as const,
      fontWeight: 500,
      transition: 'all 0.2s ease-in-out',
      position: 'relative' as const,
      overflow: 'hidden' as const,
    };

    const sizeStyles = {
      small: {
        minHeight: '36px',
        padding: '6px 14px',
        fontSize: '0.875rem',
      },
      medium: {
        minHeight: '48px',
        padding: '8px 18px',
        fontSize: '0.95rem',
      },
      large: {
        minHeight: '56px',
        padding: '12px 22px',
        fontSize: '1rem',
      },
    };

    const getColorStyles = (colorVariant: string) => {
      switch (colorVariant) {
        case 'primary':
          return {
            backgroundColor: colors.primary,
            color: colors.white,
            borderColor: colors.primary,
            '&:hover': {
              backgroundColor: colors.primaryDark || colors.secondary,
            },
          };
        case 'secondary':
          return {
            backgroundColor: colors.accent,
            color: colors.typography,
            borderColor: colors.accent,
            '&:hover': {
              backgroundColor: colors.muted,
            },
          };
        case 'success':
          return {
            backgroundColor: colors.success,
            color: colors.white,
            borderColor: colors.success,
            '&:hover': {
              backgroundColor: colors.success,
              filter: 'brightness(0.9)',
            },
          };
        case 'warning':
          return {
            backgroundColor: colors.warning,
            color: colors.white,
            borderColor: colors.warning,
            '&:hover': {
              backgroundColor: colors.warning,
              filter: 'brightness(0.9)',
            },
          };
        case 'error':
          return {
            backgroundColor: colors.error,
            color: colors.white,
            borderColor: colors.error,
            '&:hover': {
              backgroundColor: colors.error,
              filter: 'brightness(0.9)',
            },
          };
        case 'gray':
          return {
            backgroundColor: colors.gray[100],
            color: colors.gray[700],
            borderColor: colors.gray[300],
            '&:hover': {
              backgroundColor: colors.gray[200],
              borderColor: colors.gray[400],
            },
          };
        default:
          return {};
      }
    };

    if (variant === 'contained') {
      return {
        ...baseStyles,
        ...sizeStyles[size],
        ...getColorStyles(color),
        border: 'none',
        '&:disabled': {
          backgroundColor: colors.gray[300],
          color: colors.gray[500],
          boxShadow: 'none',
        },
      };
    }

    if (variant === 'outlined') {
      const colorStyles = getColorStyles(color);
      return {
        ...baseStyles,
        ...sizeStyles[size],
        backgroundColor: 'transparent',
        border: `1px solid ${colorStyles.borderColor || colors.gray[300]}`,
        color: colorStyles.borderColor || colors.primary, // Use border color for text color instead of text color
        '&:hover': {
          backgroundColor: `${colorStyles.borderColor || colors.primary}10`,
          borderColor: colorStyles.borderColor || colors.primary,
        },
        '&:disabled': {
          borderColor: colors.gray[300],
          color: colors.gray[500],
        },
      };
    }

    if (variant === 'text') {
      const colorStyles = getColorStyles(color);
      return {
        ...baseStyles,
        ...sizeStyles[size],
        backgroundColor: 'transparent',
        border: 'none',
        color: colorStyles.borderColor || colors.primary, // Use border color for text color instead of text color
        '&:hover': {
          backgroundColor: `${colorStyles.borderColor || colors.primary}10`,
        },
        '&:disabled': {
          color: colors.gray[500],
        },
      };
    }

    if (variant === 'ghost') {
      const colorStyles = getColorStyles(color);
      return {
        ...baseStyles,
        ...sizeStyles[size],
        backgroundColor: 'transparent',
        border: 'none',
        color: colorStyles.borderColor || colors.primary, // Use border color for text color instead of text color
        '&:hover': {
          backgroundColor: 'transparent',
          color: colorStyles.backgroundColor || colors.primary,
        },
        '&:disabled': {
          color: colors.gray[500],
        },
      };
    }

    return baseStyles;
  };

  const renderContent = () => {
    if (loading) {
      return (
        <>
          <CircularProgress
            size={size === 'small' ? 16 : size === 'large' ? 24 : 20}
            sx={{
              color: variant === 'contained' ? 'inherit' : colors.primary,
              mr: 1,
            }}
          />
          {loadingText || 'Loading...'}
        </>
      );
    }

    return (
      <>
        {startIcon && <span style={{ marginRight: '8px' }}>{startIcon}</span>}
        {children}
        {endIcon && <span style={{ marginLeft: '8px' }}>{endIcon}</span>}
      </>
    );
  };

  return (
    <MuiButton
      variant={variant === 'ghost' ? 'text' : variant}
      size={size}
      disabled={disabled || loading}
      sx={{
        ...getButtonStyles(),
        ...sx,
      }}
      {...props}
    >
      {renderContent()}
    </MuiButton>
  );
};
