import React from 'react';
import {
  Box,
  Typography,
  Container,
  Card,
  CardContent,
  Grid,
  CardActionArea,
} from '@mui/material';
import {
  Upload,
  BarChart3,
  TrendingUp,
  User,
  Plus,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Header } from './ui/Header';
import { colors } from '../config/colors';
// Logo import - using public path

export const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();

  const features = [
    {
      title: 'Upload Health Documents',
      description: 'Upload PDF files or images of your lab results and let AI extract the data',
      icon: <Upload size={40} color={colors.primary} />,
      path: '/upload',
    },
    {
      title: 'Add Analysis Manually',
      description: 'Enter your health analysis data manually with smart suggestions',
      icon: <Plus size={40} color={colors.primary} />,
      path: '/add-analysis',
    },
    {
      title: 'View All Results',
      description: 'Browse all your health analysis results with filtering and search',
      icon: <BarChart3 size={40} color={colors.primary} />,
      path: '/all-results',
    },
    {
      title: 'Analysis History',
      description: 'Track trends and view historical data for specific health metrics',
      icon: <TrendingUp size={40} color={colors.primary} />,
      path: '/analysis-history',
    },
    {
      title: 'Profile & Settings',
      description: 'Manage your account, update personal information, and change password',
      icon: <User size={40} color={colors.primary} />,
      path: '/profile',
    },
  ];

  return (
    <Box sx={{ minHeight: '100vh', backgroundColor: colors.background }}>
      <Header />

      <Container maxWidth="lg" sx={{ py: 4, mt: 8 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
          <img
            src="/logo-icon.svg"
            alt="Health Monitor Logo"
            style={{
              height: '40px',
              width: '40px',
              marginRight: '16px',
            }}
          />
          <Typography
            variant="h4"
            component="h1"
            sx={{
              color: colors.typography,
              fontWeight: 700,
              fontFamily: 'Space Grotesk, system-ui, sans-serif',
            }}
          >
            Welcome to Health Monitor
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
          Your comprehensive health monitoring dashboard. Upload lab results, track trends, and manage your health data with AI-powered analysis.
        </Typography>

        {/* Welcome Message */}
        <Card sx={{ mb: 4, background: `linear-gradient(135deg, ${colors.primary}10, ${colors.accent}20)` }}>
          <CardContent>
            <Typography variant="h5" sx={{ mb: 2, color: colors.primary, fontWeight: 600, fontFamily: 'Space Grotesk, system-ui, sans-serif' }}>
              Welcome back, {user?.first_name}!
            </Typography>
            <Typography variant="body1" color="text.secondary" sx={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
              Your AI-powered health analysis platform is ready to help you track and understand your health data.
              Upload lab results, monitor trends, and gain insights into your wellness journey.
            </Typography>
          </CardContent>
        </Card>

        {/* Feature Cards */}
        <Grid container spacing={3}>
          {features.map((feature, index) => (
            <Grid item xs={12} sm={6} md={6} lg={3} key={index}>
              <Card
                sx={{
                  height: '100%',
                  transition: 'all 0.3s ease',
                  '&:hover': {
                    transform: 'translateY(-4px)',
                    boxShadow: `0 8px 25px ${colors.primary}20`,
                  }
                }}
              >
                <CardActionArea
                  onClick={() => navigate(feature.path)}
                  sx={{ height: '100%', p: 3 }}
                >
                  <Box sx={{ textAlign: 'center', mb: 2 }}>
                    {feature.icon}
                  </Box>
                  <Typography
                    variant="h6"
                    sx={{
                      mb: 2,
                      color: colors.typography,
                      fontWeight: 600,
                      textAlign: 'center',
                      fontFamily: 'Inter, system-ui, sans-serif'
                    }}
                  >
                    {feature.title}
                  </Typography>
                  <Typography
                    variant="body2"
                    color="text.secondary"
                    sx={{ textAlign: 'center', fontFamily: 'Inter, system-ui, sans-serif' }}
                  >
                    {feature.description}
                  </Typography>
                </CardActionArea>
              </Card>
            </Grid>
          ))}
        </Grid>

        {/* Quick Stats or Recent Activity could go here */}
        <Card sx={{ mt: 4 }}>
          <CardContent>
            <Typography variant="h6" sx={{ mb: 2, color: colors.primary, fontFamily: 'Inter, system-ui, sans-serif' }}>
              Getting Started
            </Typography>
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2, fontFamily: 'Inter, system-ui, sans-serif' }}>
                  <strong>Step 1:</strong> Upload your health documents (lab results, medical reports) using the Upload page
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2, fontFamily: 'Inter, system-ui, sans-serif' }}>
                  <strong>Step 2:</strong> Our AI will automatically extract and parse health metrics from your documents
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                  <strong>Step 3:</strong> Review, edit if needed, and save your health data to start tracking trends
                </Typography>
              </Grid>
              <Grid item xs={12} md={6}>
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2, fontFamily: 'Inter, system-ui, sans-serif' }}>
                  <strong>Supported Analysis Types:</strong>
                </Typography>
                <Box component="ul" sx={{ pl: 2 }}>
                  <Typography component="li" variant="body2" color="text.secondary" sx={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                    Vitamins (D, B12, etc.)
                  </Typography>
                  <Typography component="li" variant="body2" color="text.secondary" sx={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                    Thyroid hormones (TSH, T3, T4)
                  </Typography>
                  <Typography component="li" variant="body2" color="text.secondary" sx={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                    Blood markers (Iron, Zinc, Glucose)
                  </Typography>
                  <Typography component="li" variant="body2" color="text.secondary" sx={{ fontFamily: 'Inter, system-ui, sans-serif' }}>
                    And many more lab values
                  </Typography>
                </Box>
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Container>
    </Box>
  );
};
