import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Container,
  Card,
  CardContent,
  Grid,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Chip,
  Select,
  MenuItem,
  FormControl,
} from '@mui/material';
import {
  Filter,
} from 'lucide-react';
import { PageLayout } from './ui/PageLayout';
import { LayoutSwitch } from './ui/LayoutSwitch';
import { SkeletonGrid } from './ui/SkeletonGrid';
import { Search } from './ui/Search';
import { Button } from './ui/Button';
import { HealthChart } from './charts/HealthChart';
import { AnalysisCard } from './AnalysisCard';
import { FiltersModal } from './FiltersModal';
import { DetailModal } from './DetailModal';
import { colors } from '../config/colors';
import { healthService } from '../services/healthService';
import { AnalysisType, AnalysisResult, HealthAnalysisFilters, AnalysisHistory } from '../types/health';

export const AllResults: React.FC = () => {
  const [analysisTypes, setAnalysisTypes] = useState<AnalysisType[]>([]);
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string>('');

  // Detail modal state
  const [detailModalOpen, setDetailModalOpen] = useState(false);
  const [selectedResult, setSelectedResult] = useState<AnalysisResult | null>(null);
  const [selectedAnalysisType, setSelectedAnalysisType] = useState<AnalysisType | undefined>(undefined);
  const [selectedTrendData, setSelectedTrendData] = useState<any>(null);

  // Chart state (kept for potential future use)
  const [chartOpen, setChartOpen] = useState(false);
  const [chartData, setChartData] = useState<AnalysisHistory | null>(null);

  // Filters
  const [filters, setFilters] = useState<HealthAnalysisFilters>({
    analysis_type: undefined,
    status: undefined,
    limit: 50,
    favorites_only: undefined,
    sort_by: 'test_date',
    sort_order: 'desc',
  });
  const [searchTerm, setSearchTerm] = useState('');

  // Layout state
  const [layout, setLayout] = useState<'single' | 'double'>('double');

  // Filters modal state
  const [filtersModalOpen, setFiltersModalOpen] = useState(false);


  const loadAnalysisTypes = async () => {
    try {
      const response = await healthService.getAnalysisTypes();
      setAnalysisTypes(response.analysis_types);
    } catch (error) {
      console.error('Failed to load analysis types:', error);
      throw error; // Re-throw to be caught by the calling function
    }
  };

  const loadResults = useCallback(async (setLoadingState = true): Promise<AnalysisResult[]> => {
    if (setLoadingState) {
      setLoading(true);
    }
    setError('');

    try {
      const response = await healthService.getLatestAnalysisResults(filters);
      setResults(response.analysis_results);
      return response.analysis_results;
    } catch (error) {
      setError('Failed to load analysis results');
      console.error('Error loading results:', error);
      throw error; // Re-throw to be caught by the calling function
    } finally {
      if (setLoadingState) {
        setLoading(false);
      }
    }
  }, [filters]);

  useEffect(() => {
    const initializeData = async () => {
      setLoading(true);
      try {
        await Promise.all([
          loadAnalysisTypes(),
          loadResults(false) // Don't set loading state here, it's handled by the useEffect
        ]);
        // Add a small delay to make skeleton visible during development
        await new Promise(resolve => setTimeout(resolve, 500));
      } catch (error) {
        console.error('Failed to initialize data:', error);
      } finally {
        setLoading(false);
      }
    };

    initializeData();
  }, []);

  useEffect(() => {
    loadResults();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters]);

  const getActiveFiltersCount = () => {
    let count = 0;
    if (filters.analysis_type) count++;
    if (filters.status) count++;
    if (filters.limit !== 50) count++;
    if (filters.favorites_only) count++;
    return count;
  };

  const getSortingDisplayText = () => {
    const sortBy = filters.sort_by || 'test_date';
    const sortOrder = filters.sort_order || 'desc';

    if (sortBy === 'test_date' && sortOrder === 'desc') {
      return 'by newest';
    } else if (sortBy === 'test_date' && sortOrder === 'asc') {
      return 'by oldest';
    } else if (sortBy === 'created_at' && sortOrder === 'desc') {
      return 'by newest entry';
    } else if (sortBy === 'created_at' && sortOrder === 'asc') {
      return 'by oldest entry';
    }
    return 'by newest';
  };

  const handleSortingChange = (value: string) => {
    const [sortBy, sortOrder] = value.split('-') as ['test_date' | 'created_at', 'asc' | 'desc'];
    setFilters(prev => ({
      ...prev,
      sort_by: sortBy,
      sort_order: sortOrder,
    }));
  };

  const getCurrentSortValue = () => {
    const sortBy = filters.sort_by || 'test_date';
    const sortOrder = filters.sort_order || 'desc';
    return `${sortBy}-${sortOrder}`;
  };

  const handleOpenDetail = (result: AnalysisResult, analysisType?: AnalysisType, trendData?: any) => {
    setSelectedResult(result);
    setSelectedAnalysisType(analysisType);
    setSelectedTrendData(trendData);
    setDetailModalOpen(true);
  };

  const handleCloseDetail = () => {
    setDetailModalOpen(false);
    setSelectedResult(null);
    setSelectedAnalysisType(undefined);
    setSelectedTrendData(null);
  };

  // Removed unused handleOpenChart function since charts are now handled within AnalysisCard

  const handleCloseChart = () => {
    setChartOpen(false);
    setChartData(null);
  };

  const filteredResults = results.filter(result =>
    searchTerm === '' ||
    result.analysis_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    result.analysis_type_details.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <PageLayout
      title="All Analysis Results"
      description="View and manage all your health analysis results"
      maxWidth={false}
      contentSx={{
        transition: 'padding-right 0.3s ease-in-out',
        pr: detailModalOpen ? { xs: 0, sm: '460px' } : 0,
      }}
      headerRightInset={detailModalOpen ? 460 : 0}
      contentInnerSx={{
        transition: 'max-width 0.3s ease-in-out, margin 0.3s ease-in-out',
        maxWidth: detailModalOpen ? '100%' : '1200px',
        mx: 'auto',
      }}
    >
      <Box>
        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Search and Controls - two-row layout without background/border */}
        <Box sx={{ mb: 3 }}>
          {/* First row: search + filters left, layout right */}
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box sx={{ flex: 1 }}>
                  <Search
                    placeholder="Search analyses..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    onClear={() => setSearchTerm('')}
                    size="medium"
                  />
                </Box>
                <Button
                  variant="outlined"
                  color="primary"
                  startIcon={<Filter size={20} />}
                  onClick={() => setFiltersModalOpen(true)}
                  sx={{ minHeight: '48px' }}
                >
                  Filters
                  {getActiveFiltersCount() > 0 && (
                    <Chip
                      label={getActiveFiltersCount()}
                      size="small"
                      sx={{
                        ml: 1,
                        backgroundColor: colors.primary,
                        color: 'white',
                        fontSize: '0.75rem',
                        height: 20,
                        minWidth: 20,
                      }}
                    />
                  )}
                </Button>
              </Box>
            </Grid>
            <Grid item xs={12} md={6}>
              <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'flex-end' }}>
                <LayoutSwitch
                  layout={layout}
                  onLayoutChange={setLayout}
                />
              </Box>
            </Grid>
          </Grid>
          {/* Second row: count left, sorting right (placeholder for future sorting) */}
          <Grid container spacing={2} alignItems="center" sx={{ mt: 1 }}>
            <Grid item xs={12} md={12}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2 }}>
                <Typography variant="body1" sx={{ color: colors.muted, fontWeight: 600 }}>
                  {filteredResults.length} analyses
                </Typography>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography variant="body2" sx={{ color: colors.muted }}>
                    Sorting:
                  </Typography>
                  <FormControl size="small" sx={{ minWidth: 160 }}>
                    <Select
                      value={getCurrentSortValue()}
                      onChange={(e) => handleSortingChange(e.target.value)}
                      sx={{
                        '& .MuiSelect-select': {
                          py: 0.5,
                          fontSize: '0.875rem',
                          textDecoration: 'underline',
                          color: colors.primary,
                        },
                        '& .MuiOutlinedInput-notchedOutline': {
                          border: 'none',
                        },
                        '&:hover .MuiOutlinedInput-notchedOutline': {
                          border: 'none',
                        },
                        '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
                          border: 'none',
                        },
                      }}
                    >
                      <MenuItem value="test_date-desc">by newest</MenuItem>
                      <MenuItem value="test_date-asc">by oldest</MenuItem>
                      <MenuItem value="created_at-desc">by newest entry</MenuItem>
                      <MenuItem value="created_at-asc">by oldest entry</MenuItem>
                    </Select>
                  </FormControl>
                </Box>
              </Box>
            </Grid>
          </Grid>

          {/* Active Filters Chips */}
          {getActiveFiltersCount() > 0 && (
            <Box sx={{ mt: 2, display: 'flex', gap: 1, flexWrap: 'wrap' }}>
              {filters.analysis_type && (
                <Chip
                  label={`Type: ${analysisTypes.find(t => t.id === filters.analysis_type)?.name || 'Unknown'}`}
                  onDelete={() => setFilters(prev => ({ ...prev, analysis_type: undefined }))}
                  size="small"
                  sx={{
                    backgroundColor: `${colors.primary}20`,
                    color: colors.primary,
                  }}
                />
              )}
              {filters.status && (
                <Chip
                  label={`Status: ${filters.status.replace('_', ' ')}`}
                  onDelete={() => setFilters(prev => ({ ...prev, status: undefined }))}
                  size="small"
                  sx={{
                    backgroundColor: `${colors.primary}20`,
                    color: colors.primary,
                  }}
                />
              )}
              {filters.favorites_only && (
                <Chip
                  label={`Favorites only`}
                  onDelete={() => setFilters(prev => ({ ...prev, favorites_only: undefined }))}
                  size="small"
                  sx={{
                    backgroundColor: `${colors.primary}20`,
                    color: colors.primary,
                  }}
                />
              )}
              {filters.limit !== 50 && (
                <Chip
                  label={`Limit: ${filters.limit}`}
                  onDelete={() => setFilters(prev => ({ ...prev, limit: 50 }))}
                  size="small"
                  sx={{
                    backgroundColor: `${colors.primary}20`,
                    color: colors.primary,
                  }}
                />
              )}
            </Box>
          )}
        </Box>

        {loading ? (
          <SkeletonGrid count={8} layout={layout} />
        ) : (
          <>
            {/* Analysis Cards */}
            {filteredResults.length > 0 ? (
              <Grid container spacing={2}>
                {filteredResults.map((result) => {
                  const analysisType = analysisTypes.find(type => type.id === result.analysis_type_details.id);

                  return (
                    <Grid
                      item
                      xs={12}
                      sm={layout === 'single' ? 12 : 6}
                      md={layout === 'single' ? 12 : 6}
                      lg={layout === 'single' ? 12 : 6}
                      xl={layout === 'single' ? 12 : 6}
                      key={result.id}
                    >
                      <AnalysisCard
                        result={result}
                        analysisType={analysisType}
                        onOpenDetail={handleOpenDetail}
                        layout={layout}
                        onChanged={async () => {
                          try {
                            await loadResults(false);
                          } catch { }
                        }}
                      />
                    </Grid>
                  );
                })}
              </Grid>
            ) : (
              <Card>
                <CardContent>
                  <Typography variant="body1" color="text.secondary" textAlign="center">
                    No analysis results found. Upload some health documents to get started.
                  </Typography>
                </CardContent>
              </Card>
            )}
          </>
        )}

        {/* Chart Dialog */}
        <Dialog
          open={chartOpen}
          onClose={handleCloseChart}
          maxWidth="lg"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 2,
              backgroundColor: colors.background,
            }
          }}
        >
          <DialogTitle sx={{ color: colors.typography, fontWeight: 600 }}>
            Analysis Trend Chart
          </DialogTitle>
          <DialogContent>
            {chartData ? (
              <HealthChart historyData={chartData} height={400} />
            ) : (
              <Typography variant="body2" color="text.secondary" textAlign="center" sx={{ py: 4 }}>
                No chart data available
              </Typography>
            )}
          </DialogContent>
          <DialogActions>
            <Button variant="outlined" onClick={handleCloseChart}>
              Close
            </Button>
          </DialogActions>
        </Dialog>

        {/* Filters Modal */}
        <FiltersModal
          open={filtersModalOpen}
          onClose={() => setFiltersModalOpen(false)}
          filters={filters}
          onFiltersChange={setFilters}
          analysisTypes={analysisTypes}
        />

        {/* Detail Modal */}
        {selectedResult && (
          <DetailModal
            open={detailModalOpen}
            onClose={handleCloseDetail}
            result={selectedResult}
            analysisType={selectedAnalysisType}
            trendData={selectedTrendData}
            onAddData={() => { }}
            onDataAdded={async () => {
              try {
                const latest = await loadResults(false);
                const match = latest.find(r => r.analysis_type_details.id === selectedResult.analysis_type_details.id);
                if (match) {
                  setSelectedResult(match);
                }
              } catch (e) {
                // ignore; errors handled in loadResults
              }
            }}
          />
        )}

      </Box>
    </PageLayout>
  );
};
