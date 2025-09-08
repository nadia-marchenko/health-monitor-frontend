import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Container,
  Card,
  CardContent,
  Grid,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  Alert,
  TextField,
  InputAdornment,
  IconButton,
  Collapse,
  Divider,
} from '@mui/material';
import { 
  Search,
  ExpandMore,
  ExpandLess,
  CheckCircle,
  Warning,
  Schedule,
  Description,
  Psychology,
} from '@mui/icons-material';
import { Header } from './ui/Header';
import { Loading } from './ui/Loading';
import { colors } from '../config/colors';
import { healthService } from '../services/healthService';
import { AnalysisType, AnalysisResult, HealthAnalysisFilters } from '../types/health';

export const AllResults: React.FC = () => {
  const [analysisTypes, setAnalysisTypes] = useState<AnalysisType[]>([]);
  const [results, setResults] = useState<AnalysisResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());
  
  // Filters
  const [filters, setFilters] = useState<HealthAnalysisFilters>({
    analysis_type: undefined,
    status: undefined,
    limit: 50,
  });
  const [searchTerm, setSearchTerm] = useState('');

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

  const isWithinReferenceRange = (result: AnalysisResult) => {
    const analysisType = analysisTypes.find(type => type.id === result.analysis_type_details.id);
    if (!analysisType) return null;
    
    return result.value >= analysisType.reference_range_min && 
           result.value <= analysisType.reference_range_max;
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

        {/* Filters */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <Grid container spacing={2} alignItems="center">
              <Grid item xs={12} sm={6} md={3}>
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
              
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Analysis Type</InputLabel>
                  <Select
                    value={filters.analysis_type || ''}
                    label="Analysis Type"
                    onChange={(e) => setFilters(prev => ({ 
                      ...prev, 
                      analysis_type: e.target.value ? Number(e.target.value) : undefined 
                    }))}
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
              
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Status</InputLabel>
                  <Select
                    value={filters.status || ''}
                    label="Status"
                    onChange={(e) => setFilters(prev => ({ 
                      ...prev, 
                      status: e.target.value as any || undefined 
                    }))}
                  >
                    <MenuItem value="">All Statuses</MenuItem>
                    <MenuItem value="verified">Verified</MenuItem>
                    <MenuItem value="needs_review">Needs Review</MenuItem>
                    <MenuItem value="pending">Pending</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              
              <Grid item xs={12} sm={6} md={3}>
                <FormControl fullWidth>
                  <InputLabel>Results per page</InputLabel>
                  <Select
                    value={filters.limit || 50}
                    label="Results per page"
                    onChange={(e) => setFilters(prev => ({ 
                      ...prev, 
                      limit: Number(e.target.value) 
                    }))}
                  >
                    <MenuItem value={25}>25</MenuItem>
                    <MenuItem value={50}>50</MenuItem>
                    <MenuItem value={100}>100</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
          </CardContent>
        </Card>

        {loading && <Loading message="Loading analysis results..." />}

        {!loading && (
          <>
            {/* Results Summary */}
            <Card sx={{ mb: 3 }}>
              <CardContent>
                <Grid container spacing={3}>
                  <Grid item xs={12} sm={4}>
                    <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, mb: 1 }}>
                      Total Results
                    </Typography>
                    <Typography variant="h4" sx={{ color: colors.primary, fontWeight: 700 }}>
                      {filteredResults.length}
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={12} sm={4}>
                    <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, mb: 1 }}>
                      Analysis Types
                    </Typography>
                    <Typography variant="h4" sx={{ color: colors.primary, fontWeight: 700 }}>
                      {Object.keys(groupedResults).length}
                    </Typography>
                  </Grid>
                  
                  <Grid item xs={12} sm={4}>
                    <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600, mb: 1 }}>
                      Verified Results
                    </Typography>
                    <Typography variant="h4" sx={{ color: colors.success, fontWeight: 700 }}>
                      {filteredResults.filter(r => r.verification_status === 'verified').length}
                    </Typography>
                  </Grid>
                </Grid>
              </CardContent>
            </Card>

            {/* Results List */}
            {Object.keys(groupedResults).length > 0 ? (
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {Object.entries(groupedResults).map(([analysisName, analysisResults]) => (
                  <Card key={analysisName}>
                    <CardContent>
                      <Typography variant="h6" sx={{ mb: 2, color: colors.primary, fontWeight: 600 }}>
                        {analysisName} ({analysisResults.length} records)
                      </Typography>
                      
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                        {analysisResults.map((result) => {
                          const isExpanded = expandedItems.has(result.id);
                          const withinRange = isWithinReferenceRange(result);
                          const analysisType = analysisTypes.find(type => type.id === result.analysis_type_details.id);

                          return (
                            <Card 
                              key={result.id} 
                              variant="outlined" 
                              sx={{ 
                                border: `1px solid ${colors.gray[200]}`,
                                '&:hover': {
                                  borderColor: colors.primary,
                                }
                              }}
                            >
                              <CardContent sx={{ pb: 1 }}>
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
                                  <IconButton size="small" onClick={() => toggleExpanded(result.id)}>
                                    {isExpanded ? <ExpandLess /> : <ExpandMore />}
                                  </IconButton>
                                </Box>

                                {/* Main Value Display */}
                                <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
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
                                </Box>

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
                        })}
                      </Box>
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
      </Container>
    </Box>
  );
};
