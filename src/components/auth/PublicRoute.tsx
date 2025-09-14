import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { Loading } from '../ui/Loading';
import { PATHS } from '../../config/paths';

interface PublicRouteProps {
  children: React.ReactNode;
}

export const PublicRoute: React.FC<PublicRouteProps> = ({ children }) => {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) {
    return <Loading fullScreen message="Checking authentication..." />;
  }

  if (isAuthenticated) {
    // If user is authenticated and trying to access login/register, redirect to dashboard
    const from = location.state?.from?.pathname || PATHS.DASHBOARD;
    return <Navigate to={from} replace />;
  }

  return <>{children}</>;
};
