import React from 'react';
import { Box, Typography } from '@mui/material';
import { colors } from '../../config/colors';

interface RangeSliderProps {
  value: number;
  min: number;
  max: number;
  unit: string;
  normalRangeMin: number;
  normalRangeMax: number;
  height?: number;
}

export const RangeSlider: React.FC<RangeSliderProps> = ({
  value,
  min,
  max,
  unit,
  normalRangeMin,
  normalRangeMax,
  height = 60,
}) => {
  // Calculate the position of the value within the range
  const valuePosition = ((value - min) / (max - min)) * 100;
  const normalRangeStart = ((normalRangeMin - min) / (max - min)) * 100;
  const normalRangeEnd = ((normalRangeMax - min) / (max - min)) * 100;

  // Determine if value is within normal range
  const isWithinRange = value >= normalRangeMin && value <= normalRangeMax;

  return (
    <Box sx={{ height, position: 'relative', px: 1 }}>
      {/* Background track */}
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: 0,
          right: 0,
          height: 8,
          backgroundColor: colors.gray[200],
          borderRadius: 4,
          transform: 'translateY(-50%)',
        }}
      />

      {/* Normal range highlight */}
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: `${normalRangeStart}%`,
          width: `${normalRangeEnd - normalRangeStart}%`,
          height: 8,
          backgroundColor: colors.success,
          borderRadius: 4,
          transform: 'translateY(-50%)',
          opacity: 0.3,
        }}
      />

      {/* Value indicator */}
      <Box
        sx={{
          position: 'absolute',
          top: '50%',
          left: `${valuePosition}%`,
          width: 16,
          height: 16,
          backgroundColor: isWithinRange ? colors.success : colors.error,
          borderRadius: '50%',
          transform: 'translate(-50%, -50%)',
          border: `3px solid ${colors.white}`,
          boxShadow: '0 2px 4px rgba(0,0,0,0.2)',
          zIndex: 2,
        }}
      />

      {/* Labels */}
      <Box sx={{ position: 'absolute', top: 0, left: 0, right: 0, display: 'flex', justifyContent: 'space-between' }}>
        <Typography variant="caption" sx={{ color: colors.gray[600], fontSize: '0.75rem' }}>
          {min} {unit}
        </Typography>
        <Typography variant="caption" sx={{ color: colors.gray[600], fontSize: '0.75rem' }}>
          {max} {unit}
        </Typography>
      </Box>

      {/* Normal range labels */}
      <Box sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, display: 'flex', justifyContent: 'space-between' }}>
        <Typography variant="caption" sx={{ color: colors.success, fontSize: '0.7rem', fontWeight: 500 }}>
          Normal: {normalRangeMin}-{normalRangeMax} {unit}
        </Typography>
        <Typography
          variant="caption"
          sx={{
            color: isWithinRange ? colors.success : colors.error,
            fontSize: '0.7rem',
            fontWeight: 600
          }}
        >
          {value} {unit}
        </Typography>
      </Box>
    </Box>
  );
};
