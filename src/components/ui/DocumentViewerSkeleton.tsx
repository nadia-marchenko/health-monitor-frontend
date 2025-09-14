import React from 'react';
import { Box, Card, CardContent } from '@mui/material';
import { Skeleton } from './Skeleton';
import { colors } from '../../config/colors';

interface DocumentViewerSkeletonProps {
  height?: number | string;
}

export const DocumentViewerSkeleton: React.FC<DocumentViewerSkeletonProps> = ({
  height = 400,
}) => {
  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 2 }}>
        {/* Document header skeleton */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2 }}>
          <Skeleton variant="circular" width={24} height={24} />
          <Skeleton variant="text" width={200} height={20} />
        </Box>

        {/* Document content skeleton */}
        <Box sx={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, width: '100%' }}>
            {/* Document icon skeleton */}
            <Skeleton variant="rectangular" width={80} height={80} sx={{ borderRadius: 2 }} />

            {/* Loading text skeleton */}
            <Skeleton variant="text" width={150} height={24} />
            <Skeleton variant="text" width={250} height={16} />
            <Skeleton variant="text" width={200} height={16} />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};
