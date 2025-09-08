import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  CircularProgress,
  ToggleButton,
  ToggleButtonGroup,
} from '@mui/material';
import { OpenInNew, Download, Error as ErrorIcon, Visibility, GetApp } from '@mui/icons-material';
import { DocumentViewer } from './DocumentViewer';
import { colors } from '../config/colors';

interface DocumentViewerWithFallbackProps {
  fileUrl: string;
  fileName: string;
  fileType: string;
  processingStatus?: 'processing' | 'completed' | 'failed';
}

type ViewMode = 'iframe' | 'new-tab' | 'download';

export const DocumentViewerWithFallback: React.FC<DocumentViewerWithFallbackProps> = ({
  fileUrl,
  fileName,
  fileType,
  processingStatus = 'completed',
}) => {
  const [viewMode, setViewMode] = useState<ViewMode>('iframe');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [, setIframeError] = useState(false);

  // Pre-check if document is accessible
  useEffect(() => {
    const checkDocumentAccess = async () => {
      if (!fileUrl) {
        setError('No document URL provided');
        setIsLoading(false);
        return;
      }

      try {
        console.log('Checking document access for:', fileUrl);
        const response = await fetch(fileUrl, {
          method: 'HEAD',
          credentials: 'include'
        });
        
        if (!response.ok) {
          throw new Error(`Document not accessible: ${response.status}`);
        }
        
        setIsLoading(false);
        setError(null);
      } catch (err: unknown) {
        console.error('Document access check failed:', err);
        const errorMessage = err instanceof Error ? err.message : 'Failed to access document';
        setError(errorMessage);
        setIsLoading(false);
        setViewMode('new-tab'); // Fallback to new tab
      }
    };
    
    checkDocumentAccess();
  }, [fileUrl]);

  const handleIframeError = () => {
    console.error('Iframe error detected, falling back to new tab');
    setIframeError(true);
    setViewMode('new-tab');
  };

  const handleOpenInNewTab = () => {
    try {
      window.open(fileUrl, '_blank', 'noopener,noreferrer');
    } catch (error) {
      console.error('Error opening file in new tab:', error);
    }
  };

  const handleDownload = () => {
    try {
      const link = document.createElement('a');
      link.href = fileUrl;
      link.download = fileName;
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } catch (error) {
      console.error('Error downloading file:', error);
    }
  };

  const renderContent = () => {
    switch (viewMode) {
      case 'iframe':
        return (
          <DocumentViewer
            fileUrl={fileUrl}
            fileName={fileName}
            fileType={fileType}
            processingStatus={processingStatus}
            onIframeError={handleIframeError}
          />
        );
        
      case 'new-tab':
        return (
          <Box 
            sx={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              height: 400,
              flexDirection: 'column',
              gap: 2,
              p: 3,
              textAlign: 'center'
            }}
          >
            <OpenInNew sx={{ fontSize: 48, color: colors.primary }} />
            <Typography variant="h6" sx={{ color: colors.typography, fontWeight: 600 }}>
              Document Opened in New Tab
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              The document has been opened in a new browser tab for better viewing.
            </Typography>
            <Button
              variant="contained"
              startIcon={<OpenInNew />}
              onClick={handleOpenInNewTab}
              sx={{
                backgroundColor: colors.primary,
                '&:hover': {
                  backgroundColor: colors.primary,
                },
              }}
            >
              Open Again
            </Button>
          </Box>
        );
        
      case 'download':
        return (
          <Box 
            sx={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              height: 400,
              flexDirection: 'column',
              gap: 2,
              p: 3,
              textAlign: 'center'
            }}
          >
            <GetApp sx={{ fontSize: 48, color: colors.primary }} />
            <Typography variant="h6" sx={{ color: colors.typography, fontWeight: 600 }}>
              Download Document
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              Download the document to view it in your preferred application.
            </Typography>
            <Button
              variant="contained"
              startIcon={<Download />}
              onClick={handleDownload}
              sx={{
                backgroundColor: colors.primary,
                '&:hover': {
                  backgroundColor: colors.primary,
                },
              }}
            >
              Download
            </Button>
          </Box>
        );
        
      default:
        return <div>Unknown view mode</div>;
    }
  };

  if (isLoading) {
    return (
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardContent sx={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <CircularProgress size={40} sx={{ color: colors.primary }} />
            <Typography variant="body2" color="text.secondary">
              Checking document access...
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardContent sx={{ flex: 1, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
          <Box 
            sx={{ 
              display: 'flex', 
              justifyContent: 'center', 
              alignItems: 'center', 
              flexDirection: 'column',
              gap: 2,
              p: 3,
              textAlign: 'center'
            }}
          >
            <ErrorIcon sx={{ fontSize: 48, color: colors.error }} />
            <Typography variant="h6" sx={{ color: colors.error, fontWeight: 600 }}>
              Document Access Error
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
              {error}
            </Typography>
            <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', justifyContent: 'center' }}>
              <Button
                variant="contained"
                startIcon={<OpenInNew />}
                onClick={handleOpenInNewTab}
                sx={{
                  backgroundColor: colors.primary,
                  '&:hover': {
                    backgroundColor: colors.primary,
                  },
                }}
              >
                Open in New Tab
              </Button>
              <Button
                variant="outlined"
                startIcon={<Download />}
                onClick={handleDownload}
              >
                Download
              </Button>
            </Box>
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <CardContent sx={{ p: 0, flex: 1, display: 'flex', flexDirection: 'column' }}>
        {/* View Mode Controls */}
        <Box 
          sx={{ 
            p: 2, 
            borderBottom: `1px solid ${colors.gray[200]}`,
            backgroundColor: colors.gray[50]
          }}
        >
          <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: 600, color: colors.typography }}>
            View Options
          </Typography>
          <ToggleButtonGroup
            value={viewMode}
            exclusive
            onChange={(_, newMode) => newMode && setViewMode(newMode)}
            size="small"
            sx={{ 
              '& .MuiToggleButton-root': {
                px: 2,
                py: 0.5,
                fontSize: '0.75rem',
                textTransform: 'none',
                borderColor: colors.gray[300],
                color: colors.gray[600],
                '&.Mui-selected': {
                  backgroundColor: colors.primary,
                  color: 'white',
                  '&:hover': {
                    backgroundColor: colors.primary,
                  },
                },
              },
            }}
          >
            <ToggleButton value="iframe">
              <Visibility sx={{ fontSize: 16, mr: 0.5 }} />
              Embed View
            </ToggleButton>
            <ToggleButton value="new-tab">
              <OpenInNew sx={{ fontSize: 16, mr: 0.5 }} />
              New Tab
            </ToggleButton>
            <ToggleButton value="download">
              <GetApp sx={{ fontSize: 16, mr: 0.5 }} />
              Download
            </ToggleButton>
          </ToggleButtonGroup>
        </Box>
        
        {/* Document Content */}
        <Box sx={{ flex: 1 }}>
          {renderContent()}
        </Box>
      </CardContent>
    </Card>
  );
};
