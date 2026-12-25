import { Navigate } from 'react-router-dom';
import { useAuth } from '../features/auth/hook/useAuth';

export default function ProtectedRoute({ children }) {
  const { user, isInitializing } = useAuth();

  if (isInitializing) return <p className="p-6 text-sm text-gray-500">Loading...</p>;
  return user ? children : <Navigate to="/login" replace />;
}
