import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  CircularProgress,
  Alert,
  IconButton,
  Toolbar,
  Button,
} from '@mui/material';
import { ZoomIn, ZoomOut, Download, FullscreenExit, Fullscreen, Error, OpenInNew } from '@mui/icons-material';
import { colors } from '../config/colors';
import { Document, Page, pdfjs } from 'react-pdf';
import { useDocumentAccess } from '../hooks/useDocumentAccess';

interface DocumentViewerProps {
  fileUrl: string;
  fileName: string;
  fileType: string;
  processingStatus?: 'processing' | 'completed' | 'failed';
  onIframeError?: () => void;
}

export const DocumentViewer: React.FC<DocumentViewerProps> = ({
  fileUrl,
  fileName,
  fileType,
  processingStatus = 'completed',
  onIframeError,
}) => {
  const [loading, setLoading] = useState(true);
  const [zoom, setZoom] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeError, setIframeError] = useState(false);
  const [numPages, setNumPages] = useState<number | null>(null);
  const [pageNumber, setPageNumber] = useState<number>(1);

  // Use the custom hook for document access checking
  const { hasAccess, isLoading: accessLoading, error: accessError, checkAccess } = useDocumentAccess(fileUrl);

  const isPdf = fileType === 'pdf' || fileName.toLowerCase().endsWith('.pdf');
  const isImage = ['jpeg', 'jpg', 'png', 'tiff', 'bmp'].includes(fileType.toLowerCase()) ||
    /\.(jpeg|jpg|png|tiff|bmp)$/i.test(fileName);

  // Handle loading state
  useEffect(() => {
    if (!accessLoading) {
      setLoading(false);
    }
  }, [accessLoading]);

  // Reset iframe error and paging when URL changes
  useEffect(() => {
    setIframeError(false);
    setPageNumber(1);
    setNumPages(null);
  }, [fileUrl]);

  const handleZoomIn = () => {
    setZoom(prev => Math.min(prev + 25, 200));
  };

  const handleZoomOut = () => {
    setZoom(prev => Math.max(prev - 25, 50));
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

  const handleOpenInNewTab = () => {
    try {
      window.open(fileUrl, '_blank', 'noopener,noreferrer');
    } catch (error) {
      console.error('Error opening file in new tab:', error);
    }
  };

  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  // React-PDF setup
  pdfjs.GlobalWorkerOptions.workerSrc = `//cdnjs.cloudflare.com/ajax/libs/pdf.js/${pdfjs.version}/pdf.worker.min.js`;

  const pdfOptions = useMemo(() => ({
    cMapUrl: `//cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/cmaps/`,
    cMapPacked: true,
    standardFontDataUrl: `//cdn.jsdelivr.net/npm/pdfjs-dist@${pdfjs.version}/standard_fonts/`,
    withCredentials: true,
  }), []);

  const handlePdfLoadSuccess = useCallback((pdf: { numPages: number }) => {
    setNumPages(pdf.numPages);
    setLoading(false);
  }, []);

  const handlePdfLoadError = useCallback((err: unknown) => {
    console.error('PDF load error:', err);
  }, []);

  const renderContent = () => {
    // Show processing status if document is still being processed
    if (processingStatus === 'processing') {
      return (
        <Box 
          sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            height: 400,
            flexDirection: 'column',
            gap: 2 
          }}
        >
          <CircularProgress size={40} sx={{ color: colors.primary }} />
          <Typography variant="h6" sx={{ color: colors.primary, fontWeight: 600 }}>
            Processing Document
          </Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center">
            Your document is being analyzed by our AI system.<br />
            This may take a few moments depending on the file size.
          </Typography>
        </Box>
      );
    }

    // Show error if processing failed
    if (processingStatus === 'failed') {
      return (
        <Box 
          sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            height: 400,
            flexDirection: 'column',
            gap: 2 
          }}
        >
          <Error sx={{ fontSize: 48, color: colors.error }} />
          <Typography variant="h6" sx={{ color: colors.error, fontWeight: 600 }}>
            Processing Failed
          </Typography>
          <Typography variant="body2" color="text.secondary" textAlign="center">
            We encountered an error while processing your document.<br />
            Please try uploading the file again or contact support if the issue persists.
          </Typography>
        </Box>
      );
    }

    if (loading || accessLoading) {
      return (
        <Box 
          sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center', 
            height: 400,
            flexDirection: 'column',
            gap: 2 
          }}
        >
          <CircularProgress size={40} sx={{ color: colors.primary }} />
          <Typography variant="body2" color="text.secondary">
            {accessLoading ? 'Checking document access...' : 'Loading document...'}
          </Typography>
        </Box>
      );
    }

    if (accessError || hasAccess === false) {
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
          <Error sx={{ fontSize: 48, color: colors.error }} />
          <Typography variant="h6" sx={{ color: colors.error, fontWeight: 600 }}>
            Document Access Error
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
            {accessError || 'Unable to access this document. This may be due to:'}
          </Typography>
          {!accessError && (
            <Box component="ul" sx={{ textAlign: 'left', mb: 2 }}>
              <Typography component="li" variant="body2" color="text.secondary">
                Authentication required
              </Typography>
              <Typography component="li" variant="body2" color="text.secondary">
                Document not found
              </Typography>
              <Typography component="li" variant="body2" color="text.secondary">
                Cross-origin restrictions
              </Typography>
            </Box>
          )}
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
            <Button
              variant="text"
              onClick={checkAccess}
              sx={{ color: colors.primary }}
            >
              Retry Access Check
            </Button>
          </Box>
        </Box>
      );
    }

    if (isPdf && hasAccess) {
      return (
        <Box sx={{ width: '100%', height: '100%', p: 2, overflow: 'auto' }}>
          <Document
            file={{ url: fileUrl }}
            onLoadSuccess={handlePdfLoadSuccess}
            onLoadError={handlePdfLoadError}
            options={{ ...(pdfOptions as any), withCredentials: true }}
            loading={
              <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: 400 }}>
                <CircularProgress size={40} sx={{ color: colors.primary }} />
              </Box>
            }
            error={
              <Alert severity="error" sx={{ m: 2 }}>
                Failed to load PDF. You can try opening it in a new tab or download it.
              </Alert>
            }
          >
            {Array.from(new Array(numPages || 0), (_el, index) => (
              <Page
                key={`page_${index + 1}`}
                pageNumber={index + 1}
                scale={zoom / 100}
                width={undefined}
              />
            ))}
          </Document>
        </Box>
      );
    }

    if (isImage && hasAccess) {
      return (
        <Box 
          sx={{ 
            display: 'flex', 
            justifyContent: 'center', 
            alignItems: 'center',
            p: 2,
            overflow: 'auto',
            maxHeight: isFullscreen ? '80vh' : '500px',
          }}
        >
          <img
            src={fileUrl}
            alt={fileName}
            style={{
              maxWidth: `${zoom}%`,
              height: 'auto',
              border: `1px solid ${colors.gray[200]}`,
              borderRadius: '8px',
            }}
            onError={() => console.error('Failed to load image')}
            onLoad={() => setLoading(false)}
          />
        </Box>
      );
    }

    return (
      <Alert severity="info" sx={{ m: 2 }}>
        <Typography variant="body2">
          This file type is not supported for preview. You can download it to view.
        </Typography>
      </Alert>
    );
  };

  return (
    <Card 
      sx={{ 
        height: '100%',
        display: 'flex',
        flexDirection: 'column',
        ...(isFullscreen && {
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          zIndex: 9999,
          borderRadius: 0,
        })
      }}
    >
      <Toolbar 
        variant="dense" 
        sx={{ 
          backgroundColor: colors.gray[50],
          borderBottom: `1px solid ${colors.gray[200]}`,
          minHeight: '48px !important',
        }}
      >
        <Typography 
          variant="subtitle2" 
          sx={{ 
            flexGrow: 1, 
            fontWeight: 500,
            color: colors.typography,
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            whiteSpace: 'nowrap',
          }}
        >
          {fileName}
          {processingStatus === 'processing' && (
            <Typography 
              component="span" 
              variant="caption" 
              sx={{ 
                ml: 1, 
                color: colors.primary,
                fontWeight: 600 
              }}
            >
              (Processing...)
            </Typography>
          )}
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {(isPdf || isImage) && processingStatus === 'completed' && (
            <>
              <IconButton 
                size="small" 
                onClick={handleZoomOut}
                disabled={zoom <= 50}
                sx={{ color: colors.gray[600] }}
              >
                <ZoomOut fontSize="small" />
              </IconButton>
              
              <Typography 
                variant="caption" 
                sx={{ 
                  alignSelf: 'center', 
                  mx: 1, 
                  minWidth: '40px',
                  textAlign: 'center',
                  color: colors.gray[600],
                }}
              >
                {zoom}%
              </Typography>
              
              <IconButton 
                size="small" 
                onClick={handleZoomIn}
                disabled={zoom >= 200}
                sx={{ color: colors.gray[600] }}
              >
                <ZoomIn fontSize="small" />
              </IconButton>
            </>
          )}
          
          <IconButton 
            size="small" 
            onClick={toggleFullscreen}
            sx={{ color: colors.gray[600] }}
          >
            {isFullscreen ? <FullscreenExit fontSize="small" /> : <Fullscreen fontSize="small" />}
          </IconButton>
          
          <IconButton 
            size="small" 
            onClick={handleOpenInNewTab}
            sx={{ color: colors.gray[600] }}
            title="Open in new tab"
          >
            <OpenInNew fontSize="small" />
          </IconButton>
          
          <IconButton 
            size="small" 
            onClick={handleDownload}
            sx={{ color: colors.gray[600] }}
            title="Download file"
          >
            <Download fontSize="small" />
          </IconButton>
        </Box>
      </Toolbar>

      <CardContent sx={{ flex: 1, p: 0 }}>
        {renderContent()}
      </CardContent>
    </Card>
  );
};
