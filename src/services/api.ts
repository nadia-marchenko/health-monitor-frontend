import axios, { AxiosResponse, AxiosError } from 'axios';
import { API_BASE_URL } from '../config/api';
import { toast } from 'react-hot-toast';

export const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true, // Important: Include cookies in requests
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor
api.interceptors.request.use(
  config => {
    // If the data is FormData, remove the default Content-Type header
    // to let the browser set it automatically with the proper boundary
    if (config.data instanceof FormData) {
      delete config.headers['Content-Type'];
    }
    return config;
  },
  error => {
    return Promise.reject(error);
  }
);

// Response interceptor for token refresh
api.interceptors.response.use(
  (response: AxiosResponse) => response,
  async (error: AxiosError) => {
    const original = error.config as any;

    if (error.response?.status === 401 && original && !original._retry) {
      original._retry = true;

      try {
        await api.post('/api/auth/refresh/');
        // Retry original request
        return api.request(original);
      } catch (refreshError) {
        // Refresh failed - clear any stored auth state and let routing handle redirect
        console.warn('Token refresh failed, redirecting to login');
        // Surface an error toast for visibility unless suppressed
        if (!original?._suppressErrorToast) {
          toast.error('Session expired. Please sign in again.');
        }
        // Don't force redirect here, let React Router handle it
        return Promise.reject(refreshError);
      }
    }

    // Generic error toast for other API errors unless suppressed
    if (!original?._suppressErrorToast) {
      const status = error.response?.status;
      const data: any = error.response?.data || {};

      let firstFieldError: string | undefined;
      if (data && typeof data === 'object' && data.errors && typeof data.errors === 'object') {
        const errorKeys = Object.keys(data.errors as Record<string, unknown>);
        if (errorKeys.length > 0) {
          const firstKey = errorKeys[0];
          const value = (data.errors as Record<string, unknown>)[firstKey];
          if (Array.isArray(value) && value.length > 0) {
            firstFieldError = String(value[0]);
          } else if (typeof value === 'string') {
            firstFieldError = value;
          }
        }
      }

      // Support common DRF shape: { non_field_errors: ["..."] }
      if (!firstFieldError && data && typeof data === 'object' && Array.isArray((data as any).non_field_errors)) {
        const nfe = (data as any).non_field_errors as unknown[];
        if (nfe.length > 0) {
          firstFieldError = String(nfe[0]);
        }
      }

      const inferredMessage =
        data.detail ||
        data.message ||
        (typeof data === 'string' ? data : '') ||
        firstFieldError ||
        `Request failed${status ? ` (${status})` : ''}`;
      toast.error(inferredMessage);
    }

    return Promise.reject(error);
  }
);

export default api;
