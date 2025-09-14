import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Container,
  Card,
  CardContent,
  Grid,
  Alert,
  TextField,
  InputAdornment,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Chip,
} from '@mui/material';
import {
  Search,
  Filter,
} from 'lucide-react';
import { Header } from './ui/Header';
import { Loading } from './ui/Loading';
import { LayoutSwitch } from './ui/LayoutSwitch';
import { SkeletonGrid } from './ui/SkeletonGrid';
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

  const loadResults = useCallback(async (setLoadingState = true) => {
    if (setLoadingState) {
      setLoading(true);
    }
    setError('');

    try {
      const response = await healthService.getLatestAnalysisResults(filters);
      setResults(response.analysis_results);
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
    return count;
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
    <Box sx={{ minHeight: '100vh', backgroundColor: colors.background }}>
      <Header />

      <Container
        maxWidth="lg"
        sx={{
          py: 4,
          pt: 16, // Increased top padding to ensure content is below header
          transition: 'max-width 0.3s ease-in-out, margin 0.3s ease-in-out',
          maxWidth: detailModalOpen ? { xs: 'lg', sm: 'calc(100% - 450px)' } : 'lg',
          margin: detailModalOpen ? { xs: '0 auto', sm: '0 auto 0 0' } : '0 auto',
        }}
      >
        <Typography
          variant="h4"
          component="h1"
          sx={{
            mb: 1,
            color: colors.typography,
            fontWeight: 700,
          }}
        >
          All Analysis Results
        </Typography>

        <Typography
          variant="body1"
          sx={{
            mb: 4,
            color: colors.muted,
          }}
        >
          View and manage all your health analysis results
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Search and Controls */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={6} md={4}>
                <TextField
                  fullWidth
                  placeholder="Search analyses..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  InputProps={{
                    startAdornment: (
                      <InputAdornment position="start">
                        <Search size={20} />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={4}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Button
                    variant="outlined"
                    startIcon={<Filter size={20} />}
                    onClick={() => setFiltersModalOpen(true)}
                    sx={{
                      borderColor: colors.gray[300],
                      color: colors.typography,
                      '&:hover': {
                        borderColor: colors.primary,
                        backgroundColor: `${colors.primary}10`,
                      }
                    }}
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

              <Grid item xs={12} sm={6} md={4}>
                <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <Typography variant="body1" sx={{ color: colors.muted }}>
                    {filteredResults.length} analyses
                  </Typography>
                  <LayoutSwitch
                    layout={layout}
                    onLayoutChange={setLayout}
                  />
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
          </CardContent>
        </Card>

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
            <Button onClick={handleCloseChart} sx={{ color: colors.primary }}>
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
          />
        )}

      </Container>
    </Box>
  );
};
