import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Container,
  Card,
  CardContent,
  Button,
  Grid,
  Alert,
  CircularProgress,
  Stepper,
  Step,
  StepLabel,
  TextField,
  Chip,
  Divider,
  IconButton,
  Collapse,
} from '@mui/material';
import { 
  CloudUpload, 
  Analytics, 
  CheckCircle,
  Warning,
  Psychology,
  ExpandMore,
  ExpandLess,
  Save,
} from '@mui/icons-material';
import { Header } from './ui/Header';
import { DocumentViewerWithFallback } from './DocumentViewerWithFallback';
import { colors } from '../config/colors';
import { healthService } from '../services/healthService';
import { 
  AnalysisType, 
  UploadResponse, 
  SaveAnalysisRequest 
} from '../types/health';

export const UploadData: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [uploadResponse, setUploadResponse] = useState<UploadResponse | null>(null);
  const [, setAnalysisTypes] = useState<AnalysisType[]>([]);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [currentStep, setCurrentStep] = useState(0);
  const [expandedItems, setExpandedItems] = useState<Set<number>>(new Set());

  const steps = ['Upload Document', 'Verify & Edit Results', 'Save to Database'];

  useEffect(() => {
    // Load analysis types when component mounts
    const loadAnalysisTypes = async () => {
      try {
        const response = await healthService.getAnalysisTypes();
        setAnalysisTypes(response.analysis_types);
      } catch (error) {
        console.error('Failed to load analysis types:', error);
      }
    };
    
    loadAnalysisTypes();
  }, []);

  const validateFile = (selectedFile: File): string | null => {
    // Validate file type
    const allowedTypes = [
      'application/pdf',
      'image/jpeg',
      'image/jpg', 
      'image/png',
      'image/tiff',
      'image/bmp'
    ];
    
    const fileExtension = selectedFile.name.toLowerCase().split('.').pop();
    const allowedExtensions = ['pdf', 'jpg', 'jpeg', 'png', 'tiff', 'bmp'];
    
    if (!allowedTypes.includes(selectedFile.type) && !allowedExtensions.includes(fileExtension || '')) {
      return 'Only PDF and image files (JPEG, PNG, TIFF, BMP) are allowed';
    }
    
    // Validate file size (10MB)
    if (selectedFile.size > 10 * 1024 * 1024) {
      return 'File size cannot exceed 10MB';
    }
    
    return null;
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      const validationError = validateFile(selectedFile);
      if (validationError) {
        setMessage({ type: 'error', text: validationError });
        return;
      }
      
      setFile(selectedFile);
      setMessage(null);
      setUploadResponse(null);
      setCurrentStep(0);
    }
  };

  const handleUpload = async () => {
    if (!file) {
      setMessage({ type: 'error', text: 'Please select a file to upload' });
      return;
    }

    setIsUploading(true);
    setMessage(null);

    try {
      const response = await healthService.uploadDocument(file);
      setUploadResponse(response);
      setCurrentStep(1);
      setMessage({ 
        type: 'success', 
        text: `Document uploaded and parsed successfully! Found ${response.total_results} analysis result(s). Please verify the data before saving.` 
      });
    } catch (error: any) {
      console.error('Upload error:', error);
      const errorMessage = error.response?.data?.detail || 
                          error.response?.data?.file?.[0] || 
                          'Failed to upload and process file. Please try again.';
      setMessage({ type: 'error', text: errorMessage });
    } finally {
      setIsUploading(false);
    }
  };

  const handleAnalysisNameChange = (index: number, newName: string) => {
    if (!uploadResponse) return;
    
    const updatedResults = [...uploadResponse.parsed_results];
    updatedResults[index] = {
      ...updatedResults[index],
      analysis_name: newName
    };
    
    setUploadResponse({
      ...uploadResponse,
      parsed_results: updatedResults
    });
  };

  const handleSaveResults = async () => {
    if (!uploadResponse) return;

    setIsSaving(true);
    setMessage(null);

    try {
      const saveData: SaveAnalysisRequest = {
        document_id: uploadResponse.document_id,
        analysis_results: uploadResponse.parsed_results.map(result => ({
          analysis_name: result.analysis_name,
          value: result.value,
          unit: result.unit,
          reference_range: result.reference_range,
          ai_confidence_score: result.ai_verification.confidence,
          ai_suggested_name: result.ai_verification.suggested_name,
          ai_suggested_unit: result.ai_verification.suggested_unit,
          ai_notes: result.ai_verification.notes,
          raw_text: result.raw_text
        }))
      };

      await healthService.saveAnalysis(saveData);
      
      setCurrentStep(2);
      setMessage({ 
        type: 'success', 
        text: `Analysis results saved successfully! ${uploadResponse.total_results} result(s) have been added to your health database.` 
      });
      
      // Reset form after a delay
      setTimeout(() => {
        setFile(null);
        setUploadResponse(null);
        setCurrentStep(0);
        setMessage(null);
        setExpandedItems(new Set());
      }, 3000);
    } catch (error: any) {
      console.error('Save error:', error);
      const errorMessage = error.response?.data?.error || 
                          error.response?.data?.detail || 
                          'Failed to save results. Please try again.';
      setMessage({ type: 'error', text: errorMessage });
    } finally {
      setIsSaving(false);
    }
  };

  const resetUpload = () => {
    setFile(null);
    setUploadResponse(null);
    setCurrentStep(0);
    setMessage(null);
    setExpandedItems(new Set());
  };

  const toggleExpanded = (index: number) => {
    const newExpanded = new Set(expandedItems);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedItems(newExpanded);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return colors.success;
    if (confidence >= 0.6) return colors.warning;
    return colors.error;
  };

  const renderUploadStep = () => (
    <Grid container spacing={3}>
      <Grid item xs={12} md={8}>
        <Card>
          <CardContent sx={{ p: 3 }}>
            <Typography variant="h6" sx={{ mb: 3, color: colors.primary }}>
              Upload Health Document
            </Typography>

            {message && (
              <Alert 
                severity={message.type} 
                sx={{ mb: 3 }}
                onClose={() => setMessage(null)}
              >
                {message.text}
              </Alert>
            )}

            <Box sx={{ mb: 3 }}>
              <input
                accept=".pdf,.jpg,.jpeg,.png,.tiff,.bmp"
                style={{ display: 'none' }}
                id="file-upload"
                type="file"
                onChange={handleFileChange}
                disabled={isUploading}
              />
              <label htmlFor="file-upload">
                <Button
                  variant="outlined"
                  component="span"
                  startIcon={<CloudUpload />}
                  disabled={isUploading}
                  sx={{
                    borderColor: colors.primary,
                    color: colors.primary,
                    '&:hover': {
                      borderColor: colors.primary,
                      backgroundColor: colors.primary + '10',
                    },
                  }}
                >
                  Choose Document
                </Button>
              </label>
              {file && (
                <Box sx={{ mt: 2, p: 2, backgroundColor: colors.gray[50], borderRadius: 2 }}>
                  <Typography variant="body2" sx={{ fontWeight: 500 }}>
                    Selected: {file.name}
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Size: {(file.size / 1024 / 1024).toFixed(2)} MB
                  </Typography>
                </Box>
              )}
            </Box>

            <Button
              variant="contained"
              onClick={handleUpload}
              disabled={!file || isUploading}
              startIcon={isUploading ? <CircularProgress size={20} /> : <Analytics />}
              sx={{
                backgroundColor: colors.primary,
                '&:hover': {
                  backgroundColor: colors.primary,
                },
                '&:disabled': {
                  backgroundColor: colors.gray[300],
                },
              }}
            >
              {isUploading ? 'Processing Document...' : 'Upload & Parse'}
            </Button>
          </CardContent>
        </Card>
      </Grid>

      <Grid item xs={12} md={4}>
        <Card>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2, color: colors.primary }}>
              Supported Formats
            </Typography>
            <Box component="ul" sx={{ pl: 2, mb: 3 }}>
              <Typography component="li" variant="body2" color="text.secondary">
                PDF documents (.pdf)
              </Typography>
              <Typography component="li" variant="body2" color="text.secondary">
                JPEG images (.jpg, .jpeg)
              </Typography>
              <Typography component="li" variant="body2" color="text.secondary">
                PNG images (.png)
              </Typography>
              <Typography component="li" variant="body2" color="text.secondary">
                TIFF images (.tiff)
              </Typography>
              <Typography component="li" variant="body2" color="text.secondary">
                BMP images (.bmp)
              </Typography>
            </Box>

            <Typography variant="h6" sx={{ mb: 2, color: colors.primary }}>
              Two-Step Process
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Our new process ensures accuracy:
            </Typography>
            <Box component="ol" sx={{ pl: 2 }}>
              <Typography component="li" variant="body2" color="text.secondary">
                <strong>Step 1:</strong> Upload and parse document
              </Typography>
              <Typography component="li" variant="body2" color="text.secondary">
                <strong>Step 2:</strong> Review and edit results
              </Typography>
              <Typography component="li" variant="body2" color="text.secondary">
                <strong>Step 3:</strong> Save to your database
              </Typography>
            </Box>
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );

  const renderVerificationStep = () => {
    if (!uploadResponse) return null;

    return (
      <Grid container spacing={3}>
        {/* Left Panel - Verification Interface */}
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent sx={{ p: 3 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
                <Typography variant="h6" sx={{ color: colors.primary }}>
                  Verify Parsed Results
                </Typography>
                <Chip 
                  label={`${uploadResponse.total_results} result(s)`}
                  color="primary"
                  variant="outlined"
                />
              </Box>

              <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
                Please review and edit the parsed analysis results before saving to your database.
              </Typography>

              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {uploadResponse.parsed_results.map((result, index) => {
                  const isExpanded = expandedItems.has(index);
                  
                  return (
                    <Card key={index} variant="outlined" sx={{ border: `1px solid ${colors.gray[200]}` }}>
                      <CardContent sx={{ pb: 1 }}>
                        {/* Header */}
                        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
                          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                            {result.ai_verification.verified ? (
                              <CheckCircle sx={{ color: colors.success, fontSize: 20 }} />
                            ) : (
                              <Warning sx={{ color: colors.warning, fontSize: 20 }} />
                            )}
                            <TextField
                              size="small"
                              value={result.analysis_name}
                              onChange={(e) => handleAnalysisNameChange(index, e.target.value)}
                              sx={{ 
                                minWidth: 200,
                                '& .MuiOutlinedInput-root': {
                                  fontSize: '0.875rem',
                                  fontWeight: 600,
                                }
                              }}
                            />
                          </Box>
                          <IconButton size="small" onClick={() => toggleExpanded(index)}>
                            {isExpanded ? <ExpandLess /> : <ExpandMore />}
                          </IconButton>
                        </Box>

                        {/* Main Value Display */}
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, mb: 1 }}>
                          <Typography variant="h6" sx={{ fontWeight: 600 }}>
                            {result.value} {result.unit}
                          </Typography>
                          
                          <Chip
                            icon={<Psychology sx={{ fontSize: 16 }} />}
                            label={`${(result.ai_verification.confidence * 100).toFixed(0)}%`}
                            size="small"
                            sx={{
                              backgroundColor: `${getConfidenceColor(result.ai_verification.confidence)}20`,
                              color: getConfidenceColor(result.ai_verification.confidence),
                              fontWeight: 500,
                            }}
                          />
                        </Box>

                        {/* Reference Range */}
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          Reference: {result.reference_range}
                        </Typography>

                        {/* Expanded Details */}
                        <Collapse in={isExpanded}>
                          <Divider sx={{ my: 2 }} />
                          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                            {result.ai_verification.notes && (
                              <Alert severity="info" sx={{ py: 0 }}>
                                <Typography variant="body2">
                                  <strong>AI Notes:</strong> {result.ai_verification.notes}
                                </Typography>
                              </Alert>
                            )}
                            
                            <Typography variant="body2" color="text.secondary">
                              <strong>Raw Text:</strong> {result.raw_text}
                            </Typography>
                            
                            {result.ai_verification.suggested_name !== result.analysis_name && (
                              <Alert severity="info" sx={{ py: 0 }}>
                                <Typography variant="body2">
                                  <strong>AI Suggestion:</strong> {result.ai_verification.suggested_name}
                                  {result.ai_verification.suggested_unit !== result.unit && 
                                    ` (${result.ai_verification.suggested_unit})`
                                  }
                                </Typography>
                              </Alert>
                            )}
                          </Box>
                        </Collapse>
                      </CardContent>
                    </Card>
                  );
                })}
              </Box>

              {/* Action Buttons */}
              <Box sx={{ mt: 3, display: 'flex', gap: 2, justifyContent: 'center' }}>
                <Button
                  variant="outlined"
                  onClick={resetUpload}
                  startIcon={<CloudUpload />}
                >
                  Upload Another Document
                </Button>
                <Button
                  variant="contained"
                  onClick={handleSaveResults}
                  disabled={isSaving}
                  startIcon={isSaving ? <CircularProgress size={20} /> : <Save />}
                  sx={{
                    backgroundColor: colors.success,
                    '&:hover': {
                      backgroundColor: colors.success,
                    },
                  }}
                >
                  {isSaving ? 'Saving...' : 'Save to Database'}
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Right Panel - Document Viewer */}
        <Grid item xs={12} md={6}>
          {uploadResponse.document && (
            <DocumentViewerWithFallback
              fileUrl={healthService.getDocumentUrl(uploadResponse.document.id)}
              fileName={uploadResponse.document.original_filename}
              fileType={uploadResponse.document.document_type}
              processingStatus={uploadResponse.document.processing_status}
            />
          )}
        </Grid>
      </Grid>
    );
  };

  const renderSuccessStep = () => (
    <Card>
      <CardContent sx={{ p: 4, textAlign: 'center' }}>
        <CheckCircle sx={{ fontSize: 64, color: colors.success, mb: 2 }} />
        <Typography variant="h5" sx={{ mb: 2, color: colors.success }}>
          Analysis Results Saved Successfully!
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ mb: 3 }}>
          Your health analysis data has been added to your database. You can now view it in your results and track trends over time.
        </Typography>
        <Button
          variant="contained"
          onClick={resetUpload}
          startIcon={<CloudUpload />}
          sx={{
            backgroundColor: colors.primary,
            '&:hover': {
              backgroundColor: colors.primary,
            },
          }}
        >
          Upload Another Document
        </Button>
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: colors.background }}>
      <Header />
      
      <Container maxWidth="xl" sx={{ py: 4, mt: 8 }}>
        <Typography
          variant="h4"
          component="h1"
          sx={{
            mb: 1,
            color: colors.typography,
            fontWeight: 700,
          }}
        >
          Health Analysis Upload
        </Typography>

        <Typography
          variant="body1"
          sx={{
            mb: 4,
            color: colors.muted,
          }}
        >
          Upload your health documents and verify the AI-extracted data before saving to your database
        </Typography>

        {/* Progress Stepper */}
        <Box sx={{ mb: 4 }}>
          <Stepper activeStep={currentStep} sx={{ mb: 3 }}>
            {steps.map((label, index) => (
              <Step key={label}>
                <StepLabel
                  StepIconProps={{
                    sx: {
                      '&.Mui-active': { color: colors.primary },
                      '&.Mui-completed': { color: colors.success },
                    }
                  }}
                >
                  {label}
                </StepLabel>
              </Step>
            ))}
          </Stepper>
        </Box>

        {/* Content based on current step */}
        {currentStep === 0 && renderUploadStep()}
        {currentStep === 1 && renderVerificationStep()}
        {currentStep === 2 && renderSuccessStep()}

        {/* Global message display */}
        {message && currentStep !== 2 && (
          <Box sx={{ mt: 3 }}>
            <Alert 
              severity={message.type} 
              onClose={() => setMessage(null)}
            >
              {message.text}
            </Alert>
          </Box>
        )}
      </Container>
    </Box>
  );
};
