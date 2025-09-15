import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from 'react';
import { AxiosError } from 'axios';
import {
  User,
  LoginCredentials,
  RegisterData,
  ChangePasswordData,
  ProfileUpdateData,
  AuthContextType,
  ApiError,
} from '../types/auth';
import { authService } from '../services/authService';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const useAuth = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const handleError = (error: AxiosError): never => {
    const apiError: ApiError = {
      message: 'An error occurred',
      errors: {},
    };

    if (error.response?.data) {
      const data = error.response.data as any;
      apiError.message = data.detail || data.message || 'An error occurred';
      apiError.errors = data.errors || data;
    } else if (error.message) {
      apiError.message = error.message;
    }

    throw apiError;
  };

  const checkAuth = async (): Promise<void> => {
    try {
      setIsLoading(true);
      const userData = await authService.getProfile();
      setUser(userData);
      setIsAuthenticated(true);
    } catch (error) {
      // Only log network errors, not auth failures
      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        error.code !== 'ERR_NETWORK'
      ) {
        console.debug('Auth check failed:', error);
      }
      setUser(null);
      setIsAuthenticated(false);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (credentials: LoginCredentials): Promise<void> => {
    try {
      setIsLoading(true);
      await authService.login(credentials);
      // After successful login, fetch the complete user profile
      const userData = await authService.getProfile();
      setUser(userData);
      setIsAuthenticated(true);
    } catch (error) {
      handleError(error as AxiosError);
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (data: RegisterData): Promise<void> => {
    try {
      setIsLoading(true);
      await authService.register(data);
      // After successful registration, fetch the complete user profile
      const userData = await authService.getProfile();
      setUser(userData);
      setIsAuthenticated(true);
    } catch (error) {
      handleError(error as AxiosError);
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      await authService.logout();
    } catch (error) {
      // Even if logout fails on server, clear local state
      console.error('Logout error:', error);
    } finally {
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  const updateProfile = async (data: ProfileUpdateData): Promise<void> => {
    try {
      const updatedUser = await authService.updateProfile(data);
      setUser(updatedUser);
    } catch (error) {
      handleError(error as AxiosError);
    }
  };

  const changePassword = async (data: ChangePasswordData): Promise<void> => {
    try {
      await authService.changePassword(data);
    } catch (error) {
      handleError(error as AxiosError);
    }
  };

  const deleteAccount = async (password?: string): Promise<void> => {
    try {
      await authService.deleteAccount(password);
    } catch (error) {
      handleError(error as AxiosError);
    } finally {
      setUser(null);
      setIsAuthenticated(false);
    }
  };

  useEffect(() => {
    let mounted = true;

    const initAuth = async () => {
      if (mounted) {
        await checkAuth();
      }
    };

    initAuth();

    return () => {
      mounted = false;
    };
  }, []);

  const value: AuthContextType = {
    user,
    isAuthenticated,
    isLoading,
    login,
    register,
    logout,
    checkAuth,
    updateProfile,
    changePassword,
    deleteAccount,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
