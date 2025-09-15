export const API_BASE_URL =
  process.env.REACT_APP_API_URL || 'http://localhost:8000';

export const API_ENDPOINTS = {
  AUTH: {
    REGISTER: '/api/auth/register/',
    LOGIN: '/api/auth/login/',
    LOGOUT: '/api/auth/logout/',
    REFRESH: '/api/auth/refresh/',
    PROFILE: '/api/auth/profile/',
    CHANGE_PASSWORD: '/api/auth/change-password/',
    CSRF: '/api/auth/csrf/',
    DELETE_ACCOUNT: '/api/auth/delete-account/',
    HEALTH: '/api/auth/health/',
  },
  HEALTH_ANALYSIS: {
    UPLOAD: '/api/health-analysis/upload/',
    TYPES: '/api/health-analysis/types/',
    RESULTS: '/api/health-analysis/results/',
    DOCUMENTS: '/api/health-analysis/documents/',
    HISTORY: '/api/health-analysis/history/',
    HEALTH: '/api/health-analysis/health/',
  },
} as const;
