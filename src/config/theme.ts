import { createTheme } from '@mui/material/styles';
import { colors } from './colors';

export const theme = createTheme({
  palette: {
    primary: {
      main: colors.primary,
      light: colors.muted,
      dark: colors.secondary,
    },
    secondary: {
      main: colors.accent,
      light: colors.background,
      dark: colors.secondary,
    },
    background: {
      default: colors.background,
      paper: colors.white,
    },
    text: {
      primary: colors.typography,
      secondary: colors.muted,
    },
    error: {
      main: colors.error,
    },
    warning: {
      main: colors.warning,
    },
    success: {
      main: colors.success,
    },
    info: {
      main: colors.info,
    },
  },
  typography: {
    fontFamily: [
      'Inter',
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
    h1: {
      fontSize: '2.5rem',
      fontWeight: 700,
      color: colors.typography,
    },
    h2: {
      fontSize: '2rem',
      fontWeight: 600,
      color: colors.typography,
    },
    h3: {
      fontSize: '1.75rem',
      fontWeight: 600,
      color: colors.typography,
    },
    h4: {
      fontSize: '1.5rem',
      fontWeight: 600,
      color: colors.typography,
    },
    h5: {
      fontSize: '1.25rem',
      fontWeight: 500,
      color: colors.typography,
    },
    h6: {
      fontSize: '1rem',
      fontWeight: 500,
      color: colors.typography,
    },
    body1: {
      fontSize: '1rem',
      color: colors.typography,
    },
    body2: {
      fontSize: '0.875rem',
      color: colors.muted,
    },
  },
  shape: {
    borderRadius: 12,
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          borderRadius: 12,
          fontWeight: 500,
          padding: '10px 24px',
        },
        contained: {
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 4px 12px rgba(50, 14, 59, 0.2)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            '&:hover .MuiOutlinedInput-notchedOutline': {
              borderColor: colors.primary,
            },
          },
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          boxShadow: '0 4px 20px rgba(0, 0, 0, 0.08)',
        },
      },
    },
  },
});
