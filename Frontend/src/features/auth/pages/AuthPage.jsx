import { Navigate } from 'react-router-dom';
import { useAuth } from '../hook/useAuth';
import AuthForm from '../components/AuthForm';

export default function AuthPage({ mode }) {
  const { user } = useAuth();

  if (user) return <Navigate to="/" replace />;

  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50 p-4">
      {/* key resets the form fields when switching between login and register */}
      <AuthForm key={mode} mode={mode} />
    </div>
  );
}