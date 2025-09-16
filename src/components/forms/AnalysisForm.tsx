import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { Box, Chip, CircularProgress, Grid, Paper, Typography } from '@mui/material';
import { Input } from '../ui/Input';
import { Button } from '../ui/Button';
import { colors } from '../../config/colors';
import { AnalysisTypeSuggestion, AnalysisTypeSuggestionsResponse } from '../../types/health';
import { healthService } from '../../services/healthService';

export interface AnalysisFormValues {
  analysis_name: string;
  value: number | string;
  unit: string;
  reference_range?: string;
  test_date?: string;
  analysis_type_id?: number;
  notes?: string;
}

interface AnalysisFormProps {
  initialValues: AnalysisFormValues;
  submitLabel?: string;
  cancelLabel?: string;
  disabled?: boolean;
  onSubmit: (values: AnalysisFormValues) => Promise<void> | void;
  onCancel?: () => void;
}

export const AnalysisForm: React.FC<AnalysisFormProps> = ({
  initialValues,
  submitLabel = 'Save',
  cancelLabel = 'Cancel',
  disabled = false,
  onSubmit,
  onCancel
}) => {
  const [values, setValues] = useState<AnalysisFormValues>(initialValues);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isLoadingSuggestions, setIsLoadingSuggestions] = useState(false);
  const [suggestions, setSuggestions] = useState<AnalysisTypeSuggestion[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [searchTimeout, setSearchTimeout] = useState<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setValues(initialValues);
  }, [initialValues]);

  const validate = useCallback(() => {
    const newErrors: Record<string, string> = {};
    if (!values.analysis_name?.trim()) newErrors.analysis_name = 'Analysis name is required';
    if (values.value === '' || values.value === null || typeof values.value === 'undefined') {
      newErrors.value = 'Value is required';
    } else {
      const num = parseFloat(String(values.value));
      if (Number.isNaN(num)) newErrors.value = 'Value must be a valid number';
      else if (num < 0) newErrors.value = 'Value cannot be negative';
    }
    if (!values.unit?.trim()) newErrors.unit = 'Unit is required';
    if (values.test_date) {
      const date = new Date(values.test_date);
      const now = new Date();
      if (date > now) newErrors.test_date = 'Test date cannot be in the future';
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [values]);

  const handleChange = (field: keyof AnalysisFormValues) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setValues(prev => ({ ...prev, [field]: e.target.value }));
    setErrors(prev => ({ ...prev, [field]: '' }));
  };

  const handleAnalysisNameChange = (value: string) => {
    setValues(prev => ({ ...prev, analysis_name: value }));
    setErrors(prev => ({ ...prev, analysis_name: '' }));
    if (searchTimeout) clearTimeout(searchTimeout);
    const timeout = setTimeout(async () => {
      if (value.length < 2) {
        setSuggestions([]);
        setShowSuggestions(false);
        return;
      }
      setIsLoadingSuggestions(true);
      try {
        const response: AnalysisTypeSuggestionsResponse = await healthService.getAnalysisTypeSuggestions(value);
        setSuggestions(response.suggestions);
        setShowSuggestions(true);
      } catch (e) {
        setSuggestions([]);
      } finally {
        setIsLoadingSuggestions(false);
      }
    }, 300);
    setSearchTimeout(timeout);
  };

  const handleSuggestionSelect = (s: AnalysisTypeSuggestion) => {
    setValues(prev => ({
      ...prev,
      analysis_name: s.name,
      unit: s.standard_unit,
      reference_range: s.reference_range_min && s.reference_range_max ? `${s.reference_range_min}-${s.reference_range_max} ${s.standard_unit}` : prev.reference_range,
      analysis_type_id: s.id,
    }));
    setSuggestions([]);
    setShowSuggestions(false);
    setErrors(prev => ({ ...prev, analysis_name: '', unit: '', reference_range: '' }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    await onSubmit(values);
  };

  useEffect(() => {
    return () => {
      if (searchTimeout) clearTimeout(searchTimeout);
    };
  }, [searchTimeout]);

  return (
    <form onSubmit={handleSubmit}>
      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Box sx={{ position: 'relative' }}>
            <Input
              label="Analysis Name *"
              value={values.analysis_name}
              onChange={(e) => handleAnalysisNameChange(e.target.value)}
              error={!!errors.analysis_name}
              helperText={errors.analysis_name}
              placeholder="e.g., Vitamin D, Cholesterol, Blood Pressure"
              fullWidth
              disabled={disabled}
            />
            {showSuggestions && (
              <Paper
                elevation={3}
                sx={{ position: 'absolute', top: '100%', left: 0, right: 0, zIndex: 1000, maxHeight: 300, overflow: 'auto', mt: 1 }}
              >
                {isLoadingSuggestions ? (
                  <Box sx={{ p: 2, textAlign: 'center', display: 'flex', alignItems: 'center', gap: 1, justifyContent: 'center' }}>
                    <CircularProgress size={18} />
                    <Typography variant="body2">Loading suggestions...</Typography>
                  </Box>
                ) : suggestions.length > 0 ? (
                  suggestions.map((s) => (
                    <Box
                      key={s.id}
                      onClick={() => handleSuggestionSelect(s)}
                      sx={{ p: 2, cursor: 'pointer', borderBottom: '1px solid', borderColor: colors.gray[200], '&:hover': { backgroundColor: colors.gray[50] }, '&:last-child': { borderBottom: 'none' } }}
                    >
                      <Typography variant="subtitle2" sx={{ fontWeight: 600 }}>{s.name}</Typography>
                      {s.common_names.length > 0 && (
                        <Typography variant="body2" sx={{ color: colors.gray[600], mt: 0.5 }}>
                          Also known as: {s.common_names.join(', ')}
                        </Typography>
                      )}
                      <Box sx={{ display: 'flex', gap: 1, mt: 1 }}>
                        <Chip label={s.standard_unit} size="small" variant="outlined" />
                        {s.reference_range_min && s.reference_range_max && (
                          <Chip label={`${s.reference_range_min}-${s.reference_range_max}`} size="small" variant="outlined" color="primary" />
                        )}
                      </Box>
                    </Box>
                  ))
                ) : values.analysis_name.length >= 2 ? (
                  <Box sx={{ p: 2, textAlign: 'center', color: colors.gray[600] }}>No matching analysis types found</Box>
                ) : null}
              </Paper>
            )}
          </Box>
        </Grid>

        <Grid item xs={12} sm={6}>
          <Input
            label="Value *"
            type="number"
            value={values.value as any}
            onChange={handleChange('value')}
            error={!!errors.value}
            helperText={errors.value}
            placeholder="e.g., 45.2"
            fullWidth
            disabled={disabled}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <Input
            label="Unit of Measurement *"
            value={values.unit}
            onChange={handleChange('unit')}
            error={!!errors.unit}
            helperText={errors.unit}
            placeholder="e.g., ng/mL, mg/dL, mmol/L"
            fullWidth
            disabled={disabled}
          />
        </Grid>

        <Grid item xs={12} sm={6}>
          <Input
            label="Normal Range (Optional)"
            value={values.reference_range || ''}
            onChange={handleChange('reference_range')}
            error={!!errors.reference_range}
            helperText={errors.reference_range || 'e.g., 30-100 ng/mL'}
            fullWidth
            disabled={disabled}
          />
        </Grid>
        <Grid item xs={12} sm={6}>
          <Input
            label="Test Date"
            type="date"
            value={values.test_date || ''}
            onChange={handleChange('test_date')}
            error={!!errors.test_date}
            helperText={errors.test_date}
            fullWidth
            InputLabelProps={{ shrink: true }}
            disabled={disabled}
          />
        </Grid>

        <Grid item xs={12}>
          <Input
            label="Notes (Optional)"
            value={values.notes || ''}
            onChange={handleChange('notes')}
            multiline
            rows={3}
            placeholder="Additional notes about this analysis..."
            fullWidth
            disabled={disabled}
          />
        </Grid>

        <Grid item xs={12}>
          <Box sx={{ display: 'flex', gap: 2, justifyContent: 'flex-end' }}>
            {onCancel && (
              <Button
                type="button"
                variant="outlined"
                onClick={onCancel}
                disabled={disabled}
              >
                {cancelLabel}
              </Button>
            )}
            <Button type="submit" variant="contained" disabled={disabled}>{submitLabel}</Button>
          </Box>
        </Grid>
      </Grid>
    </form>
  );
};


