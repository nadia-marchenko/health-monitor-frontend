import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Card,
  CardContent,
  IconButton,
  Chip,
  Menu,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button as MuiButton,
} from '@mui/material';
import {
  TrendingUp,
  TrendingDown,
  Minus,
  Pill,
  Droplets,
  Heart,
  Activity,
  Zap,
  Brain,
  Stethoscope,
  Star,
  MoreVertical,
  Edit3,
  Trash2,
} from 'lucide-react';
import { colors } from '../config/colors';
import { AnalysisResult, AnalysisType } from '../types/health';
import { healthService } from '../services/healthService';
import { AnalysisForm, AnalysisFormValues } from './forms/AnalysisForm';
import { toast } from './ui/Toast';
import { ConfirmDialog } from './ui/ConfirmDialog';

interface AnalysisCardProps {
  result: AnalysisResult;
  analysisType?: AnalysisType;
  onOpenDetail: (result: AnalysisResult, analysisType?: AnalysisType, trendData?: any) => void;
  layout?: 'single' | 'double';
  onChanged?: () => void;
}

export const AnalysisCard: React.FC<AnalysisCardProps> = ({
  result,
  analysisType,
  onOpenDetail,
  layout = 'single',
  onChanged,
}) => {
  const [trendData, setTrendData] = useState<{
    percentageChange: number;
    direction: 'up' | 'down' | 'stable' | 'insufficient_data';
  } | null>(null);
  const [trendLoading, setTrendLoading] = useState(false);
  const [isFavorite, setIsFavorite] = useState<boolean>(!!result.is_favorite);
  const [menuAnchorEl, setMenuAnchorEl] = useState<null | HTMLElement>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  const openMenu = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    setMenuAnchorEl(e.currentTarget);
  };
  const closeMenu = () => setMenuAnchorEl(null);

  const handleOpenEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    closeMenu();
    setIsEditOpen(true);
  };
  const handleOpenDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    closeMenu();
    setIsDeleteOpen(true);
  };

  const handleSubmitEdit = async (values: AnalysisFormValues) => {
    try {
      setIsSubmitting(true);
      await healthService.updateAnalysisResult(result.id, {
        analysis_name: values.analysis_name,
        analysis_type_id: values.analysis_type_id!,
        value: parseFloat(String(values.value)),
        unit: values.unit,
        reference_range: values.reference_range,
        test_date: values.test_date,
        notes: values.notes,
      });
      toast.success('Analysis updated');
      setIsEditOpen(false);
      onChanged && onChanged();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to update');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    try {
      setIsSubmitting(true);
      await healthService.deleteAnalysisResult(result.id);
      toast.success('Analysis deleted');
      setIsDeleteOpen(false);
      onChanged && onChanged();
    } catch (err: any) {
      toast.error(err?.response?.data?.message || 'Failed to delete');
    } finally {
      setIsSubmitting(false);
    }
  };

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
              onClick={openMenu}
              sx={{ color: colors.gray[600], '&:hover': { backgroundColor: `${colors.gray[100]}` } }}
              aria-label="More actions"
            >
              <MoreVertical size={20} />
            </IconButton>
            <Menu anchorEl={menuAnchorEl} open={Boolean(menuAnchorEl)} onClose={closeMenu} onClick={(e) => e.stopPropagation()}>
              <MenuItem onClick={handleOpenEdit}>
                <Edit3 size={16} style={{ marginRight: 8 }} /> Edit
              </MenuItem>
              <MenuItem onClick={handleOpenDelete} sx={{ color: colors.error }}>
                <Trash2 size={16} style={{ marginRight: 8 }} /> Delete
              </MenuItem>
            </Menu>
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
      {/* Edit Modal */}
      <Dialog open={isEditOpen} onClose={() => setIsEditOpen(false)} onClick={(e) => e.stopPropagation()} fullWidth maxWidth="sm">
        <DialogTitle>Edit Analysis</DialogTitle>
        <DialogContent sx={{
          p: 3,
          '&.MuiDialogContent-root': {
            paddingTop: '24px !important',
            paddingBottom: '24px !important',
            paddingLeft: '24px !important',
            paddingRight: '24px !important'
          }
        }}>
          <AnalysisForm
            initialValues={{
              analysis_name: result.analysis_name,
              value: result.value,
              unit: result.unit,
              reference_range: result.reference_range,
              test_date: result.test_date?.slice(0, 10),
              notes: '',
              analysis_type_id: result.analysis_type_details.id,
            }}
            onSubmit={handleSubmitEdit}
            onCancel={() => setIsEditOpen(false)}
            submitLabel={isSubmitting ? 'Saving...' : 'Save'}
            cancelLabel="Cancel"
            disabled={isSubmitting}
          />
        </DialogContent>
      </Dialog>
      {/* Delete Confirm */}
      <ConfirmDialog
        open={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleConfirmDelete}
        title="Delete analysis?"
        description="This action cannot be undone."
        confirmLabel={isSubmitting ? 'Deleting...' : 'Delete'}
        cancelLabel="Cancel"
        loading={isSubmitting}
      />
    </Card>
  );
};
