import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  IconButton,
  Chip,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Eye,
  Pill,
  Droplets,
  Heart,
  Activity,
  Zap,
  Brain,
  Stethoscope,
  Star,
} from 'lucide-react';
import { colors } from '../config/colors';
import { AnalysisResult, AnalysisType } from '../types/health';
import { healthService } from '../services/healthService';

interface AnalysisCardProps {
  result: AnalysisResult;
  analysisType?: AnalysisType;
  onOpenDetail: (result: AnalysisResult, analysisType?: AnalysisType, trendData?: any) => void;
  layout?: 'single' | 'double';
}

export const AnalysisCard: React.FC<AnalysisCardProps> = ({
  result,
  analysisType,
  onOpenDetail,
  layout = 'single',
}) => {
  const [trendData, setTrendData] = useState<{
    percentageChange: number;
    direction: 'up' | 'down' | 'stable' | 'insufficient_data';
  } | null>(null);
  const [trendLoading, setTrendLoading] = useState(false);
  const [isFavorite, setIsFavorite] = useState<boolean>(!!result.is_favorite);

  const toggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    try {
      const analysisTypeId = result.analysis_type_details.id;
      if (isFavorite) {
        await healthService.removeFavorite(analysisTypeId);
        setIsFavorite(false);
      } else {
        await healthService.addFavorite(analysisTypeId);
        setIsFavorite(true);
      }
    } catch (error) {
      console.error('Failed to toggle favorite:', error);
    }
  };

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
          direction: 'insufficient_data',
        });
      } finally {
        setTrendLoading(false);
      }
    };

    fetchTrendData();
  }, [result.analysis_type_details.id]);
  const getAnalysisIcon = (analysisName: string) => {
    const name = analysisName.toLowerCase();
    if (name.includes('cholesterol') || name.includes('lipid')) return <Heart size={20} />;
    if (name.includes('glucose') || name.includes('sugar')) return <Droplets size={20} />;
    if (name.includes('blood pressure') || name.includes('bp')) return <Activity size={20} />;
    if (name.includes('hemoglobin') || name.includes('hgb')) return <Droplets size={20} />;
    if (name.includes('vitamin') || name.includes('vit') || name.includes('folate') || name.includes('b12') || name.includes('d')) return <Pill size={20} />;
    if (name.includes('protein')) return <Activity size={20} />;
    if (name.includes('iron') || name.includes('ferritin')) return <Zap size={20} />;
    if (name.includes('thyroid') || name.includes('tsh')) return <Brain size={20} />;
    if (name.includes('kidney') || name.includes('creatinine')) return <Activity size={20} />;
    if (name.includes('liver') || name.includes('alt') || name.includes('ast')) return <Activity size={20} />;
    return <Stethoscope size={20} />;
  };

  const getTrendIcon = (direction: 'up' | 'down' | 'stable' | 'insufficient_data') => {
    switch (direction) {
      case 'up':
        return <TrendingUp size={20} color={colors.success} />;
      case 'down':
        return <TrendingDown size={20} color={colors.error} />;
      case 'stable':
        return <Minus size={20} color={colors.gray[500]} />;
      case 'insufficient_data':
        return <Minus size={20} color={colors.gray[400]} />;
      default:
        return <Minus size={20} color={colors.gray[500]} />;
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
      onClick={() => onOpenDetail(result, analysisType, trendData)}
      sx={{
        border: `1px solid ${colors.gray[200]}`,
        height: '100%',
        cursor: 'pointer',
        boxShadow: 'none',
        '&:hover': {
          borderColor: colors.primary,
        },
        transition: 'all 0.2s ease-in-out',
      }}
    >
      <CardContent sx={{ pb: 1, height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* Header */}
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: colors.primary,
              }}
            >
              {getAnalysisIcon(result.analysis_name)}
            </Box>
            <Box>
              <Typography variant="h6" sx={{ fontWeight: 600, color: colors.typography }}>
                {result.analysis_name}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {new Date(result.test_date).toLocaleDateString()}
              </Typography>
            </Box>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
            <IconButton
              size="small"
              onClick={toggleFavorite}
              aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
              sx={{
                color: isFavorite ? colors.warning : colors.gray[400],
                '&:hover': {
                  backgroundColor: `${colors.gray[100]}`,
                }
              }}
            >
              <Star size={20} fill={isFavorite ? colors.warning : 'none'} />
            </IconButton>
            <IconButton
              size="small"
              onClick={(e) => {
                e.stopPropagation();
                onOpenDetail(result, analysisType, trendData);
              }}
              sx={{
                color: colors.primary,
                '&:hover': {
                  backgroundColor: `${colors.primary}10`,
                }
              }}
            >
              <Eye size={20} />
            </IconButton>
          </Box>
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
          ) : trendData && trendData.direction !== 'insufficient_data' ? (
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
      </CardContent>
    </Card>
  );
};
