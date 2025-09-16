import React, { useState } from 'react';
import {
  Box,
  Typography,
  Paper,
  Grid,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { healthService } from '../services/healthService';
import { Button } from './ui/Button';
import { Alert } from './ui/Alert';
import { PageLayout } from './ui/PageLayout';
import { colors } from '../config/colors';
import { PATHS } from '../config/paths';
import { ManualAnalysisRequest } from '../types/health';
import { AnalysisForm, AnalysisFormValues } from './forms/AnalysisForm';

const ManualAnalysisEntry: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitMessage, setSubmitMessage] = useState<{
    type: 'success' | 'error';
    message: string;
  } | null>(null);

  const handleSubmitValues = async (values: AnalysisFormValues) => {
    setIsSubmitting(true);
    setSubmitMessage(null);
    try {
      const requestData: ManualAnalysisRequest = {
        analysis_name: values.analysis_name.trim(),
        value: parseFloat(String(values.value)),
        unit: values.unit.trim(),
        reference_range: values.reference_range?.trim() || undefined,
        test_date: values.test_date || undefined,
        analysis_type_id: values.analysis_type_id,
        notes: values.notes?.trim() || undefined,
      };
      const response = await healthService.addManualAnalysis(requestData);
      setSubmitMessage({ type: 'success', message: response.message });
      // Reset form after successful submission
      setTimeout(() => {
        setSubmitMessage(null);
        // Navigate back to dashboard after success
        navigate(PATHS.DASHBOARD);
      }, 2000);
    } catch (error: any) {
      console.error('Error submitting manual analysis:', error);
      if (error.response?.data) {
        const errorData = error.response.data;
        if (typeof errorData === 'string') {
          setSubmitMessage({ type: 'error', message: errorData });
        } else {
          setSubmitMessage({ type: 'error', message: 'An error occurred while submitting the analysis' });
        }
      } else {
        setSubmitMessage({ type: 'error', message: 'An error occurred while submitting the analysis' });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageLayout
      title="Add Analysis Data Manually"
      description="Enter your health analysis data manually with smart suggestions for analysis types and reference ranges."
      backTo={true}
    >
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

        <Grid container spacing={3}>
          <Grid item xs={12}>
            <AnalysisForm
              initialValues={{
                analysis_name: '',
                value: '',
                unit: '',
                reference_range: '',
                test_date: new Date().toISOString().split('T')[0],
                notes: '',
                analysis_type_id: undefined,
              }}
              onSubmit={handleSubmitValues}
              onCancel={() => navigate(PATHS.DASHBOARD)}
              submitLabel={isSubmitting ? 'Adding Analysis...' : 'Add Analysis'}
              cancelLabel="Cancel"
              disabled={isSubmitting}
            />
          </Grid>
        </Grid>
      </Paper>
    </PageLayout>
  );
};

export default ManualAnalysisEntry;
