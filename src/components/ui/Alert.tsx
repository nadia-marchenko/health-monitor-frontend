import React from 'react';
import {
  Alert as MuiAlert,
  AlertProps as MuiAlertProps,
  AlertTitle,
  Box,
} from '@mui/material';
import { colors } from '../../config/colors';

export interface AlertProps extends Omit<MuiAlertProps, 'color'> {
  color?: 'success' | 'info' | 'warning' | 'error';
  title?: string;
  message?: string;
  errors?: Record<string, string[]>;
}

export const Alert: React.FC<AlertProps> = ({
  color = 'error',
  title,
  message,
  errors,
  children,
  sx,
  ...props
}) => {
  const getAlertStyles = () => {
    const baseStyles = {
      borderRadius: '12px',
      '& .MuiAlert-icon': {
        fontSize: '1.25rem',
      },
    };

    switch (color) {
      case 'error':
        return {
          ...baseStyles,
          backgroundColor: `${colors.error}10`,
          borderLeft: `4px solid ${colors.error}`,
          '& .MuiAlert-icon': {
            color: colors.error,
          },
        };
      case 'success':
        return {
          ...baseStyles,
          backgroundColor: `${colors.success}10`,
          borderLeft: `4px solid ${colors.success}`,
          '& .MuiAlert-icon': {
            color: colors.success,
          },
        };
      case 'warning':
        return {
          ...baseStyles,
          backgroundColor: `${colors.warning}10`,
          borderLeft: `4px solid ${colors.warning}`,
          '& .MuiAlert-icon': {
            color: colors.warning,
          },
        };
      case 'info':
        return {
          ...baseStyles,
          backgroundColor: `${colors.info}10`,
          borderLeft: `4px solid ${colors.info}`,
          '& .MuiAlert-icon': {
            color: colors.info,
          },
        };
      default:
        return baseStyles;
    }
  };

  return (
    <MuiAlert
      severity={color}
      sx={{
        ...getAlertStyles(),
        ...sx,
      }}
      {...props}
    >
      {title && <AlertTitle>{title}</AlertTitle>}
      {message && <Box>{message}</Box>}
      {errors && (
        <Box>
          {Object.entries(errors).map(([field, fieldErrors]) => (
            <Box key={field} sx={{ mt: 1 }}>
              <strong>{field}:</strong>
              <ul style={{ margin: '4px 0', paddingLeft: '20px' }}>
                {fieldErrors.map((error, index) => (
                  <li key={index}>{error}</li>
                ))}
              </ul>
            </Box>
          ))}
        </Box>
      )}
      {children}
    </MuiAlert>
  );
};
