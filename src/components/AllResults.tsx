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
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Chip,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Search,
  FilterList,
  ViewList,
  ViewModule,
} from '@mui/icons-material';
import { Header } from './ui/Header';
import { Loading } from './ui/Loading';
import { HealthChart } from './charts/HealthChart';
import { ResultCard } from './ResultCard';
import { FiltersModal } from './FiltersModal';
import { colors } from '../config/colors';
import { healthService } from '../services/healthService';
import { AnalysisType, AnalysisResult, HealthAnalysisFilters, AnalysisHistory } from '../types/health';

export const AllResults: React.FC = () => {
  const [analysisTypes, setAnalysisTypes] = useState<AnalysisType[]>([]);
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());

  // Chart state
  const [chartOpen, setChartOpen] = useState(false);
  const [chartData, setChartData] = useState<AnalysisHistory | null>(null);
  const [chartLoading, setChartLoading] = useState(false);

  // Filters
  const [filters, setFilters] = useState<HealthAnalysisFilters>({
    analysis_type: undefined,
    status: undefined,
    limit: 50,
  });
  const [searchTerm, setSearchTerm] = useState('');

  // Layout toggle state
  const [isTwoColumnLayout, setIsTwoColumnLayout] = useState(false);

  // Filters modal state
  const [filtersModalOpen, setFiltersModalOpen] = useState(false);

  const loadAnalysisTypes = async () => {
    try {
      const response = await healthService.getAnalysisTypes();
      setAnalysisTypes(response.analysis_types);
    } catch (error) {
      console.error('Failed to load analysis types:', error);
    }
  };

  const loadResults = useCallback(async () => {
    setLoading(true);
    setError('');

    try {
      const response = await healthService.getAnalysisResults(filters);
      setResults(response.analysis_results);
    } catch (error) {
      setError('Failed to load analysis results');
      console.error('Error loading results:', error);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    loadAnalysisTypes();
    loadResults();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loadResults]);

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

  const toggleExpanded = (id: number) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedItems(newExpanded);
  };

  const handleOpenChart = async (analysisTypeId: number) => {
    setChartLoading(true);
    setChartOpen(true);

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

  const handleCloseChart = () => {
    setChartOpen(false);
    setChartData(null);
  };

  const filteredResults = results.filter(result =>
    searchTerm === '' ||
    result.analysis_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    result.analysis_type_details.name.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const groupedResults = filteredResults.reduce((groups, result) => {
    const key = result.analysis_name;
    if (!groups[key]) {
      groups[key] = [];
    }
    groups[key].push(result);
    return groups;
  }, {} as Record<string, AnalysisResult[]>);

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: colors.background }}>
      <Header />

      <Container maxWidth="lg" sx={{ py: 4, mt: 8 }}>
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
                        <Search />
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={4}>
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Button
                    variant="outlined"
                    startIcon={<FilterList />}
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
                    {filteredResults.length} results
                  </Typography>
                  <IconButton
                    onClick={() => setIsTwoColumnLayout(!isTwoColumnLayout)}
                    sx={{
                      color: isTwoColumnLayout ? colors.primary : colors.gray[500],
                      backgroundColor: isTwoColumnLayout ? `${colors.primary}10` : 'transparent',
                      '&:hover': {
                        backgroundColor: `${colors.primary}20`,
                      }
                    }}
                    title={isTwoColumnLayout ? 'Switch to single column layout' : 'Switch to two column layout'}
                  >
                    {isTwoColumnLayout ? <ViewModule /> : <ViewList />}
                  </IconButton>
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

        {loading && <Loading message="Loading analysis results..." />}

        {!loading && (
          <>
            {/* Results List */}
            {Object.keys(groupedResults).length > 0 ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {Object.entries(groupedResults).map(([analysisName, analysisResults]) => (
                  <Card key={analysisName}>
                    <CardContent>
                      <Typography variant="h6" sx={{ mb: 2, color: colors.primary, fontWeight: 600 }}>
                        {analysisName} ({analysisResults.length} records)
                      </Typography>

                      <Grid container spacing={2}>
                        {analysisResults.map((result) => {
                          const isExpanded = expandedItems.has(result.id);
                          const analysisType = analysisTypes.find(type => type.id === result.analysis_type_details.id);

                          return (
                            <Grid
                              item
                              xs={12}
                              sm={isTwoColumnLayout ? 6 : 12}
                              md={isTwoColumnLayout ? 6 : 12}
                              key={result.id}
                            >
                              <ResultCard
                                result={result}
                                analysisType={analysisType}
                                isExpanded={isExpanded}
                                onToggleExpanded={toggleExpanded}
                                onOpenChart={handleOpenChart}
                              />
                            </Grid>
                          );
                        })}
                      </Grid>
                    </CardContent>
                  </Card>
                ))}
              </Box>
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
            {chartLoading ? (
              <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
                <Loading message="Loading chart data..." />
              </Box>
            ) : chartData ? (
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
      </Container>
    </Box>
  );
};
