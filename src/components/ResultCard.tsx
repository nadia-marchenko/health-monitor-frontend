import React from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  Grid,
  Chip,
  IconButton,
  Collapse,
  Divider,
} from '@mui/material';
import {
  ExpandMore,
  ExpandLess,
  CheckCircle,
  Warning,
  Schedule,
  Description,
  Psychology,
  ShowChart,
} from '@mui/icons-material';
import { RangeSlider } from './ui/RangeSlider';
import { colors } from '../config/colors';
import { AnalysisResult, AnalysisType } from '../types/health';

interface ResultCardProps {
  result: AnalysisResult;
  analysisType?: AnalysisType;
  isExpanded: boolean;
  onToggleExpanded: (id: number) => void;
  onOpenChart: (analysisTypeId: number) => void;
}

export const ResultCard: React.FC<ResultCardProps> = ({
  result,
  analysisType,
  isExpanded,
  onToggleExpanded,
  onOpenChart,
}) => {
  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'verified':
        return <CheckCircle sx={{ color: colors.success, fontSize: 20 }} />;
      case 'needs_review':
        return <Warning sx={{ color: colors.warning, fontSize: 20 }} />;
      case 'pending':
        return <Schedule sx={{ color: colors.gray[500], fontSize: 20 }} />;
      default:
        return <Schedule sx={{ color: colors.gray[500], fontSize: 20 }} />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'verified':
        return colors.success;
      case 'needs_review':
        return colors.warning;
      case 'pending':
        return colors.gray[500];
      default:
        return colors.gray[500];
    }
  };

  const getConfidenceColor = (score?: number) => {
    if (!score) return colors.gray[400];
    if (score >= 0.8) return colors.success;
    if (score >= 0.6) return colors.warning;
    return colors.error;
  };

  const isWithinReferenceRange = () => {
    if (!analysisType) return null;
    return result.value >= analysisType.reference_range_min &&
      result.value <= analysisType.reference_range_max;
  };

  const withinRange = isWithinReferenceRange();

  return (
    <Card
      variant="outlined"
      sx={{
        border: `1px solid ${colors.gray[200]}`,
        height: '100%',
        '&:hover': {
          borderColor: colors.primary,
        }
      }}
    >
      <CardContent sx={{ pb: 1, height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            {getStatusIcon(result.verification_status)}
            <Typography variant="body1" sx={{ fontWeight: 600 }}>
              {new Date(result.test_date).toLocaleDateString()}
            </Typography>
            {result.ai_confidence_score && (
              <Chip
                icon={<Psychology sx={{ fontSize: 16 }} />}
                label={`${(result.ai_confidence_score * 100).toFixed(0)}%`}
                size="small"
                sx={{
                  backgroundColor: `${getConfidenceColor(result.ai_confidence_score)}20`,
                  color: getConfidenceColor(result.ai_confidence_score),
                  fontWeight: 500,
                }}
              />
            )}
          </Box>
          <IconButton size="small" onClick={() => onToggleExpanded(result.id)}>
            {isExpanded ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </Box>

        {/* Main Value Display */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1, flexWrap: 'wrap' }}>
          <Typography variant="h6" sx={{ fontWeight: 600 }}>
            {result.value} {result.unit}
          </Typography>

          {withinRange !== null && (
            <Chip
              label={withinRange ? 'Normal' : 'Out of Range'}
              size="small"
              color={withinRange ? 'success' : 'error'}
              variant="outlined"
            />
          )}

          <Chip
            label={result.verification_status.replace('_', ' ').toUpperCase()}
            size="small"
            sx={{
              backgroundColor: `${getStatusColor(result.verification_status)}20`,
              color: getStatusColor(result.verification_status),
              fontWeight: 500,
            }}
          />

          {/* Chart Icon */}
          <IconButton
            size="small"
            onClick={() => onOpenChart(result.analysis_type_details.id)}
            sx={{
              color: colors.primary,
              '&:hover': {
                backgroundColor: `${colors.primary}10`,
              }
            }}
            title="View trend chart"
          >
            <ShowChart />
          </IconButton>
        </Box>

        {/* Range Slider */}
        {analysisType && analysisType.reference_range_min !== undefined && analysisType.reference_range_max !== undefined && (
          <Box sx={{ mb: 2 }}>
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

        {/* Reference Range */}
        {analysisType && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
            Reference: {analysisType.reference_range_min} - {analysisType.reference_range_max} {analysisType.standard_unit}
          </Typography>
        )}

        {/* Expanded Details */}
        <Collapse in={isExpanded}>
          <Divider sx={{ my: 2 }} />
          <Grid container spacing={2}>
            {result.document_details && (
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                  <Description sx={{ fontSize: 16, color: colors.gray[600] }} />
                  <Typography variant="body2" color="text.secondary">
                    <strong>Source Document:</strong> {result.document_details.original_filename}
                  </Typography>
                </Box>
                <Typography variant="body2" color="text.secondary">
                  Uploaded: {new Date(result.document_details.uploaded_at).toLocaleString()}
                </Typography>
              </Grid>
            )}

            {analysisType?.description && (
              <Grid item xs={12}>
                <Typography variant="body2" color="text.secondary">
                  <strong>About {result.analysis_name}:</strong> {analysisType.description}
                </Typography>
              </Grid>
            )}

            <Grid item xs={12}>
              <Typography variant="body2" color="text.secondary">
                <strong>Added to system:</strong> {new Date(result.created_at).toLocaleString()}
              </Typography>
            </Grid>
          </Grid>
        </Collapse>
      </CardContent>
    </Card>
  );
};
