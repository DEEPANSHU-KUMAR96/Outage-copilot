import { createBrowserRouter, Navigate } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import AuthPage from '../features/auth/pages/AuthPage';
import DashboardPage from '../features/status/pages/DashboardPage';
import StatusInfoPage from '../features/info/pages/StatusInfoPage';
import SecurityPage from '../features/info/pages/SecurityPage';
import PrivacyPage from '../features/info/pages/PrivacyPage';

export const router = createBrowserRouter([
  {
    path: '/login',
    element: <AuthPage mode="login" />,
  },
  {
    path: '/register',
    element: <AuthPage mode="register" />,
  },
  {
    path: '/status',
    element: <StatusInfoPage />,
  },
  {
    path: '/security',
    element: <SecurityPage />,
  },
  {
    path: '/privacy',
    element: <PrivacyPage />,
  },
  {
    path: '/',
    element: (
      <ProtectedRoute>
        <DashboardPage />
      </ProtectedRoute>
    ),
  },
  {
    path: '*',
    element: <Navigate to="/" replace />,
  },
]);
