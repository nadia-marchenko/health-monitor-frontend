/**
 * Centralized application paths configuration
 * All route paths should be defined here and imported where needed
 */

export const PATHS = {
  // Public routes
  LOGIN: '/login',
  REGISTER: '/register',
  
  // Private routes
  DASHBOARD: '/dashboard',
  PROFILE: '/profile',
  UPLOAD: '/upload',
  ADD_ANALYSIS: '/add-analysis',
  ANALYSIS_HISTORY: '/analysis-history',
  ALL_RESULTS: '/all-results',
  
  // Root and fallback
  ROOT: '/',
} as const;

// Navigation items for header
export const NAVIGATION_ITEMS = [
  { label: 'Upload', path: PATHS.UPLOAD },
  { label: 'Add Analysis', path: PATHS.ADD_ANALYSIS },
  { label: 'All Results', path: PATHS.ALL_RESULTS },
  { label: 'History', path: PATHS.ANALYSIS_HISTORY },
] as const;

// Route configurations for the router
export const ROUTE_CONFIGS = [
  { path: PATHS.LOGIN, accessibility: 'PUBLIC' as const },
  { path: PATHS.REGISTER, accessibility: 'PUBLIC' as const },
  { path: PATHS.DASHBOARD, accessibility: 'PRIVATE' as const },
  { path: PATHS.PROFILE, accessibility: 'PRIVATE' as const },
  { path: PATHS.UPLOAD, accessibility: 'PRIVATE' as const },
  { path: PATHS.ADD_ANALYSIS, accessibility: 'PRIVATE' as const },
  { path: PATHS.ANALYSIS_HISTORY, accessibility: 'PRIVATE' as const },
  { path: PATHS.ALL_RESULTS, accessibility: 'PRIVATE' as const },
] as const;

// Dashboard feature cards configuration
export const DASHBOARD_FEATURES = [
  {
    title: 'Upload Health Documents',
    description: 'Upload PDF files or images of your lab results and let AI extract the data',
    path: PATHS.UPLOAD,
  },
  {
    title: 'Add Analysis Manually',
    description: 'Enter your health analysis data manually with smart suggestions',
    path: PATHS.ADD_ANALYSIS,
  },
  {
    title: 'View All Results',
    description: 'Browse all your health analysis results with filtering and search',
    path: PATHS.ALL_RESULTS,
  },
  {
    title: 'Analysis History',
    description: 'Track trends and view historical data for specific health metrics',
    path: PATHS.ANALYSIS_HISTORY,
  },
  {
    title: 'Profile & Settings',
    description: 'Manage your account, update personal information, and change password',
    path: PATHS.PROFILE,
  },
] as const;
