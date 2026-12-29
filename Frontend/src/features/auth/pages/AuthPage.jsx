import { Navigate } from 'react-router-dom';
import { useAuth } from '../hook/useAuth';
import AuthForm from '../components/AuthForm';
import {
  BellAlertIcon,
  BrandLogoIcon,
  ProbeIcon,
  RelayMailIcon,
} from '../components/AuthIcons';

const FEATURES = [
  {
    icon: ProbeIcon,
    title: 'Checks Microsoft services every minute',
    description: 'Continuous synthetic probes across Exchange Online, Teams, and Entra ID.',
  },
  {
    icon: BellAlertIcon,
    title: 'Alerts you before your clients notice',
    description: 'Instant Telegram and webhook dispatches within 15 seconds of degradation.',
  },
  {
    icon: RelayMailIcon,
    title: 'AI drafts emails that send through a backup route',
    description: 'Automatic failover SMTP relay keeps critical client threads moving.',
  },
];

const STATS = [
  { value: '60s', label: 'Probe cadence' },
  { value: '< 15s', label: 'Telegram dispatch' },
  { value: '99.98%', label: 'Backup relay SLA' },
];

export default function AuthPage({ mode }) {
  const { user } = useAuth();

  if (user) return <Navigate to="/" replace />;

  return (
    <div
      className="relative flex min-h-screen flex-col justify-between overflow-x-hidden bg-[#08090B] text-white"
      style={{
        backgroundImage:
          'radial-gradient(circle at 12% 10%, rgba(245, 183, 0, 0.14) 0%, transparent 42%), linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)',
        backgroundSize: '100% 100%, 48px 48px, 48px 48px',
      }}
    >
      {/* Top Bar */}
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 sm:px-6 lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5B700] text-zinc-950 shadow-sm">
            <BrandLogoIcon className="h-4.5 w-4.5" />
          </div>
          <span className="text-base font-semibold tracking-tight text-white">
            Outage <span className="font-normal text-zinc-300">Copilot</span>
          </span>
        </div>

        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-emerald-400">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span className="hidden xs:inline sm:inline">All systems operational · 99.98%</span>
          <span className="sm:hidden">99.98%</span>
        </div>
      </header>

      {/* Main Content */}
      <main className="mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-4 py-6 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-10">
        {/* Left Hero Column */}
        <section className="order-2 space-y-8 lg:order-1 lg:col-span-6 xl:col-span-7">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#F5B700]">
              Microsoft 365 Failover &amp; Alerting
            </p>
            <h1 className="max-w-xl text-3xl font-bold leading-[1.12] tracking-tight text-white sm:text-4xl lg:text-[2.75rem]">
              Keep working when your email goes down.
            </h1>
            <p className="max-w-lg text-sm leading-relaxed text-zinc-400 sm:text-base">
              Live outage monitoring, instant Telegram alerts, and a backup way to send email, all in one place.
            </p>
          </div>

          <ul className="space-y-5">
            {FEATURES.map((feature) => {
              const Icon = feature.icon;
              return (
                <li key={feature.title} className="flex items-start gap-3.5">
                  <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.03] text-[#F5B700]">
                    <Icon className="h-4 w-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-medium text-white">{feature.title}</h2>
                    <p className="mt-0.5 text-xs leading-relaxed text-zinc-400 sm:text-sm">
                      {feature.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="grid max-w-md grid-cols-3 gap-4 border-t border-white/10 pt-6">
            {STATS.map((stat) => (
              <div key={stat.label}>
                <p className="text-lg font-semibold text-white sm:text-xl">{stat.value}</p>
                <p className="mt-0.5 text-xs text-zinc-500">{stat.label}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Right Auth Card Column */}
        <section className="order-1 flex justify-center lg:order-2 lg:col-span-6 lg:justify-end xl:col-span-5">
          {/* key resets the form fields when switching between login and register */}
          <AuthForm key={mode} mode={mode} />
        </section>
      </main>

      {/* Bottom Footer */}
      <footer className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-zinc-500 sm:flex-row sm:px-6 lg:px-8">
        <p>© 2026 Outage Copilot Inc.</p>
        <div className="flex items-center gap-5">
          <span className="cursor-default transition hover:text-zinc-300">Status</span>
          <span className="cursor-default transition hover:text-zinc-300">Security</span>
          <span className="cursor-default transition hover:text-zinc-300">Privacy</span>
        </div>
      </footer>
    </div>
  );
}
