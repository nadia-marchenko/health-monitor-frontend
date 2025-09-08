import React, { useState, useEffect } from 'react';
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
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Collapse,
} from '@mui/material';
import { 
  TrendingUp, 
  TrendingDown, 
  TrendingFlat,
  ExpandMore,
  ExpandLess,
  Timeline,
  Assessment,
} from '@mui/icons-material';
import { Header } from './ui/Header';
import { Loading } from './ui/Loading';
import { colors } from '../config/colors';
import { healthService } from '../services/healthService';
import { AnalysisType, AnalysisHistory as AnalysisHistoryType } from '../types/health';

export const AnalysisHistory: React.FC = () => {
  const [analysisTypes, setAnalysisTypes] = useState<AnalysisType[]>([]);
  const [selectedAnalysisType, setSelectedAnalysisType] = useState<number | ''>('');
  const [historyData, setHistoryData] = useState<AnalysisHistoryType | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());

  useEffect(() => {
    loadAnalysisTypes();
  }, []);

  useEffect(() => {
    if (selectedAnalysisType && typeof selectedAnalysisType === 'number') {
      loadHistoryData(selectedAnalysisType);
    }
  }, [selectedAnalysisType]);

  const loadAnalysisTypes = async () => {
    try {
      const response = await healthService.getAnalysisTypes();
      setAnalysisTypes(response.analysis_types);
      
      // Auto-select first type if available
      if (response.analysis_types.length > 0) {
        setSelectedAnalysisType(response.analysis_types[0].id);
      }
    } catch (error) {
      setError('Failed to load analysis types');
      console.error('Error loading analysis types:', error);
    }
  };

  const loadHistoryData = async (analysisTypeId: number) => {
    setLoading(true);
    setError('');
    
    try {
      const response = await healthService.getAnalysisHistory(analysisTypeId);
      setHistoryData(response);
    } catch (error) {
      setError('Failed to load history data');
      console.error('Error loading history data:', error);
    } finally {
      setLoading(false);
    }
  };

  const getTrendIcon = (currentValue: number, previousValue?: number) => {
    if (!previousValue) return <TrendingFlat sx={{ color: colors.gray[400] }} />;
    
    if (currentValue > previousValue) {
      return <TrendingUp sx={{ color: colors.success }} />;
    } else if (currentValue < previousValue) {
      return <TrendingDown sx={{ color: colors.error }} />;
    } else {
      return <TrendingFlat sx={{ color: colors.gray[400] }} />;
    }
  };

  const getStatusChip = (isWithinRange: boolean) => (
    <Chip
      label={isWithinRange ? 'Normal' : 'Out of Range'}
      size="small"
      color={isWithinRange ? 'success' : 'error'}
      variant="outlined"
    />
  );

  const toggleRowExpansion = (id: number) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(id)) {
      newExpanded.delete(id);
    } else {
      newExpanded.add(id);
    }
    setExpandedRows(newExpanded);
  };

  const getValueTrend = () => {
    if (!historyData || historyData.history.length < 2) return null;
    
    const sortedHistory = [...historyData.history].sort(
      (a, b) => new Date(a.test_date).getTime() - new Date(b.test_date).getTime()
    );
    
    const latest = sortedHistory[sortedHistory.length - 1];
    const previous = sortedHistory[sortedHistory.length - 2];
    
    const change = ((latest.value - previous.value) / previous.value) * 100;
    const isImproving = historyData.analysis_type.reference_range_min && historyData.analysis_type.reference_range_max
      ? Math.abs(latest.value - (historyData.analysis_type.reference_range_min + historyData.analysis_type.reference_range_max) / 2) <
        Math.abs(previous.value - (historyData.analysis_type.reference_range_min + historyData.analysis_type.reference_range_max) / 2)
      : change > 0;
    
    return {
      change: Math.abs(change),
      isImproving,
      direction: change > 0 ? 'increase' : 'decrease'
    };
  };

  const trend = getValueTrend();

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
          Analysis History
        </Typography>

        <Typography
          variant="body1"
          sx={{
            mb: 4,
            color: colors.muted,
          }}
        >
          View your historical health analysis data and track trends over time
        </Typography>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Analysis Type Selector */}
        <Card sx={{ mb: 3 }}>
          <CardContent>
            <FormControl fullWidth>
              <InputLabel>Select Analysis Type</InputLabel>
              <Select
                value={selectedAnalysisType}
                label="Select Analysis Type"
                onChange={(e) => setSelectedAnalysisType(e.target.value as number)}
              >
                {analysisTypes.map((type) => (
                  <MenuItem key={type.id} value={type.id}>
                    {type.name} ({type.standard_unit})
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </CardContent>
        </Card>

        {loading && <Loading message="Loading history data..." />}

        {historyData && !loading && (
          <>
            {/* Summary Cards */}
            <Grid container spacing={3} sx={{ mb: 3 }}>
              <Grid item xs={12} sm={6} md={3}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Assessment sx={{ color: colors.primary, mr: 1 }} />
                      <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600 }}>
                        Total Records
                      </Typography>
                    </Box>
                    <Typography variant="h4" sx={{ color: colors.primary, fontWeight: 700 }}>
                      {historyData.total}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Timeline sx={{ color: colors.primary, mr: 1 }} />
                      <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600 }}>
                        Latest Value
                      </Typography>
                    </Box>
                    <Typography variant="h4" sx={{ color: colors.primary, fontWeight: 700 }}>
                      {historyData.history[0]?.value || 'N/A'} {historyData.analysis_type.standard_unit}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              <Grid item xs={12} sm={6} md={3}>
                <Card>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                      <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600 }}>
                        Reference Range
                      </Typography>
                    </Box>
                    <Typography variant="h6" sx={{ color: colors.typography, fontWeight: 600 }}>
                      {historyData.analysis_type.reference_range_min} - {historyData.analysis_type.reference_range_max}
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      {historyData.analysis_type.standard_unit}
                    </Typography>
                  </CardContent>
                </Card>
              </Grid>

              {trend && (
                <Grid item xs={12} sm={6} md={3}>
                  <Card>
                    <CardContent>
                      <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                        {trend.direction === 'increase' ? (
                          <TrendingUp sx={{ color: colors.success, mr: 1 }} />
                        ) : (
                          <TrendingDown sx={{ color: colors.error, mr: 1 }} />
                        )}
                        <Typography variant="h6" sx={{ fontSize: '1rem', fontWeight: 600 }}>
                          Recent Trend
                        </Typography>
                      </Box>
                      <Typography 
                        variant="h6" 
                        sx={{ 
                          color: trend.isImproving ? colors.success : colors.error, 
                          fontWeight: 600 
                        }}
                      >
                        {trend.change.toFixed(1)}% {trend.direction}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        {trend.isImproving ? 'Improving' : 'Needs attention'}
                      </Typography>
                    </CardContent>
                  </Card>
                </Grid>
              )}
            </Grid>

            {/* History Table */}
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, color: colors.primary }}>
                  {historyData.analysis_type.name} History
                </Typography>
                
                {historyData.analysis_type.description && (
                  <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                    {historyData.analysis_type.description}
                  </Typography>
                )}

                <TableContainer component={Paper} variant="outlined">
                  <Table>
                    <TableHead>
                      <TableRow sx={{ backgroundColor: colors.gray[50] }}>
                        <TableCell sx={{ fontWeight: 600 }}>Test Date</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Value</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Status</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Trend</TableCell>
                        <TableCell sx={{ fontWeight: 600 }}>Actions</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {historyData.history.map((record, index) => {
                        const previousRecord = historyData.history[index + 1];
                        const isExpanded = expandedRows.has(record.id);
                        
                        return (
                          <React.Fragment key={record.id}>
                            <TableRow>
                              <TableCell>
                                {new Date(record.test_date).toLocaleDateString()}
                              </TableCell>
                              <TableCell>
                                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                  {record.value} {record.unit}
                                </Typography>
                              </TableCell>
                              <TableCell>
                                {getStatusChip(record.is_within_range)}
                              </TableCell>
                              <TableCell>
                                {getTrendIcon(record.value, previousRecord?.value)}
                              </TableCell>
                              <TableCell>
                                <IconButton
                                  size="small"
                                  onClick={() => toggleRowExpansion(record.id)}
                                >
                                  {isExpanded ? <ExpandLess /> : <ExpandMore />}
                                </IconButton>
                              </TableCell>
                            </TableRow>
                            
                            <TableRow>
                              <TableCell style={{ paddingBottom: 0, paddingTop: 0 }} colSpan={5}>
                                <Collapse in={isExpanded} timeout="auto" unmountOnExit>
                                  <Box sx={{ margin: 2 }}>
                                    <Grid container spacing={2}>
                                      {record.notes && (
                                        <Grid item xs={12}>
                                          <Typography variant="body2" color="text.secondary">
                                            <strong>Notes:</strong> {record.notes}
                                          </Typography>
                                        </Grid>
                                      )}
                                      
                                      {record.analysis_result_details && (
                                        <>
                                          <Grid item xs={12} sm={6}>
                                            <Typography variant="body2" color="text.secondary">
                                              <strong>Verification Status:</strong> {record.analysis_result_details.verification_status}
                                            </Typography>
                                          </Grid>
                                          <Grid item xs={12} sm={6}>
                                            <Typography variant="body2" color="text.secondary">
                                              <strong>AI Confidence:</strong> {(record.analysis_result_details.ai_confidence_score * 100).toFixed(1)}%
                                            </Typography>
                                          </Grid>
                                        </>
                                      )}
                                      
                                      <Grid item xs={12}>
                                        <Typography variant="body2" color="text.secondary">
                                          <strong>Added:</strong> {new Date(record.created_at).toLocaleString()}
                                        </Typography>
                                      </Grid>
                                    </Grid>
                                  </Box>
                                </Collapse>
                              </TableCell>
                            </TableRow>
                          </React.Fragment>
                        );
                      })}
                    </TableBody>
                  </Table>
                </TableContainer>
              </CardContent>
            </Card>
          </>
        )}

        {selectedAnalysisType && !loading && !historyData?.history.length && (
          <Card>
            <CardContent>
              <Typography variant="body1" color="text.secondary" textAlign="center">
                No historical data found for this analysis type. Upload some documents to start tracking your health data.
              </Typography>
            </CardContent>
          </Card>
        )}
      </Container>
    </Box>
  );
};
