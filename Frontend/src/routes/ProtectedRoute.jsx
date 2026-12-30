import { Navigate } from 'react-router-dom';
import { useAuth } from '../features/auth/hook/useAuth';
import { BrandLogoIcon } from '../features/auth/components/AuthIcons';

export default function ProtectedRoute({ children }) {
  const { user, isInitializing } = useAuth();

  if (isInitializing) {
    return (
      <div
        role="status"
        aria-live="polite"
        className="flex min-h-screen flex-col items-center justify-center bg-[#08090B] px-4 text-white"
        style={{
          backgroundImage:
            'radial-gradient(circle at 50% 42%, rgba(245, 183, 0, 0.1) 0%, transparent 45%), linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
          backgroundSize: '100% 100%, 48px 48px, 48px 48px',
        }}
      >
        <div className="flex flex-col items-center text-center">
          <div className="relative flex h-16 w-16 items-center justify-center">
            <span className="absolute inset-0 animate-spin rounded-2xl border-2 border-white/10 border-t-[#F5B700]" />
            <BrandLogoIcon className="h-12 w-12" />
          </div>

          <h1 className="mt-5 text-lg font-bold tracking-tight text-white">
            Outage <span className="font-semibold text-[#F5B700]">Copilot</span>
          </h1>
          <p className="mt-1.5 text-xs text-zinc-400">
            Verifying session &amp; connecting to monitoring...
          </p>

          <div className="mt-5 h-1 w-40 overflow-hidden rounded-full bg-white/10">
            <div className="h-full w-1/2 animate-pulse rounded-full bg-[#F5B700]" />
          </div>
        </div>
      </div>
    );
  }

  return user ? children : <Navigate to="/login" replace />;
}
