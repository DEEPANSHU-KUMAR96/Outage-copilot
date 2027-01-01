import { useAuth } from "../../auth/hook/useAuth";
import { useStatusDashboard } from "../hook/useStatusDashboard";
import { useRealtime } from "../../realtime/hook/useRealtime";
import LiveBadge from "../../realtime/components/LiveBadge";
import Panel from "../../../components/ui/Panel";
import StatCard from "../../../components/ui/StatCard";
import AlertBanner from "../components/AlertBanner";
import ServiceList from "../components/ServiceList";
import IncidentList from "../components/IncidentList";
import ComposePanel from "../../emails/components/ComposePanel";
import { BrandLogoIcon, RelayMailIcon } from "../../auth/components/AuthIcons";
import { formatTimeAgo } from "../../../utils/formatters";
import TelegramCard from "../../telegram/components/TelegramCard";

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const { isConnected } = useRealtime();
  const { services, incidents, openIncidents, stats, hasLoaded, error } =
    useStatusDashboard({
      isLive: isConnected,
    });

  const onlinePct = stats.total
    ? Math.round((stats.up / stats.total) * 100)
    : 100;
  const userInitial = user?.name?.trim()?.[0]?.toUpperCase() || "U";

  return (
    <div
      className="min-h-screen bg-[#08090B] text-white"
      style={{
        backgroundImage:
          "radial-gradient(circle at 12% 0%, rgba(245, 183, 0, 0.12) 0%, transparent 38%), linear-gradient(to right, rgba(255,255,255,0.03) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.03) 1px, transparent 1px)",
        backgroundSize: "100% 100%, 48px 48px, 48px 48px",
      }}
    >
      <div className="mx-auto max-w-6xl space-y-5 px-4 py-5 sm:px-6 lg:px-8">
        {/* Top Header */}
        <header className="flex items-center justify-between gap-3 border-b border-white/6 pb-4">
          <div className="flex shrink-0 items-center gap-2.5">
            <BrandLogoIcon className="h-8 w-8 shrink-0" />
            <h1 className="text-base font-bold tracking-tight text-white">
              Outage{" "}
              <span className="font-semibold text-[#F5B700]">Copilot</span>
            </h1>
            <div className="ml-1 rounded-full border border-white/10 bg-[#111216] px-2.5 py-1">
              <LiveBadge isConnected={isConnected} />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            <div
              title={user.name}
              className="flex h-9 items-center gap-2 rounded-full border border-white/10 bg-[#111216] p-1 sm:pl-1.5 sm:pr-3"
            >
              <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-[#F5B700] text-xs font-bold text-zinc-950">
                {userInitial}
              </span>
              <span className="hidden max-w-37.5 truncate text-xs font-medium capitalize text-zinc-200 sm:inline">
                {user.name}
              </span>
            </div>

            <button
              type="button"
              onClick={logout}
              className="inline-flex h-9 cursor-pointer items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/10 bg-[#111216] px-3 text-xs font-medium text-zinc-200 transition hover:bg-white/6 focus:outline-none focus:ring-2 focus:ring-white/20"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.75"
                className="h-3.5 w-3.5 shrink-0 text-zinc-400"
                aria-hidden="true"
              >
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
                <polyline points="16 17 21 12 16 7" />
                <line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              <span>Log out</span>
            </button>
          </div>
        </header>

        {!hasLoaded && !error && (
          <div
            className="space-y-4 animate-pulse"
            role="status"
            aria-label="Loading dashboard"
          >
            <div className="h-12 rounded-xl border border-white/10 bg-[#111216]/90" />
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, index) => (
                <div
                  key={index}
                  className="h-24 rounded-2xl border border-white/10 bg-[#111216]/90"
                />
              ))}
            </div>
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <div className="h-64 rounded-2xl border border-white/10 bg-[#111216]/90" />
              <div className="h-64 rounded-2xl border border-white/10 bg-[#111216]/90" />
            </div>
          </div>
        )}
        {!hasLoaded && error && (
          <div className="rounded-2xl border border-red-500/30 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {hasLoaded && (
          <>
            {error && (
              <p className="rounded-xl border border-amber-500/20 bg-amber-500/10 px-4 py-2.5 text-xs text-amber-300">
                Could not refresh, showing the last data we have.
              </p>
            )}

            <AlertBanner openIncidents={openIncidents} />

            {/* 4 KPI Cards */}
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <StatCard
                label="Services up"
                value={`${stats.up} / ${stats.total}`}
                hint={`${onlinePct}% online`}
                hintColor={
                  stats.up === stats.total
                    ? "text-emerald-400"
                    : "text-amber-400"
                }
                icon={
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    className="h-4 w-4 text-emerald-400"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="m9 12 2 2 4-4" />
                  </svg>
                }
              />
              <StatCard
                label="Open incidents"
                value={stats.openIncidents}
                hint={
                  stats.openIncidents === 0
                    ? "No active alerts"
                    : "Active alerts"
                }
                hintColor={
                  stats.openIncidents === 0 ? "text-zinc-400" : "text-red-400"
                }
                icon={
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  </svg>
                }
              />
              <StatCard
                label="Avg response"
                value={stats.averageMs !== null ? `${stats.averageMs} ms` : "-"}
                hint={`${stats.total} endpoints`}
                icon={
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    className="h-4 w-4"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="m12 12 3-3" />
                  </svg>
                }
              />
              <StatCard
                label="Last checked"
                value={
                  stats.lastChecked ? formatTimeAgo(stats.lastChecked) : "-"
                }
                hint="Auto-refresh 30s"
                hintColor="text-[#F5B700]"
                icon={
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    className="h-4 w-4 text-[#F5B700]"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                }
              />
            </div>

            {/* Services & Incident History */}
            <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
              <Panel
                title="Services"
                headerRight={
                  <span className="text-xs text-zinc-500">
                    {services.length} endpoints
                  </span>
                }
                icon={
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    className="h-4 w-4 text-[#F5B700]"
                    aria-hidden="true"
                  >
                    <rect width="18" height="8" x="3" y="4" rx="2" />
                    <rect width="18" height="8" x="3" y="14" rx="2" />
                    <path d="M7 8h.01M7 18h.01" />
                  </svg>
                }
              >
                <ServiceList services={services} />
              </Panel>

              <Panel
                title="Incident history"
                headerRight={
                  <span className="text-xs text-zinc-500">Last 30 days</span>
                }
                icon={
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.75"
                    className="h-4 w-4 text-zinc-400"
                    aria-hidden="true"
                  >
                    <circle cx="12" cy="12" r="9" />
                    <path d="M12 7v5l3 2" />
                  </svg>
                }
                footer={
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span>{onlinePct}% uptime across monitored endpoints</span>
                    <span className="text-[#F5B700]">Telegram log synced</span>
                  </div>
                }
              >
                <IncidentList incidents={incidents} />
              </Panel>
            </div>

            {/* Telegram Alerts */}
            <TelegramCard />

            {/* Email Compose Panel */}
            <Panel
              title="Write an email (works even when Outlook is down)"
              subtitle="Draft with AI and dispatch immediately through your failover SMTP route."
              icon={
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5B700] text-zinc-950">
                  <RelayMailIcon className="h-4 w-4" />
                </div>
              }
              headerRight={
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-3 py-1 text-xs text-zinc-300">
                  <svg
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    className="h-3.5 w-3.5 text-[#F5B700]"
                    aria-hidden="true"
                  >
                    <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z" />
                  </svg>
                  <span>Backup relay ready</span>
                </span>
              }
            >
              <ComposePanel />
            </Panel>

            <p className="pb-2 text-center text-xs text-zinc-500 sm:text-left">
              Services are checked every minute and this page refreshes every 30
              seconds. A check confirms a service responds, not that every
              feature works.
            </p>
          </>
        )}
      </div>
    </div>
  );
}
