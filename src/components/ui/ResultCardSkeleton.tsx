import React from 'react';
import { Box, Card, CardContent } from '@mui/material';
import { Skeleton } from './Skeleton';
import { colors } from '../../config/colors';

interface ResultCardSkeletonProps {
  isExpanded?: boolean;
}

export const ResultCardSkeleton: React.FC<ResultCardSkeletonProps> = ({
  isExpanded = false,
}) => {
  return (
    <Card
      variant="outlined"
      sx={{
        border: `1px solid ${colors.gray[200]}`,
        height: '100%',
      }}
    >
      <CardContent sx={{ pb: 1, height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {/* Status icon skeleton */}
            <Skeleton variant="circular" width={20} height={20} />
            {/* Date skeleton */}
            <Skeleton variant="text" width={100} height={20} />
            {/* Confidence chip skeleton */}
            <Skeleton variant="rectangular" width={60} height={24} sx={{ borderRadius: 3 }} />
          </Box>
          {/* Expand button skeleton */}
          <Skeleton variant="circular" width={32} height={32} />
        </Box>

        {/* Main Value Display */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1, flexWrap: 'wrap' }}>
          {/* Value skeleton */}
          <Skeleton variant="text" width={70} height={24} />

          {/* Status chips skeleton */}
          <Skeleton variant="rectangular" width={80} height={24} sx={{ borderRadius: 3 }} />
          <Skeleton variant="rectangular" width={100} height={24} sx={{ borderRadius: 3 }} />

          {/* Chart icon skeleton */}
          <Skeleton variant="circular" width={32} height={32} />
        </Box>

        {/* Range Slider skeleton */}
        <Box sx={{ mb: 2 }}>
          <Skeleton variant="rectangular" width="100%" height={8} sx={{ borderRadius: 1, mb: 1 }} />
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Skeleton variant="text" width={60} height={14} />
            <Skeleton variant="text" width={60} height={14} />
          </Box>
        </Box>

        {/* Reference Range */}
        <Skeleton variant="text" width={180} height={16} sx={{ mb: 1 }} />

        {/* Expanded Details */}
        {isExpanded && (
          <>
            <Box sx={{ height: 1, backgroundColor: colors.gray[200], my: 2 }} />
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Skeleton variant="text" width="100%" height={16} />
              <Skeleton variant="text" width="80%" height={16} />
              <Skeleton variant="text" width="90%" height={16} />
              <Skeleton variant="text" width="70%" height={16} />
            </Box>
          </>
        )}
      </CardContent>
    </Card>
  );
};
