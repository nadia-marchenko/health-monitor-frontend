import React from 'react';
import { Box, Container, Typography } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { Header } from './Header';
import { Button } from './Button';
import { ArrowLeft } from 'lucide-react';
import { colors } from '../../config/colors';

export interface PageLayoutProps {
  title?: string;
  description?: string;
  backTo?: string | boolean;
  actions?: React.ReactNode;
  maxWidth?: false | 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  showBackButton?: boolean;
  children: React.ReactNode;
  // Additional styles to apply to the inner Container (content area)
  contentSx?: any;
  // Optional right inset for aligning header with side panels
  headerRightInset?: number;
  // Styles applied to an inner wrapper Box that contains title/description/actions and children
  contentInnerSx?: any;
}

export const PageLayout: React.FC<PageLayoutProps> = ({
  title,
  description,
  backTo = false,
  actions,
  maxWidth = 'lg',
  showBackButton = false,
  children,
  contentSx,
  headerRightInset = 0,
  contentInnerSx,
}) => {
  const navigate = useNavigate();

  const handleBack = () => {
    if (typeof backTo === 'string') {
      navigate(backTo);
    } else {
      navigate(-1);
    }
  };

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: colors.background }}>
      <Header rightInset={headerRightInset} />

      <Container maxWidth={maxWidth} sx={{ py: 4, mt: 8, ...(contentSx || {}) }}>
        <Box sx={{ ...(contentInnerSx || {}) }}>
          {(title || description || (showBackButton && backTo) || actions) && (
            <Box sx={{ display: 'flex', alignItems: { xs: 'stretch', sm: 'center' }, justifyContent: 'space-between', mb: 3, gap: 2, flexDirection: { xs: 'column', sm: 'row' } }}>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                {showBackButton && backTo !== false && (
                  <Button variant="outlined" color="gray" size="small" onClick={handleBack} startIcon={<ArrowLeft size={16} />}>
                    Back
                  </Button>
                )}
                {title && (
                  <Typography
                    variant="h4"
                    component="h1"
                    sx={{
                      color: colors.typography,
                      fontWeight: 700,
                      fontFamily: 'Space Grotesk, system-ui, sans-serif',
                    }}
                  >
                    {title}
                  </Typography>
                )}
              </Box>

              {actions && (
                <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  {actions}
                </Box>
              )}
            </Box>
          )}

          {description && (
            <Typography
              variant="body1"
              sx={{ mb: 3, color: colors.muted, fontFamily: 'Inter, system-ui, sans-serif' }}
            >
              {description}
            </Typography>
          )}

          {children}
        </Box>
      </Container>
    </Box>
  );
};


