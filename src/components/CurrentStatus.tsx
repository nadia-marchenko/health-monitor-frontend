import React from 'react';
import {
  Box,
  Typography,
  Chip,
} from '@mui/material';
import { CheckCircle, Warning } from '@mui/icons-material';
import { colors } from '../config/colors';
import { RangeSlider } from './ui/RangeSlider';
import { AnalysisResult, AnalysisType } from '../types/health';

interface CurrentStatusProps {
  result: AnalysisResult;
  analysisType?: AnalysisType;
}

export const CurrentStatus: React.FC<CurrentStatusProps> = ({
  result,
  analysisType,
}) => {
  const isWithinReferenceRange = () => {
    if (!analysisType) return null;
    return result.value >= analysisType.reference_range_min &&
      result.value <= analysisType.reference_range_max;
  };

  const withinRange = isWithinReferenceRange();

  const getStatusColor = () => {
    if (withinRange === null) return colors.gray[500];
    return withinRange ? colors.success : colors.error;
  };

  const getStatusIcon = () => {
    if (withinRange === null) return null;
    return withinRange ? (
      <CheckCircle sx={{ color: colors.success, fontSize: 20 }} />
    ) : (
      <Warning sx={{ color: colors.error, fontSize: 20 }} />
    );
  };

  const getStatusText = () => {
    if (withinRange === null) return 'Unknown Status';
    return withinRange ? 'Optimal' : 'Not Optimal';
  };

  return (
    <Box>
      <Typography variant="h6" sx={{ mb: 2, color: colors.typography, fontWeight: 600 }}>
        Current Status
      </Typography>

      {/* Status Indicator */}
      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 2 }}>
        {getStatusIcon()}
        <Chip
          label={getStatusText()}
          sx={{
            backgroundColor: `${getStatusColor()}20`,
            color: getStatusColor(),
            fontWeight: 600,
          }}
        />
      </Box>

      {/* Current Value */}
      <Box sx={{ mb: 2 }}>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
          Current Value
        </Typography>
        <Typography variant="h5" sx={{ fontWeight: 600, color: colors.primary }}>
          {result.value} {result.unit}
        </Typography>
      </Box>

      {/* Optimal Range */}
      {analysisType && (
        <Box sx={{ mb: 2 }}>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Optimal Range
          </Typography>
          <Typography variant="body1" sx={{ fontWeight: 500 }}>
            {analysisType.reference_range_min} - {analysisType.reference_range_max} {analysisType.standard_unit}
          </Typography>
        </Box>
      )}

      {/* Range Slider */}
      {analysisType && analysisType.reference_range_min !== undefined && analysisType.reference_range_max !== undefined && (
        <Box>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Value Range
          </Typography>
          <RangeSlider
            value={result.value}
            min={Math.min(analysisType.reference_range_min * 0.5, result.value * 0.8)}
            max={Math.max(analysisType.reference_range_max * 1.5, result.value * 1.2)}
            unit={result.unit}
            normalRangeMin={analysisType.reference_range_min}
            normalRangeMax={analysisType.reference_range_max}
          />
        </Box>
      )}
    </Box>
  );
};
