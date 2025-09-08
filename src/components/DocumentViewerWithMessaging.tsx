import React, { useEffect, useRef, useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  IconButton,
  Toolbar,
  CircularProgress,
  Alert,
} from '@mui/material';
import { ZoomIn, ZoomOut, Download, FullscreenExit, Fullscreen, OpenInNew } from '@mui/icons-material';
import { colors } from '../config/colors';

interface DocumentViewerWithMessagingProps {
  fileUrl: string;
  fileName: string;
  fileType: string;
  processingStatus?: 'processing' | 'completed' | 'failed';
}

interface IframeMessage {
  type: string;
  payload?: any;
}

export const DocumentViewerWithMessaging: React.FC<DocumentViewerWithMessagingProps> = ({
  fileUrl,
  fileName,
  fileType,
  processingStatus = 'completed',
}) => {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const [loading, setLoading] = useState(true);
  const [zoom, setZoom] = useState(100);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [iframeError, setIframeError] = useState(false);
  const [, setMessages] = useState<IframeMessage[]>([]);

  // Handle messages from iframe
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      // Only accept messages from our document server
      // You should replace this with your actual backend URL
      const allowedOrigins = [
        'http://localhost:8000',
        'https://your-backend-domain.com'
      ];
      
      if (!allowedOrigins.includes(event.origin)) {
        console.warn('Rejected message from unauthorized origin:', event.origin);
        return;
      }
      
      // Handle messages from iframe
      console.log('Message from iframe:', event.data);
      setMessages(prev => [...prev, event.data]);
    };
    
    window.addEventListener('message', handleMessage);
    
    return () => {
      window.removeEventListener('message', handleMessage);
    };
  }, []);

  const sendMessageToIframe = (message: IframeMessage) => {
    if (iframeRef.current && iframeRef.current.contentWindow) {
      // Send message to iframe - replace with your backend URL
      iframeRef.current.contentWindow.postMessage(message, 'http://localhost:8000');
      console.log('Sent message to iframe:', message);
    }
  };

  const handleZoomIn = () => {
    const newZoom = Math.min(zoom + 25, 200);
    setZoom(newZoom);
    sendMessageToIframe({ type: 'zoom', payload: { level: newZoom / 100 } });
  };

  const handleZoomOut = () => {
    const newZoom = Math.max(zoom - 25, 50);
    setZoom(newZoom);
    sendMessageToIframe({ type: 'zoom', payload: { level: newZoom / 100 } });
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

  const handleIframeLoad = () => {
    setLoading(false);
    console.log('Iframe loaded successfully for:', fileName);
    
    // Send initial message to iframe
    sendMessageToIframe({ type: 'init', payload: { fileName, fileType } });
  };

  const handleIframeError = () => {
    console.error('Iframe error for:', fileName);
    setIframeError(true);
    setLoading(false);
  };

  const isPdf = fileType === 'pdf' || fileName.toLowerCase().endsWith('.pdf');

  if (processingStatus === 'processing') {
    return (
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardContent sx={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <CircularProgress size={40} sx={{ color: colors.primary }} />
            <Typography variant="h6" sx={{ color: colors.primary, fontWeight: 600 }}>
              Processing Document
            </Typography>
            <Typography variant="body2" color="text.secondary" textAlign="center">
              Your document is being analyzed by our AI system.<br />
              This may take a few moments depending on the file size.
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  if (processingStatus === 'failed') {
    return (
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardContent sx={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <Typography variant="h6" sx={{ color: colors.error, fontWeight: 600 }}>
              Processing Failed
            </Typography>
            <Typography variant="body2" color="text.secondary" textAlign="center">
              We encountered an error while processing your document.<br />
              Please try uploading the file again or contact support if the issue persists.
            </Typography>
          </Box>
        </CardContent>
      </Card>
    );
  }

  if (iframeError) {
    return (
      <Card sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        <CardContent sx={{ flex: 1, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
            <Typography variant="h6" sx={{ color: colors.warning, fontWeight: 600 }}>
              Document Preview Unavailable
            </Typography>
            <Typography variant="body2" color="text.secondary" textAlign="center">
              This document cannot be displayed in the preview due to security settings.<br />
              You can open it in a new tab or download it to view.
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
        </Typography>
        
        <Box sx={{ display: 'flex', gap: 0.5 }}>
          {isPdf && (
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
        {loading && (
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
              Loading document...
            </Typography>
          </Box>
        )}
        
        {isPdf && (
          <Box sx={{ width: '100%', height: '100%' }}>
            <iframe
              ref={iframeRef}
              src={`${fileUrl}#zoom=${zoom}`}
              width="100%"
              height="100%"
              style={{
                border: 'none',
                minHeight: isFullscreen ? '80vh' : '500px',
                display: loading ? 'none' : 'block',
              }}
              title={fileName}
              onError={handleIframeError}
              onLoad={handleIframeLoad}
              sandbox="allow-same-origin allow-scripts allow-forms allow-popups"
              allow="fullscreen"
            />
          </Box>
        )}
        
        {!isPdf && (
          <Alert severity="info" sx={{ m: 2 }}>
            <Typography variant="body2">
              Message passing is only available for PDF documents. For other file types, use the standard DocumentViewer.
            </Typography>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};
