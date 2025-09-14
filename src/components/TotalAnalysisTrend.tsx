import React, { useState, useEffect, useImperativeHandle, forwardRef } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
} from '@mui/material';
import { Add } from '@mui/icons-material';
import { colors } from '../config/colors';
import { HealthChart } from './charts/HealthChart';
import { healthService } from '../services/healthService';
import { AnalysisHistory } from '../types/health';
import { Input } from './ui/Input';

interface TotalAnalysisTrendProps {
  analysisTypeId: number;
  analysisName: string;
  analysisType?: {
    id: number;
    name: string;
    standard_unit: string;
    reference_range_min?: number;
    reference_range_max?: number;
  };
}

export interface TotalAnalysisTrendRef {
  openAddDataModal: () => void;
}

export const TotalAnalysisTrend = forwardRef<TotalAnalysisTrendRef, TotalAnalysisTrendProps>(({
  analysisTypeId,
  analysisName,
  analysisType,
}, ref) => {
  const [chartData, setChartData] = useState<AnalysisHistory | null>(null);
  const [chartLoading, setChartLoading] = useState(false);
  const [addDataModalOpen, setAddDataModalOpen] = useState(false);
  const [newValue, setNewValue] = useState('');
  const [newDate, setNewDate] = useState(new Date().toISOString().split('T')[0]);
  const [addingData, setAddingData] = useState(false);
  const [error, setError] = useState('');

  const loadChartData = async () => {
    setChartLoading(true);
    setError('');

    try {
      const historyData = await healthService.getAnalysisHistory(analysisTypeId);
      setChartData(historyData);
    } catch (error) {
      console.error('Failed to load chart data:', error);
      setError('Failed to load chart data');
    } finally {
      setChartLoading(false);
    }
  };

  useEffect(() => {
    loadChartData();
  }, [analysisTypeId]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleAddData = async () => {
    if (!newValue || !newDate) {
      setError('Please fill in all fields');
      return;
    }

    setAddingData(true);
    setError('');

    try {
      await healthService.addManualDataPoint({
        analysis_type_id: analysisTypeId,
        value: parseFloat(newValue),
        unit: analysisType?.standard_unit || 'mg/dL',
        test_date: newDate,
        notes: 'Manually added data point',
      });

      setAddDataModalOpen(false);
      setNewValue('');
      setNewDate(new Date().toISOString().split('T')[0]);

      // Refresh chart data
      loadChartData();
    } catch (error) {
      setError('Failed to add data point');
      console.error('Error adding manual data:', error);
    } finally {
      setAddingData(false);
    }
  };

  // Expose modal opening function to parent via ref
  useImperativeHandle(ref, () => ({
    openAddDataModal: () => setAddDataModalOpen(true)
  }));

  return (
    <Box>
      {/* Chart - Always Visible */}
      <Box sx={{ mb: 2 }}>
        {chartLoading ? (
          <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
            <Typography>Loading chart data...</Typography>
          </Box>
        ) : chartData ? (
          <HealthChart historyData={chartData} height={300} />
        ) : error ? (
          <Alert severity="error">{error}</Alert>
        ) : (
          <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ py: 4 }}>
            No chart data available
          </Typography>
        )}
      </Box>


      {/* Add Data Modal */}
      <Dialog
        open={addDataModalOpen}
        onClose={() => setAddDataModalOpen(false)}
        maxWidth="sm"
        fullWidth
        disableScrollLock={true}
        PaperProps={{
          sx: {
            borderRadius: 2,
            backgroundColor: colors.background,
            zIndex: 1600,
            position: 'fixed',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
          }
        }}
        sx={{
          zIndex: 1600,
          '& .MuiBackdrop-root': {
            backgroundColor: 'rgba(0, 0, 0, 0.3)',
            zIndex: 1599,
          }
        }}
      >
        <DialogTitle sx={{ color: colors.typography, fontWeight: 600 }}>
          Add New Data Point
        </DialogTitle>
        <DialogContent>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
            {error && (
              <Alert severity="error">{error}</Alert>
            )}

            <Input
              label="Value"
              type="number"
              value={newValue}
              onChange={(e) => setNewValue(e.target.value)}
              required
              placeholder="Enter the measurement value"
              size="medium"
            />

            <Input
              label="Date"
              type="date"
              value={newDate}
              onChange={(e) => setNewDate(e.target.value)}
              required
              InputLabelProps={{
                shrink: true,
              }}
              size="medium"
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button
            onClick={() => setAddDataModalOpen(false)}
            sx={{ color: colors.gray[600] }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleAddData}
            disabled={addingData || !newValue || !newDate}
            sx={{
              backgroundColor: colors.primary,
              color: 'white',
              '&:hover': {
                backgroundColor: colors.primaryDark,
              },
              '&:disabled': {
                backgroundColor: colors.gray[300],
                color: colors.gray[500],
              }
            }}
          >
            {addingData ? 'Adding...' : 'Add Data'}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
});
