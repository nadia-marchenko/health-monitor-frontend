import React, { useRef } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Divider,
  Fade,
  Slide,
  Button,
} from '@mui/material';
import { X, Plus } from 'lucide-react';
import { colors } from '../config/colors';
import { AnalysisResult, AnalysisType } from '../types/health';
import { TotalAnalysisTrend, TotalAnalysisTrendRef } from './TotalAnalysisTrend';
import { CurrentStatus } from './CurrentStatus';
import { SixMonthProgress } from './SixMonthProgress';
import { QuickTips } from './QuickTips';

interface DetailModalProps {
  open: boolean;
  onClose: () => void;
  result: AnalysisResult;
  analysisType?: AnalysisType;
  trendData?: {
    percentageChange: number;
    direction: 'up' | 'down' | 'stable';
  } | null;
  onAddData?: () => void;
}

export const DetailModal: React.FC<DetailModalProps> = ({
  open,
  onClose,
  result,
  analysisType,
  trendData,
  onAddData,
}) => {
  const trendRef = useRef<TotalAnalysisTrendRef>(null);
  const isWithinReferenceRange = () => {
    if (!analysisType) return null;
    return result.value >= analysisType.reference_range_min &&
      result.value <= analysisType.reference_range_max;
  };

  const withinRange = isWithinReferenceRange();

  return (
    <>
      {/* Modal */}
      <Slide
        direction="left"
        in={open}
        mountOnEnter
        unmountOnExit
        timeout={300}
      >
        <Box
          sx={{
            position: 'fixed',
            top: 64, // Header height
            right: 0,
            bottom: 0,
            width: { xs: '100%', sm: '450px' },
            backgroundColor: 'white',
            boxShadow: '-4px 0 20px rgba(0, 0, 0, 0.15)',
            zIndex: 1400,
            display: 'flex',
            flexDirection: 'column',
            overflow: 'hidden',
            willChange: 'auto',
            transform: 'translateZ(0)', // Force hardware acceleration
          }}
        >
          {/* Header */}
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              p: 3,
              borderBottom: `1px solid ${colors.gray[200]}`,
              backgroundColor: 'white',
              flexShrink: 0,
              position: 'relative',
              zIndex: 1401,
            }}
          >
            <Typography
              variant="h4"
              sx={{
                fontWeight: 600,
                color: colors.typography,
                flex: 1,
                mr: 2,
              }}
            >
              {result.analysis_name}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
              {onAddData && (
                <Button
                  variant="contained"
                  startIcon={<Plus size={18} />}
                  onClick={() => trendRef.current?.openAddDataModal()}
                  size="small"
                  sx={{
                    backgroundColor: colors.primary,
                    '&:hover': {
                      backgroundColor: colors.primaryDark,
                    }
                  }}
                >
                  Add Data
                </Button>
              )}
              <IconButton
                onClick={onClose}
                sx={{
                  color: colors.gray[600],
                  '&:hover': {
                    backgroundColor: colors.gray[100],
                  },
                }}
              >
                <X size={24} />
              </IconButton>
            </Box>
          </Box>

          {/* Scrollable Content */}
          <Box
            sx={{
              flex: 1,
              overflowY: 'auto',
              p: 3,
              position: 'relative',
              zIndex: 1400,
            }}
          >
            {/* Analysis Overview */}
            <Box sx={{ mb: 4 }}>
              <Typography
                variant="h3"
                sx={{
                  fontWeight: 700,
                  color: colors.primary,
                  mb: 2,
                }}
              >
                {result.value} {result.unit}
              </Typography>

              {analysisType && (
                <Typography
                  variant="body1"
                  sx={{
                    color: colors.muted,
                    mb: 1,
                  }}
                >
                  Optimal range: {analysisType.reference_range_min} - {analysisType.reference_range_max} {analysisType.standard_unit}
                </Typography>
              )}

              <Typography
                variant="body2"
                sx={{
                  color: colors.muted,
                }}
              >
                Test Date: {new Date(result.test_date).toLocaleDateString()}
              </Typography>
            </Box>

            <Divider sx={{ mb: 4, borderColor: colors.gray[200] }} />

            {/* Total Analysis Trend */}
            <Box sx={{ mb: 4 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  color: colors.typography,
                  mb: 2,
                }}
              >
                Analysis Trend
              </Typography>
              <TotalAnalysisTrend
                ref={trendRef}
                analysisTypeId={result.analysis_type_details.id}
                analysisName={result.analysis_name}
                analysisType={analysisType}
              />
            </Box>

            <Divider sx={{ mb: 4, borderColor: colors.gray[200] }} />

            {/* Current Status */}
            <Box sx={{ mb: 4 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  color: colors.typography,
                  mb: 2,
                }}
              >
                Current Status
              </Typography>
              <CurrentStatus
                result={result}
                analysisType={analysisType}
              />
            </Box>

            <Divider sx={{ mb: 4, borderColor: colors.gray[200] }} />

            {/* 6-Month Progress */}
            <Box sx={{ mb: 4 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  color: colors.typography,
                  mb: 2,
                }}
              >
                6-Month Progress
              </Typography>
              <SixMonthProgress
                result={result}
                trendData={trendData}
              />
            </Box>

            <Divider sx={{ mb: 4, borderColor: colors.gray[200] }} />

            {/* Quick Tips */}
            <Box sx={{ mb: 4 }}>
              <Typography
                variant="h6"
                sx={{
                  fontWeight: 600,
                  color: colors.typography,
                  mb: 2,
                }}
              >
                Quick Tips
              </Typography>
              <QuickTips
                analysisName={result.analysis_name}
                withinRange={withinRange}
              />
            </Box>
          </Box>
        </Box>
      </Slide>
    </>
  );
};
