import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Box,
  Chip,
} from '@mui/material';
import { colors } from '../config/colors';
import { AnalysisType, HealthAnalysisFilters } from '../types/health';
import { Button } from './ui/Button';

interface FiltersModalProps {
  open: boolean;
  onClose: () => void;
  filters: HealthAnalysisFilters;
  onFiltersChange: (filters: HealthAnalysisFilters) => void;
  analysisTypes: AnalysisType[];
}

export const FiltersModal: React.FC<FiltersModalProps> = ({
  open,
  onClose,
  filters,
  onFiltersChange,
  analysisTypes,
}) => {
  const handleFilterChange = (key: keyof HealthAnalysisFilters, value: any) => {
    onFiltersChange({
      ...filters,
      [key]: value,
    });
  };

  const clearFilters = () => {
    onFiltersChange({
      analysis_type: undefined,
      status: undefined,
      limit: 50,
      favorites_only: undefined,
      sort_by: 'test_date',
      sort_order: 'desc',
    });
  };

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.analysis_type) count++;
    if (filters.status) count++;
    if (filters.limit !== 50) count++;
    if (filters.favorites_only) count++;
    return count;
  };

  const activeFiltersCount = getActiveFiltersCount();

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: 2,
          backgroundColor: colors.background,
        }
      }}
    >
      <DialogTitle sx={{ color: colors.typography, fontWeight: 600 }}>
        Filter Results
        {activeFiltersCount > 0 && (
          <Chip
            label={`${activeFiltersCount} active`}
            size="small"
            sx={{
              ml: 2,
              backgroundColor: `${colors.primary}20`,
              color: colors.primary,
              fontWeight: 500,
            }}
          />
        )}
      </DialogTitle>

      <DialogContent>
        <Grid container spacing={3} sx={{ mt: 1 }}>
          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>Analysis Type</InputLabel>
              <Select
                value={filters.analysis_type || ''}
                label="Analysis Type"
                onChange={(e) => handleFilterChange('analysis_type', e.target.value ? Number(e.target.value) : undefined)}
              >
                <MenuItem value="">All Types</MenuItem>
                {analysisTypes.map((type) => (
                  <MenuItem key={type.id} value={type.id}>
                    {type.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={filters.status || ''}
                label="Status"
                onChange={(e) => handleFilterChange('status', e.target.value || undefined)}
              >
                <MenuItem value="">All Statuses</MenuItem>
                <MenuItem value="verified">Verified</MenuItem>
                <MenuItem value="needs_review">Needs Review</MenuItem>
                <MenuItem value="pending">Pending</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>Favorites</InputLabel>
              <Select
                value={typeof filters.favorites_only === 'undefined' ? '' : (filters.favorites_only ? '1' : '0')}
                label="Favorites"
                onChange={(e) => {
                  const val = e.target.value as string;
                  handleFilterChange('favorites_only', val === '' ? undefined : val === '1');
                }}
              >
                <MenuItem value="">All</MenuItem>
                <MenuItem value="1">Favorites only</MenuItem>
                <MenuItem value="0">Non-favorites only</MenuItem>
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12}>
            <FormControl fullWidth>
              <InputLabel>Results per page</InputLabel>
              <Select
                value={filters.limit || 50}
                label="Results per page"
                onChange={(e) => handleFilterChange('limit', Number(e.target.value))}
              >
                <MenuItem value={25}>25</MenuItem>
                <MenuItem value={50}>50</MenuItem>
                <MenuItem value={100}>100</MenuItem>
              </Select>
            </FormControl>
          </Grid>
        </Grid>
      </DialogContent>

      <DialogActions sx={{ p: 3, pt: 1 }}>
        <Button
          variant="text"
          color="gray"
          onClick={clearFilters}
          disabled={activeFiltersCount === 0}
        >
          Clear All
        </Button>
        <Box sx={{ flex: 1 }} />
        <Button
          onClick={onClose}
          variant="contained"
        >
          Apply Filters
        </Button>
      </DialogActions>
    </Dialog>
  );
};
