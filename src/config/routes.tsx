import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { ProtectedRoute } from '../components/auth/ProtectedRoute';
import { PublicRoute } from '../components/auth/PublicRoute';
import { SignIn } from '../components/auth/SignIn';
import { SignUp } from '../components/auth/SignUp';
import { Dashboard } from '../components/Dashboard';
import { AnalysisHistory } from '../components/AnalysisHistory';
import { AllResults } from '../components/AllResults';
// @ts-ignore - temporary ignore for module resolution
import { Profile } from '../components/Profile';
// @ts-ignore - temporary ignore for module resolution  
import { UploadData } from '../components/UploadData';
// @ts-ignore - temporary ignore for module resolution
import ManualAnalysisEntry from '../components/ManualAnalysisEntry';

type Accessibility = 'PUBLIC' | 'PRIVATE';

interface AppRouteConfig {
  path: string;
  component: React.ReactElement;
  accessibility: Accessibility;
}

const routeConfigs: AppRouteConfig[] = [
  { path: '/login', component: <SignIn />, accessibility: 'PUBLIC' },
  { path: '/register', component: <SignUp />, accessibility: 'PUBLIC' },
  { path: '/dashboard', component: <Dashboard />, accessibility: 'PRIVATE' },
  { path: '/profile', component: <Profile />, accessibility: 'PRIVATE' },
  { path: '/upload', component: <UploadData />, accessibility: 'PRIVATE' },
  { path: '/add-analysis', component: <ManualAnalysisEntry />, accessibility: 'PRIVATE' },
  { path: '/analysis-history', component: <AnalysisHistory />, accessibility: 'PRIVATE' },
  { path: '/all-results', component: <AllResults />, accessibility: 'PRIVATE' },
];

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      {routeConfigs.map(({ path, component, accessibility }) => (
        <Route
          key={path}
          path={path}
          element={
            accessibility === 'PRIVATE' ? (
              <ProtectedRoute>{component}</ProtectedRoute>
            ) : (
              <PublicRoute>{component}</PublicRoute>
            )
          }
        />
      ))}
      <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};
