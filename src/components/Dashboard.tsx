import React from 'react';
import {
  Box,
  Typography,
  Container,
  Card,
  CardContent,
  Grid,
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { Header } from './ui/Header';
import { colors } from '../config/colors';

export const Dashboard: React.FC = () => {
  const { user } = useAuth();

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
          Welcome to Health Monitor
        </Typography>

        <Typography
          variant="body1"
          sx={{
            mb: 4,
            color: colors.muted,
          }}
        >
          Your comprehensive health monitoring dashboard. Track your health metrics, upload data, and manage your profile all in one place.
        </Typography>

        <Grid container spacing={3}>
          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, color: colors.primary }}>
                  Quick Overview
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Welcome back, {user?.first_name}! This is your health monitoring dashboard where you can:
                </Typography>
                <Box component="ul" sx={{ mt: 2, pl: 2 }}>
                  <Typography component="li" variant="body2" color="text.secondary">
                    Upload and track your health data
                  </Typography>
                  <Typography component="li" variant="body2" color="text.secondary">
                    View your health metrics and trends
                  </Typography>
                  <Typography component="li" variant="body2" color="text.secondary">
                    Manage your profile and settings
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>

          <Grid item xs={12} md={6}>
            <Card>
              <CardContent>
                <Typography variant="h6" sx={{ mb: 2, color: colors.primary }}>
                  Getting Started
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  To start monitoring your health:
                </Typography>
                <Box component="ul" sx={{ mt: 2, pl: 2 }}>
                  <Typography component="li" variant="body2" color="text.secondary">
                    Navigate to the Upload Data page to add your health information
                  </Typography>
                  <Typography component="li" variant="body2" color="text.secondary">
                    Visit your Profile to update personal information
                  </Typography>
                  <Typography component="li" variant="body2" color="text.secondary">
                    Check back regularly to track your progress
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
