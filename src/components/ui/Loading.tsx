import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';
import { colors } from '../../config/colors';

interface LoadingProps {
  message?: string;
  size?: number;
  fullScreen?: boolean;
}

export const Loading: React.FC<LoadingProps> = ({
  message = 'Loading...',
  size = 40,
  fullScreen = false,
}) => {
  const containerStyles = fullScreen
    ? {
        position: 'fixed' as const,
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundColor: 'rgba(255, 255, 255, 0.8)',
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column' as const,
      }
    : {
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexDirection: 'column' as const,
        padding: '2rem',
      };

  return (
    <Box sx={containerStyles}>
      <CircularProgress
        size={size}
        sx={{
          color: colors.primary,
          marginBottom: 2,
        }}
      />
      {message && (
        <Typography
          variant="body2"
          sx={{
            color: colors.muted,
            textAlign: 'center',
          }}
        >
          {message}
        </Typography>
      )}
    </Box>
  );
};
