import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  IconButton,
  Collapse,
  Chip,
  Grid,
} from '@mui/material';
import {
  ExpandMore,
  ExpandLess,
  TrendingUp,
  TrendingDown,
  Remove,
} from '@mui/icons-material';
import { colors } from '../config/colors';
import { AnalysisResult, AnalysisType } from '../types/health';
import { healthService } from '../services/healthService';
import { TotalAnalysisTrend } from './TotalAnalysisTrend';
import { CurrentStatus } from './CurrentStatus';
import { SixMonthProgress } from './SixMonthProgress';
import { QuickTips } from './QuickTips';

interface AnalysisCardProps {
  result: AnalysisResult;
  analysisType?: AnalysisType;
  isExpanded: boolean;
  onToggleExpanded: (id: number) => void;
  layout?: 'single' | 'double';
}

export const AnalysisCard: React.FC<AnalysisCardProps> = ({
  result,
  analysisType,
  isExpanded,
  onToggleExpanded,
  layout = 'single',
}) => {
  const [trendData, setTrendData] = useState<{
    percentageChange: number;
    direction: 'up' | 'down' | 'stable';
  } | null>(null);
  const [trendLoading, setTrendLoading] = useState(false);

  useEffect(() => {
    const fetchTrendData = async () => {
      if (!result.analysis_type_details.id) return;

      setTrendLoading(true);
      try {
        const trend = await healthService.getAnalysisTrend(result.analysis_type_details.id);
        setTrendData({
          percentageChange: trend.percentage_change,
          direction: trend.direction,
        });
      } catch (error) {
        console.error('Failed to fetch trend data:', error);
        // Set fallback trend data if API fails
        setTrendData({
          percentageChange: 0,
          direction: 'stable',
        });
      } finally {
        setTrendLoading(false);
      }
    };

    fetchTrendData();
  }, [result.analysis_type_details.id]);
  const getAnalysisIcon = (analysisName: string) => {
    const name = analysisName.toLowerCase();
    if (name.includes('cholesterol') || name.includes('lipid')) return '🧬';
    if (name.includes('glucose') || name.includes('sugar')) return '🍯';
    if (name.includes('blood pressure') || name.includes('bp')) return '🩸';
    if (name.includes('hemoglobin') || name.includes('hgb')) return '🩸';
    if (name.includes('vitamin') || name.includes('vit')) return '💊';
    if (name.includes('protein')) return '🥩';
    if (name.includes('iron') || name.includes('ferritin')) return '⚡';
    if (name.includes('thyroid') || name.includes('tsh')) return '🦋';
    if (name.includes('kidney') || name.includes('creatinine')) return '🫘';
    if (name.includes('liver') || name.includes('alt') || name.includes('ast')) return '🫁';
    return '🔬';
  };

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
          boxShadow: `0 4px 12px ${colors.primary}20`,
        },
        transition: 'all 0.2s ease-in-out',
      }}
    >
      <CardContent sx={{ pb: 1, height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography sx={{ fontSize: '1.5rem' }}>
              {getAnalysisIcon(result.analysis_name)}
            </Typography>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 600, color: colors.typography }}>
                {result.analysis_name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {new Date(result.test_date).toLocaleDateString()}
              </Typography>
            </Box>
          </Box>
          <IconButton
            size="small"
            onClick={() => onToggleExpanded(result.id)}
            sx={{
              color: colors.primary,
              '&:hover': {
                backgroundColor: `${colors.primary}10`,
              }
            }}
          >
            {isExpanded ? <ExpandLess /> : <ExpandMore />}
          </IconButton>
        </Box>

        {/* Main Value Display */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 2, flexWrap: 'wrap' }}>
          <Typography variant="h5" sx={{ fontWeight: 700, color: colors.primary }}>
            {result.value} {result.unit}
          </Typography>

          {withinRange !== null && (
            <Chip
              label={withinRange ? 'Optimal' : 'Not Optimal'}
              size="small"
              sx={{
                backgroundColor: withinRange ? `${colors.success}20` : `${colors.error}20`,
                color: withinRange ? colors.success : colors.error,
                fontWeight: 600,
              }}
            />
          )}

          {/* Trend Indicator */}
          {trendLoading ? (
            <Typography variant="body2" sx={{ color: colors.gray[500] }}>
              Loading trend...
            </Typography>
          ) : trendData ? (
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {getTrendIcon(trendData.direction)}
              <Typography
                variant="body2"
                sx={{
                  fontWeight: 600,
                  color: trendData.direction === 'up' ? colors.success :
                    trendData.direction === 'down' ? colors.error : colors.gray[600]
                }}
              >
                {Math.abs(trendData.percentageChange).toFixed(1)}%
              </Typography>
            </Box>
          ) : null}
        </Box>

        {/* Reference Range */}
        {analysisType && (
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            Optimal range: {analysisType.reference_range_min} - {analysisType.reference_range_max} {analysisType.standard_unit}
          </Typography>
        )}

        {/* Expanded Details */}
        <Collapse in={isExpanded}>
          <Box sx={{ mt: 2, pt: 2, borderTop: `1px solid ${colors.gray[200]}` }}>
            <Grid container spacing={2}>
              {/* Total Analysis Trend */}
              <Grid item xs={12} sm={layout === 'double' ? 12 : 6} md={layout === 'double' ? 12 : 6} lg={layout === 'double' ? 12 : 6}>
                <TotalAnalysisTrend
                  analysisTypeId={result.analysis_type_details.id}
                  analysisName={result.analysis_name}
                />
              </Grid>

              {/* Current Status */}
              <Grid item xs={12} sm={layout === 'double' ? 12 : 6} md={layout === 'double' ? 12 : 6} lg={layout === 'double' ? 12 : 6}>
                <CurrentStatus
                  result={result}
                  analysisType={analysisType}
                />
              </Grid>

              {/* 6-Month Progress */}
              <Grid item xs={12} sm={layout === 'double' ? 12 : 6} md={layout === 'double' ? 12 : 6} lg={layout === 'double' ? 12 : 6}>
                <SixMonthProgress
                  result={result}
                  trendData={trendData}
                />
              </Grid>

              {/* Quick Tips */}
              <Grid item xs={12} sm={layout === 'double' ? 12 : 6} md={layout === 'double' ? 12 : 6} lg={layout === 'double' ? 12 : 6}>
                <QuickTips
                  analysisName={result.analysis_name}
                  withinRange={withinRange}
                />
              </Grid>
            </Grid>
          </Box>
        </Collapse>
      </CardContent>
    </Card>
  );
};
