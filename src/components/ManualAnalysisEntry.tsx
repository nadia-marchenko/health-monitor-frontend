import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
  CircularProgress,
  Chip,
  Divider,
  Container,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { healthService } from '../services/healthService';
import { Input } from './ui/Input';
import { Button } from './ui/Button';
import { Alert } from './ui/Alert';
import { Header } from './ui/Header';
import { colors } from '../config/colors';
import {
  ManualAnalysisRequest,
  AnalysisTypeSuggestion,
  AnalysisTypeSuggestionsResponse,
} from '../types/health';

interface FormData {
  analysis_name: string;
  value: string;
  unit: string;
  reference_range: string;
  test_date: string;
  notes: string;
  analysis_type_id?: number;
}

interface FormErrors {
  [key: string]: string;
}

const ManualAnalysisEntry: React.FC = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState<FormData>({
    analysis_name: '',
    value: '',
    unit: '',
    reference_range: '',
    test_date: new Date().toISOString().split('T')[0],
    notes: '',
    analysis_type_id: undefined,
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<AnalysisTypeSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  // Debounced search for suggestions
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

  const fetchSuggestions = useCallback(async (query: string) => {
    if (query.length < 2) {
      setSuggestions([]);
      setShowSuggestions(false);
      return;
    }

    setIsLoadingSuggestions(true);
    try {
      const response: AnalysisTypeSuggestionsResponse = await healthService.getAnalysisTypeSuggestions(query);
      setSuggestions(response.suggestions);
      setShowSuggestions(true);
    } catch (error) {
      console.error('Error fetching suggestions:', error);
      setSuggestions([]);
    } finally {
      setIsLoadingSuggestions(false);
    }
  }, []);

  const handleAnalysisNameChange = (value: string) => {
    setFormData(prev => ({ ...prev, analysis_name: value }));
    setErrors(prev => ({ ...prev, analysis_name: '' }));

    // Clear previous timeout
    if (searchTimeout) {
      clearTimeout(searchTimeout);
    }

    // Set new timeout for debounced search
    const timeout = setTimeout(() => {
      fetchSuggestions(value);
    }, 300);

    setSearchTimeout(timeout);
  };

  const handleSuggestionSelect = (suggestion: AnalysisTypeSuggestion) => {
    setFormData(prev => ({
      ...prev,
      analysis_name: suggestion.name,
      unit: suggestion.standard_unit,
      reference_range: suggestion.reference_range_min && suggestion.reference_range_max
        ? `${suggestion.reference_range_min}-${suggestion.reference_range_max} ${suggestion.standard_unit}`
        : '',
      analysis_type_id: suggestion.id,
    }));
    setSuggestions([]);
    setShowSuggestions(false);
    setErrors(prev => ({ ...prev, analysis_name: '', unit: '', reference_range: '' }));
  };

  const validateForm = (): boolean => {
    const newErrors: FormErrors = {};

    if (!formData.analysis_name.trim()) {
      newErrors.analysis_name = 'Analysis name is required';
    }

    if (!formData.value.trim()) {
      newErrors.value = 'Value is required';
    } else {
      const numValue = parseFloat(formData.value);
      if (isNaN(numValue)) {
        newErrors.value = 'Value must be a valid number';
      } else if (numValue < 0) {
        newErrors.value = 'Value cannot be negative';
      }
    }

    if (!formData.unit.trim()) {
      newErrors.unit = 'Unit is required';
    }

    if (formData.test_date && new Date(formData.test_date) > new Date()) {
      newErrors.test_date = 'Test date cannot be in the future';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsSubmitting(true);
    setSubmitMessage(null);

    try {
      const requestData: ManualAnalysisRequest = {
        analysis_name: formData.analysis_name.trim(),
        value: parseFloat(formData.value),
        unit: formData.unit.trim(),
        reference_range: formData.reference_range.trim() || undefined,
        test_date: formData.test_date || undefined,
        analysis_type_id: formData.analysis_type_id,
        notes: formData.notes.trim() || undefined,
      };

      const response = await healthService.addManualAnalysis(requestData);

      setSubmitMessage({
        type: 'success',
        message: response.message,
      });

      // Reset form after successful submission
      setTimeout(() => {
        setFormData({
          analysis_name: '',
          value: '',
          unit: '',
          reference_range: '',
          test_date: new Date().toISOString().split('T')[0],
          notes: '',
          analysis_type_id: undefined,
        });
        setSubmitMessage(null);
      }, 2000);

    } catch (error: any) {
      console.error('Error submitting manual analysis:', error);

      if (error.response?.data) {
        const errorData = error.response.data;
        if (typeof errorData === 'object') {
          const fieldErrors: FormErrors = {};
          Object.keys(errorData).forEach(key => {
            if (Array.isArray(errorData[key])) {
              fieldErrors[key] = errorData[key][0];
            } else {
              fieldErrors[key] = errorData[key];
            }
          });
          setErrors(fieldErrors);
        } else {
          setSubmitMessage({
            type: 'error',
            message: errorData || 'An error occurred while submitting the analysis',
          });
        }
      } else {
        setSubmitMessage({
          type: 'error',
          message: 'An error occurred while submitting the analysis',
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInputChange = (field: keyof FormData) => (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setFormData(prev => ({ ...prev, [field]: e.target.value }));
    setErrors(prev => ({ ...prev, [field]: '' }));
  };

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeout) {
        clearTimeout(searchTimeout);
      }
    };
  }, [searchTimeout]);

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: colors.background }}>
      <Header />

      <Container maxWidth="lg" sx={{ py: 4, mt: 8 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <Typography
            variant="h4"
            component="h1"
            sx={{
              color: colors.typography,
              fontWeight: 700,
              fontFamily: 'Space Grotesk, system-ui, sans-serif',
            }}
          >
            Add Analysis Data Manually
          </Typography>
        </Box>

        <Typography
          variant="body1"
          sx={{
            mb: 4,
            color: colors.muted,
            fontFamily: 'Inter, system-ui, sans-serif',
          }}
        >
          Enter your health analysis data manually with smart suggestions for analysis types and reference ranges.
        </Typography>

        <Paper elevation={2} sx={{ p: 4, borderRadius: 1.25 }}>
          <Typography variant="h6" gutterBottom sx={{ color: colors.typography, mb: 3 }}>
            Enter your health analysis data
          </Typography>

          {submitMessage && (
            <Alert
              color={submitMessage.type}
              message={submitMessage.message}
              sx={{ mb: 3 }}
            />
          )}

          <form onSubmit={handleSubmit}>
            <Grid container spacing={3}>
              {/* Analysis Name with Auto-suggestions */}
              <Grid item xs={12}>
                <Box sx={{ position: 'relative' }}>
                  <Input
                    label="Analysis Name *"
                    value={formData.analysis_name}
                    onChange={(e) => handleAnalysisNameChange(e.target.value)}
                    error={!!errors.analysis_name}
                    helperText={errors.analysis_name}
                    placeholder="e.g., Vitamin D, Cholesterol, Blood Pressure"
                    fullWidth
                  />

                  {/* Suggestions Dropdown */}
                  {showSuggestions && (
                    <Paper
                      elevation={3}
                      sx={{
                        position: 'absolute',
                        top: '100%',
                        left: 0,
                        right: 0,
                        zIndex: 1000,
                        maxHeight: 300,
                        overflow: 'auto',
                        mt: 1,
                      }}
                    >
                      {isLoadingSuggestions ? (
                        <Box sx={{ p: 2, textAlign: 'center' }}>
                          <CircularProgress size={20} />
                          <Typography variant="body2" sx={{ ml: 1 }}>
                            Loading suggestions...
                          </Typography>
                        </Box>
                      ) : suggestions.length > 0 ? (
                        suggestions.map((suggestion) => (
                          <Box
                            key={suggestion.id}
                            onClick={() => handleSuggestionSelect(suggestion)}
                            sx={{
                              p: 2,
                              cursor: 'pointer',
                              borderBottom: '1px solid',
                              borderColor: colors.gray[200],
                              '&:hover': {
                                backgroundColor: colors.gray[50],
                              },
                              '&:last-child': {
                                borderBottom: 'none',
                              },
                            }}
                          >
                            <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>
                              {suggestion.name}
                            </Typography>
                            {suggestion.common_names.length > 0 && (
                              <Typography variant="body2" sx={{ color: colors.gray[600], mt: 0.5 }}>
                                Also known as: {suggestion.common_names.join(', ')}
                              </Typography>
                            )}
                            <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                              <Chip
                                label={suggestion.standard_unit}
                                size="small"
                                variant="outlined"
                              />
                              {suggestion.reference_range_min && suggestion.reference_range_max && (
                                <Chip
                                  label={`${suggestion.reference_range_min}-${suggestion.reference_range_max}`}
                                  size="small"
                                  variant="outlined"
                                  color="primary"
                                />
                              )}
                            </Box>
                          </Box>
                        ))
                      ) : formData.analysis_name.length >= 2 ? (
                        <Box sx={{ p: 2, textAlign: 'center', color: colors.gray[600] }}>
                          No matching analysis types found
                        </Box>
                      ) : null}
                    </Paper>
                  )}
                </Box>
              </Grid>

              {/* Value */}
              <Grid item xs={12} sm={6}>
                <Input
                  label="Value *"
                  type="number"
                  value={formData.value}
                  onChange={handleInputChange('value')}
                  error={!!errors.value}
                  helperText={errors.value}
                  placeholder="e.g., 45.2"
                  fullWidth
                />
              </Grid>

              {/* Unit */}
              <Grid item xs={12} sm={6}>
                <Input
                  label="Unit of Measurement *"
                  value={formData.unit}
                  onChange={handleInputChange('unit')}
                  error={!!errors.unit}
                  helperText={errors.unit}
                  placeholder="e.g., ng/mL, mg/dL, mmol/L"
                  fullWidth
                />
              </Grid>

              {/* Reference Range */}
              <Grid item xs={12} sm={6}>
                <Input
                  label="Normal Range (Optional)"
                  value={formData.reference_range}
                  onChange={handleInputChange('reference_range')}
                  error={!!errors.reference_range}
                  helperText={errors.reference_range || "e.g., 30-100 ng/mL"}
                  fullWidth
                />
              </Grid>

              {/* Test Date */}
              <Grid item xs={12} sm={6}>
                <Input
                  label="Test Date"
                  type="date"
                  value={formData.test_date}
                  onChange={handleInputChange('test_date')}
                  error={!!errors.test_date}
                  helperText={errors.test_date}
                  fullWidth
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>

              {/* Notes */}
              <Grid item xs={12}>
                <Input
                  label="Notes (Optional)"
                  value={formData.notes}
                  onChange={handleInputChange('notes')}
                  multiline
                  rows={3}
                  placeholder="Additional notes about this analysis..."
                  fullWidth
                />
              </Grid>

              <Grid item xs={12}>
                <Divider sx={{ my: 2 }} />
              </Grid>

              {/* Submit Button */}
              <Grid item xs={12}>
                <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
                  <Button
                    variant="outlined"
                    onClick={() => navigate('/dashboard')}
                    disabled={isSubmitting}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="contained"
                    loading={isSubmitting}
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Adding Analysis...' : 'Add Analysis'}
                  </Button>
                </Box>
              </Grid>
            </Grid>
          </form>
        </Paper>
      </Container>
    </Box>
  );
};

export default ManualAnalysisEntry;
