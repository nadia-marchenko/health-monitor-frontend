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
import { PATHS } from './paths';

type Accessibility = 'PUBLIC' | 'PRIVATE';

interface AppRouteConfig {
  path: string;
  component: React.ReactElement;
  accessibility: Accessibility;
}

const routeConfigs: AppRouteConfig[] = [
  { path: PATHS.LOGIN, component: <SignIn />, accessibility: 'PUBLIC' },
  { path: PATHS.REGISTER, component: <SignUp />, accessibility: 'PUBLIC' },
  { path: PATHS.DASHBOARD, component: <Dashboard />, accessibility: 'PRIVATE' },
  { path: PATHS.PROFILE, component: <Profile />, accessibility: 'PRIVATE' },
  { path: PATHS.UPLOAD, component: <UploadData />, accessibility: 'PRIVATE' },
  { path: PATHS.ADD_ANALYSIS, component: <ManualAnalysisEntry />, accessibility: 'PRIVATE' },
  { path: PATHS.ANALYSIS_HISTORY, component: <AnalysisHistory />, accessibility: 'PRIVATE' },
  { path: PATHS.ALL_RESULTS, component: <AllResults />, accessibility: 'PRIVATE' },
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
      <Route path={PATHS.ROOT} element={<Navigate to={PATHS.DASHBOARD} replace />} />
      <Route path="*" element={<Navigate to={PATHS.LOGIN} replace />} />
    </Routes>
  );
};
