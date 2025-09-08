import axios, { AxiosResponse, AxiosError } from 'axios';
import { API_BASE_URL } from '../config/api';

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
        // Don't force redirect here, let React Router handle it
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);

export default api;
