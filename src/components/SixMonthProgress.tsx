import React from 'react';
import {
  Box,
  Typography,
  LinearProgress,
  Chip,
} from '@mui/material';
import { TrendingUp, TrendingDown, Remove } from '@mui/icons-material';
import { colors } from '../config/colors';
import { AnalysisResult } from '../types/health';

interface SixMonthProgressProps {
  result: AnalysisResult;
  trendData?: {
    percentageChange: number;
    direction: 'up' | 'down' | 'stable';
  } | null;
}

export const SixMonthProgress: React.FC<SixMonthProgressProps> = ({
  result,
  trendData,
}) => {
  const getTrendIcon = (direction: 'up' | 'down' | 'stable') => {
    switch (direction) {
      case 'up':
        return <TrendingUp sx={{ color: colors.success, fontSize: 20 }} />;
      case 'down':
        return <TrendingDown sx={{ color: colors.error, fontSize: 20 }} />;
      case 'stable':
        return <Remove sx={{ color: colors.gray[500], fontSize: 20 }} />;
      default:
        return <Remove sx={{ color: colors.gray[500], fontSize: 20 }} />;
    }
  };

  const getTrendColor = (direction: 'up' | 'down' | 'stable') => {
    switch (direction) {
      case 'up':
        return colors.success;
      case 'down':
        return colors.error;
      case 'stable':
        return colors.gray[500];
      default:
        return colors.gray[500];
    }
  };

  const getProgressValue = () => {
    if (!trendData) return 0;
    // Convert percentage to a 0-100 scale for the progress bar
    // For display purposes, we'll show the absolute change
    return Math.min(Math.abs(trendData.percentageChange), 100);
  };

  const getProgressColor = () => {
    if (!trendData) return colors.gray[300];
    return getTrendColor(trendData.direction);
  };

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2, color: colors.typography, fontWeight: 600 }}>
        6-Month Progress
      </Typography>

      {trendData ? (
        <Box>
          {/* Trend Indicator */}
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
            {getTrendIcon(trendData.direction)}
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              {trendData.direction === 'up' ? 'Increased' :
                trendData.direction === 'down' ? 'Decreased' : 'Stable'}
            </Typography>
            <Chip
              label={`${Math.abs(trendData.percentageChange).toFixed(1)}%`}
              size="small"
              sx={{
                backgroundColor: `${getTrendColor(trendData.direction)}20`,
                color: getTrendColor(trendData.direction),
                fontWeight: 600,
              }}
            />
          </Box>

          {/* Progress Bar */}
          <Box sx={{ mb: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              Change from 6 months ago
            </Typography>
            <LinearProgress
              variant="determinate"
              value={getProgressValue()}
              sx={{
                height: 8,
                borderRadius: 4,
                backgroundColor: colors.gray[200],
                '& .MuiLinearProgress-bar': {
                  backgroundColor: getProgressColor(),
                  borderRadius: 4,
                },
              }}
            />
            <Typography variant="caption" color="text.secondary" sx={{ mt: 0.5, display: 'block' }}>
              {Math.abs(trendData.percentageChange).toFixed(1)}% change
            </Typography>
          </Box>

          {/* Current vs Previous */}
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Current
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                {result.value} {result.unit}
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                6 months ago
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                {trendData.direction === 'up'
                  ? `${(result.value / (1 + trendData.percentageChange / 100)).toFixed(1)} ${result.unit}`
                  : trendData.direction === 'down'
                    ? `${(result.value / (1 - trendData.percentageChange / 100)).toFixed(1)} ${result.unit}`
                    : `${result.value} ${result.unit}`
                }
              </Typography>
            </Box>
          </Box>
        </Box>
      ) : (
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            No historical data available for comparison
          </Typography>
          <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Box>
              <Typography variant="body2" color="text.secondary">
                Current Value
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                {result.value} {result.unit}
              </Typography>
            </Box>
            <Box sx={{ textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">
                Test Date
              </Typography>
              <Typography variant="body1" sx={{ fontWeight: 600 }}>
                {new Date(result.test_date).toLocaleDateString()}
              </Typography>
            </Box>
          </Box>
        </Box>
      )}
    </Box>
  );
};
