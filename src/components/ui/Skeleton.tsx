import React from 'react';
import { Box, Skeleton as MuiSkeleton } from '@mui/material';
import { colors } from '../../config/colors';

interface SkeletonProps {
  variant?: 'text' | 'rectangular' | 'circular';
  width?: number | string;
  height?: number | string;
  animation?: 'pulse' | 'wave' | false;
  sx?: any;
}

export const Skeleton: React.FC<SkeletonProps> = ({
  variant = 'rectangular',
  width,
  height,
  animation = 'wave',
  sx = {},
}) => {
  return (
    <MuiSkeleton
      variant={variant}
      width={width}
      height={height}
      animation={animation}
      sx={{
        backgroundColor: colors.gray[100],
        '&::after': {
          background: `linear-gradient(90deg, transparent, ${colors.gray[200]}, transparent)`,
        },
        '& .MuiSkeleton-wave': {
          '&::after': {
            background: `linear-gradient(90deg, transparent, ${colors.gray[200]}, transparent)`,
            animation: 'wave 1.6s linear infinite',
          },
        },
        '@keyframes wave': {
          '0%': {
            transform: 'translateX(-100%)',
          },
          '100%': {
            transform: 'translateX(100%)',
          },
        },
        ...sx,
      }}
    />
  );
};

interface SkeletonCardProps {
  children: React.ReactNode;
  height?: number | string;
}

export const SkeletonCard: React.FC<SkeletonCardProps> = ({
  children,
  height = 'auto',
}) => {
  return (
    <Box
      sx={{
        border: `1px solid ${colors.gray[200]}`,
        borderRadius: 2,
        padding: 2,
        height,
        backgroundColor: colors.background,
      }}
    >
      {children}
    </Box>
  );
};
