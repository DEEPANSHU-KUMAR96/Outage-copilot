import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../auth/hook/useAuth';
import { BrandLogoIcon } from '../../auth/components/AuthIcons';

const NAV_LINKS = [
  { to: '/status', label: 'Status' },
  { to: '/security', label: 'Security' },
  { to: '/privacy', label: 'Privacy' },
];

export default function InfoLayout({ eyebrow, title, subtitle, children }) {
  const { user } = useAuth();
  const { pathname } = useLocation();

  return (
    <div
      className="flex min-h-screen flex-col justify-between bg-[#08090B] text-white"
      style={{
        backgroundImage:
          'radial-gradient(circle at 12% 0%, rgba(245, 183, 0, 0.12) 0%, transparent 40%), linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
        backgroundSize: '100% 100%, 48px 48px, 48px 48px',
      }}
    >
      <div>
        <header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 border-b border-white/[0.06] px-4 py-5 sm:px-6 lg:px-8">
          <Link to={user ? '/' : '/login'} className="flex shrink-0 items-center gap-2.5">
            <BrandLogoIcon className="h-8 w-8 shrink-0" />
            <span className="text-base font-bold tracking-tight text-white">
              Outage <span className="font-semibold text-[#F5B700]">Copilot</span>
            </span>
          </Link>

          <div className="flex items-center gap-2">
            <Link
              to={user ? '/' : '/login'}
              className="inline-flex h-9 items-center rounded-xl border border-white/10 bg-[#111216] px-3.5 text-xs font-medium text-zinc-200 transition hover:bg-white/[0.06]"
            >
              {user ? 'Back to dashboard' : 'Log in'}
            </Link>
            {!user && (
              <Link
                to="/register"
                className="inline-flex h-9 items-center rounded-xl bg-[#F5B700] px-3.5 text-xs font-semibold text-zinc-950 transition hover:bg-[#e5ab00]"
              >
                Register
              </Link>
            )}
          </div>
        </header>

        <main className="mx-auto w-full max-w-5xl space-y-8 px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
          <div className="space-y-2.5">
            {eyebrow && (
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F5B700]">
                {eyebrow}
              </p>
            )}
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">{title}</h1>
            {subtitle && <p className="max-w-2xl text-sm leading-relaxed text-zinc-400">{subtitle}</p>}
          </div>

          {children}
        </main>
      </div>

      <footer className="mx-auto flex w-full max-w-5xl flex-col items-center justify-between gap-2 border-t border-white/[0.06] px-4 py-5 text-xs text-zinc-500 sm:flex-row sm:px-6 lg:px-8">
        <p>© 2026 Outage Copilot Inc.</p>
        <nav className="flex items-center gap-5" aria-label="Footer navigation">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.to}
              to={link.to}
              className={`transition hover:text-zinc-200 ${
                pathname === link.to ? 'font-medium text-[#F5B700]' : ''
              }`}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </footer>
    </div>
  );
}
