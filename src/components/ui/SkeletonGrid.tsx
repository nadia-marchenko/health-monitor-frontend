import React from 'react';
import { Grid } from '@mui/material';
import { AnalysisCardSkeleton } from './AnalysisCardSkeleton';

interface SkeletonGridProps {
  count?: number;
  layout?: 'single' | 'double';
}

export const SkeletonGrid: React.FC<SkeletonGridProps> = ({
  count = 6,
  layout = 'double',
}) => {
  return (
    <Grid container spacing={2}>
      {Array.from({ length: count }).map((_, index) => (
        <Grid
          item
          xs={12}
          sm={layout === 'single' ? 12 : 6}
          md={layout === 'single' ? 12 : 6}
          lg={layout === 'single' ? 12 : 6}
          xl={layout === 'single' ? 12 : 6}
          key={index}
        >
          <AnalysisCardSkeleton layout={layout} />
        </Grid>
      ))}
    </Grid>
  );
};
