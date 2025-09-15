import { api } from './api';
import { API_ENDPOINTS } from '../config/api';
import {
  User,
  LoginCredentials,
  RegisterData,
  ChangePasswordData,
  ProfileUpdateData,
} from '../types/auth';

export const authService = {
  register: async (userData: RegisterData): Promise<User> => {
    const response = await api.post(API_ENDPOINTS.AUTH.REGISTER, userData);
    return response.data;
  },

  login: async (credentials: LoginCredentials): Promise<User> => {
    const response = await api.post(API_ENDPOINTS.AUTH.LOGIN, credentials);
    return response.data;
  },

  logout: async (): Promise<void> => {
    await api.post(API_ENDPOINTS.AUTH.LOGOUT);
  },

  getProfile: async (): Promise<User> => {
    const response = await api.get(API_ENDPOINTS.AUTH.PROFILE);
    return response.data;
  },

  updateProfile: async (data: ProfileUpdateData): Promise<User> => {
    const response = await api.patch(API_ENDPOINTS.AUTH.PROFILE, data);
    return response.data;
  },

  changePassword: async (data: ChangePasswordData): Promise<void> => {
    await api.post(API_ENDPOINTS.AUTH.CHANGE_PASSWORD, data);
  },

  refreshToken: async (): Promise<void> => {
    await api.post(API_ENDPOINTS.AUTH.REFRESH);
  },

  healthCheck: async (): Promise<{ status: string }> => {
    const response = await api.get(API_ENDPOINTS.AUTH.HEALTH);
    return response.data;
  },

  getCsrf: async (): Promise<void> => {
    await api.get(API_ENDPOINTS.AUTH.CSRF);
  },

  deleteAccount: async (password?: string): Promise<void> => {
    // Ensure CSRF cookie exists before destructive action
    await api.get(API_ENDPOINTS.AUTH.CSRF);

    try {
      if (typeof password === 'string' && password.length > 0) {
        await api.post(API_ENDPOINTS.AUTH.DELETE_ACCOUNT, { password });
      } else {
        await api.delete(API_ENDPOINTS.AUTH.DELETE_ACCOUNT);
      }
    } catch (err: any) {
      // Some backends may return 400 despite successful deletion
      const status = err?.response?.status;
      const data = err?.response?.data;
      const message = data?.message || data?.detail || '';
      if (status === 400 && typeof message === 'string' && message.toLowerCase().includes('deleted')) {
        return;
      }
      throw err;
    }
  },
};
