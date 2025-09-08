import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Grid,
  Chip,
  Alert,
  Divider,
  IconButton,
  Collapse,
  CircularProgress,
} from '@mui/material';
import { 
  CheckCircle, 
  Warning, 
  Schedule, 
  ExpandMore,
  ExpandLess,
  Psychology,
  Error,
} from '@mui/icons-material';
import { Button } from './ui/Button';
import { Input } from './ui/Input';
import { colors } from '../config/colors';
import { AnalysisResult, ParsedAnalysisData, AnalysisType } from '../types/health';

interface AnalysisResultsProps {
  results: AnalysisResult[];
  analysisTypes: AnalysisType[];
  onEdit?: (id: number, data: ParsedAnalysisData) => void;
  onSave?: (data: ParsedAnalysisData[]) => void;
  isEditable?: boolean;
}

export const AnalysisResults: React.FC<AnalysisResultsProps> = ({
  results,
  analysisTypes,
  onEdit,
  onSave,
  isEditable = false,
}) => {
  const [editableResults, setEditableResults] = useState<ParsedAnalysisData[]>([]);
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());
  const [isModified, setIsModified] = useState(false);

  useEffect(() => {
    // Convert AnalysisResult[] to ParsedAnalysisData[] for editing with proper error handling
    const convertedResults = results.map((result, index) => {
      try {
        return {
          analysis_name: result.analysis_name || `Analysis ${index + 1}`,
          value: typeof result.value === 'number' ? result.value : '',
          unit: result.unit || '',
          test_date: result.test_date || new Date().toISOString().split('T')[0],
          ai_confidence_score: result.ai_confidence_score,
          ai_suggested_name: result.ai_suggested_name,
          ai_suggested_unit: result.ai_suggested_unit,
          verification_status: result.verification_status || 'pending',
          analysis_type_id: result.analysis_type_details?.id,
        } as ParsedAnalysisData;
      } catch (error) {
        console.error('Error converting result:', error, result);
        // Return a safe fallback
        return {
          analysis_name: `Analysis ${index + 1}`,
          value: '',
          unit: '',
          test_date: new Date().toISOString().split('T')[0],
          ai_confidence_score: undefined,
          ai_suggested_name: undefined,
          ai_suggested_unit: undefined,
          verification_status: 'pending' as const,
          analysis_type_id: undefined,
        } as ParsedAnalysisData;
      }
    });
    setEditableResults(convertedResults);
  }, [results]);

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

  const isWithinReferenceRange = (value: number, analysisTypeId?: number) => {
    if (typeof value !== 'number' || !analysisTypeId) return null;
    
    const analysisType = analysisTypes.find(type => type.id === analysisTypeId);
    if (!analysisType || typeof analysisType.reference_range_min !== 'number' || typeof analysisType.reference_range_max !== 'number') return null;
    
    return value >= analysisType.reference_range_min && value <= analysisType.reference_range_max;
  };

  const handleFieldChange = (index: number, field: keyof ParsedAnalysisData, value: any) => {
    try {
      const updated = [...editableResults];
      updated[index] = { ...updated[index], [field]: value };
      setEditableResults(updated);
      setIsModified(true);
    } catch (error) {
      console.error('Error updating field:', error);
    }
  };

  const toggleExpanded = (index: number) => {
    try {
      const newExpanded = new Set(expandedItems);
      if (newExpanded.has(index)) {
        newExpanded.delete(index);
      } else {
        newExpanded.add(index);
      }
      setExpandedItems(newExpanded);
    } catch (error) {
      console.error('Error toggling expanded:', error);
    }
  };

  const handleSave = () => {
    if (onSave) {
      onSave(editableResults);
      setIsModified(false);
    }
  };

  // Check if any results are still parsing
  const hasParsingResults = results.some(result => result.verification_status === 'pending');

  if (results.length === 0) {
    return (
      <Card>
        <CardContent>
          <Typography variant="body1" color="text.secondary" textAlign="center">
            No analysis results found. Upload a document to get started.
          </Typography>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ flex: 1, overflow: 'auto' }}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
          <Typography variant="h6" sx={{ color: colors.primary, fontWeight: 600 }}>
            Analysis Results ({results.length})
          </Typography>
          {isEditable && isModified && (
            <Button onClick={handleSave} size="small">
              Save Changes
            </Button>
          )}
        </Box>

        {/* Show parsing status alert */}
        {hasParsingResults && (
          <Alert 
            severity="info" 
            sx={{ mb: 2 }}
            icon={<CircularProgress size={20} />}
          >
            <Typography variant="body2">
              Some documents are still being processed. Results will update automatically when parsing is complete.
            </Typography>
          </Alert>
        )}

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {editableResults.map((result, index) => {
            try {
              const isExpanded = expandedItems.has(index);
              const numericValue = typeof result.value === 'number' ? result.value : 0;
              const withinRange = isWithinReferenceRange(numericValue, result.analysis_type_id);
              const analysisType = analysisTypes.find(type => type.id === result.analysis_type_id);
              const isParsing = result.verification_status === 'pending';

              return (
                <Card 
                  key={index} 
                  variant="outlined" 
                  sx={{ 
                    border: `1px solid ${colors.gray[200]}`,
                    '&:hover': {
                      borderColor: colors.primary,
                    },
                    ...(isParsing && {
                      opacity: 0.7,
                      backgroundColor: colors.gray[50],
                    })
                  }}
                >
                  <CardContent sx={{ pb: 1 }}>
                    {/* Header */}
                    <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                        {getStatusIcon(result.verification_status)}
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                          {result.analysis_name || `Analysis ${index + 1}`}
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
                        {isParsing && (
                          <Chip
                            icon={<CircularProgress size={12} />}
                            label="Parsing..."
                            size="small"
                            sx={{
                              backgroundColor: `${colors.gray[500]}20`,
                              color: colors.gray[500],
                              fontWeight: 500,
                            }}
                          />
                        )}
                      </Box>
                      <IconButton size="small" onClick={() => toggleExpanded(index)}>
                        {isExpanded ? <ExpandLess /> : <ExpandMore />}
                      </IconButton>
                    </Box>

                    {/* Main Value Display */}
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                      {isEditable ? (
                        <Box sx={{ display: 'flex', gap: 1, alignItems: 'center', flex: 1 }}>
                          <Input
                            size="small"
                            type="number"
                            value={result.value}
                            onChange={(e) => handleFieldChange(index, 'value', parseFloat(e.target.value) || '')}
                            sx={{ width: 120 }}
                            disabled={isParsing}
                          />
                          <Input
                            size="small"
                            value={result.unit}
                            onChange={(e) => handleFieldChange(index, 'unit', e.target.value)}
                            sx={{ width: 80 }}
                            disabled={isParsing}
                          />
                        </Box>
                      ) : (
                        <Typography variant="h6" sx={{ fontWeight: 600 }}>
                          {result.value !== '' ? `${result.value} ${result.unit}` : 'Processing...'}
                        </Typography>
                      )}
                      
                      {withinRange !== null && !isParsing && (
                        <Chip
                          label={withinRange ? 'Normal' : 'Out of Range'}
                          size="small"
                          color={withinRange ? 'success' : 'error'}
                          variant="outlined"
                        />
                      )}
                    </Box>

                    {/* Reference Range */}
                    {analysisType && !isParsing && (
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                        Reference: {analysisType.reference_range_min} - {analysisType.reference_range_max} {analysisType.standard_unit}
                      </Typography>
                    )}

                    {/* Status Chip */}
                    <Chip
                      label={result.verification_status.replace('_', ' ').toUpperCase()}
                      size="small"
                      sx={{
                        backgroundColor: `${getStatusColor(result.verification_status)}20`,
                        color: getStatusColor(result.verification_status),
                        fontWeight: 500,
                      }}
                    />

                    {/* Expanded Details */}
                    <Collapse in={isExpanded}>
                      <Divider sx={{ my: 2 }} />
                      <Grid container spacing={2}>
                        <Grid item xs={12} sm={6}>
                          <Typography variant="body2" color="text.secondary" gutterBottom>
                            Test Date
                          </Typography>
                          {isEditable ? (
                            <Input
                              size="small"
                              type="date"
                              value={result.test_date}
                              onChange={(e) => handleFieldChange(index, 'test_date', e.target.value)}
                              fullWidth
                              disabled={isParsing}
                            />
                          ) : (
                            <Typography variant="body2">
                              {result.test_date ? new Date(result.test_date).toLocaleDateString() : 'Not specified'}
                            </Typography>
                          )}
                        </Grid>

                        {result.ai_suggested_name && result.ai_suggested_name !== result.analysis_name && (
                          <Grid item xs={12}>
                            <Alert severity="info" sx={{ mt: 1 }}>
                              <Typography variant="body2">
                                <strong>AI Suggestion:</strong> {result.ai_suggested_name}
                                {result.ai_suggested_unit && result.ai_suggested_unit !== result.unit && 
                                  ` (${result.ai_suggested_unit})`
                                }
                              </Typography>
                            </Alert>
                          </Grid>
                        )}

                        {analysisType?.description && (
                          <Grid item xs={12}>
                            <Typography variant="body2" color="text.secondary">
                              <strong>About:</strong> {analysisType.description}
                            </Typography>
                          </Grid>
                        )}

                        {isParsing && (
                          <Grid item xs={12}>
                            <Alert severity="info" sx={{ mt: 1 }}>
                              <Typography variant="body2">
                                This analysis is still being processed. Please wait for the parsing to complete.
                              </Typography>
                            </Alert>
                          </Grid>
                        )}
                      </Grid>
                    </Collapse>
                  </CardContent>
                </Card>
              );
            } catch (error) {
              console.error('Error rendering result item:', error, result);
              return (
                <Card key={index} variant="outlined" sx={{ border: `1px solid ${colors.error}` }}>
                  <CardContent>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, mb: 1 }}>
                      <Error sx={{ color: colors.error, fontSize: 20 }} />
                      <Typography variant="subtitle1" sx={{ fontWeight: 600, color: colors.error }}>
                        Error Displaying Result
                      </Typography>
                    </Box>
                    <Typography variant="body2" color="text.secondary">
                      There was an error displaying this analysis result. Please try refreshing the page.
                    </Typography>
                  </CardContent>
                </Card>
              );
            }
          })}
        </Box>

        {isEditable && (
          <Box sx={{ mt: 3, p: 2, backgroundColor: colors.gray[50], borderRadius: 2 }}>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
              <strong>Note:</strong> Review the parsed values carefully before saving. You can edit any field that appears incorrect.
            </Typography>
            <Typography variant="body2" color="text.secondary">
              AI confidence scores indicate how certain the system is about the extracted data.
            </Typography>
            {hasParsingResults && (
              <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                <strong>Note:</strong> Some documents are still processing. You may need to wait for parsing to complete before saving.
              </Typography>
            )}
          </Box>
        )}
      </CardContent>
    </Card>
  );
};
