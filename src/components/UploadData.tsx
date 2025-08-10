import React, { useState } from 'react';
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
} from '@mui/material';
import { CloudUpload } from '@mui/icons-material';
import { Header } from './ui/Header';
import { colors } from '../config/colors';

export const UploadData: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = event.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
      setMessage(null);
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
      // TODO: Implement actual file upload logic here
      // const formData = new FormData();
      // formData.append('file', file);
      // await api.post('/upload', formData);

      // Simulate upload delay
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      setMessage({ type: 'success', text: 'File uploaded successfully!' });
      setFile(null);
    } catch (error) {
      setMessage({ type: 'error', text: 'Failed to upload file. Please try again.' });
    } finally {
      setIsUploading(false);
    }
  };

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
          Upload Health Data
        </Typography>

        <Typography
          variant="body1"
          sx={{
            mb: 4,
            color: colors.muted,
          }}
        >
          Upload your health monitoring data to track your progress and view insights
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} md={8}>
            <Card>
              <CardContent sx={{ p: 3 }}>
                <Typography variant="h6" sx={{ mb: 3, color: colors.primary }}>
                  Upload File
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
                    accept=".csv,.xlsx,.json"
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
                      Choose File
                    </Button>
                  </label>
                  {file && (
                    <Typography variant="body2" sx={{ mt: 1, color: colors.muted }}>
                      Selected: {file.name}
                    </Typography>
                  )}
                </Box>

                <Button
                  variant="contained"
                  onClick={handleUpload}
                  disabled={!file || isUploading}
                  startIcon={isUploading ? <CircularProgress size={20} /> : null}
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
                  {isUploading ? 'Uploading...' : 'Upload Data'}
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
                <Box component="ul" sx={{ pl: 2 }}>
                  <Typography component="li" variant="body2" color="text.secondary">
                    CSV files (.csv)
                  </Typography>
                  <Typography component="li" variant="body2" color="text.secondary">
                    Excel files (.xlsx)
                  </Typography>
                  <Typography component="li" variant="body2" color="text.secondary">
                    JSON files (.json)
                  </Typography>
                </Box>

                <Typography variant="h6" sx={{ mb: 2, mt: 3, color: colors.primary }}>
                  Data Requirements
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                  Your health data should include:
                </Typography>
                <Box component="ul" sx={{ pl: 2 }}>
                  <Typography component="li" variant="body2" color="text.secondary">
                    Date/time stamps
                  </Typography>
                  <Typography component="li" variant="body2" color="text.secondary">
                    Health metrics (heart rate, steps, etc.)
                  </Typography>
                  <Typography component="li" variant="body2" color="text.secondary">
                    Consistent data format
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        </Grid>
      </Container>
    </Box>
  );
};
