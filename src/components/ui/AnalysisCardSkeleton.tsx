import React from 'react';
import { Box, Card, CardContent } from '@mui/material';
import { Skeleton, SkeletonCard } from './Skeleton';
import { colors } from '../../config/colors';

interface AnalysisCardSkeletonProps {
  layout?: 'single' | 'double';
}

export const AnalysisCardSkeleton: React.FC<AnalysisCardSkeletonProps> = ({
  layout = 'single',
}) => {
  return (
    <Card
      variant="outlined"
      sx={{
        border: `1px solid ${colors.gray[200]}`,
        height: '100%',
        cursor: 'default',
      }}
    >
      <CardContent sx={{ pb: 1, height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            {/* Icon skeleton */}
            <Skeleton variant="circular" width={24} height={24} />
            <Box>
              {/* Analysis name skeleton */}
              <Skeleton variant="text" width={120} height={24} sx={{ mb: 0.5 }} />
              {/* Date skeleton */}
              <Skeleton variant="text" width={80} height={16} />
            </Box>
          </Box>
          {/* Eye icon skeleton */}
          <Skeleton variant="circular" width={32} height={32} />
        </Box>

        {/* Main Value Display */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, flexWrap: 'wrap' }}>
          {/* Value skeleton */}
          <Skeleton variant="text" width={80} height={32} />

          {/* Status chip skeleton */}
          <Skeleton variant="rectangular" width={70} height={24} sx={{ borderRadius: 3 }} />

          {/* Trend indicator skeleton */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <Skeleton variant="circular" width={16} height={16} />
            <Skeleton variant="text" width={40} height={16} />
          </Box>
        </Box>

        {/* Reference Range */}
        <Skeleton variant="text" width={200} height={16} sx={{ mb: 2 }} />
      </CardContent>
    </Card>
  );
};
