import { useAuth } from '../../auth/hook/useAuth';
import { useStatusDashboard } from '../hook/useStatusDashboard';
import Button from '../../../components/ui/Button';
import Panel from '../../../components/ui/Panel';
import StatCard from '../../../components/ui/StatCard';
import AlertBanner from '../components/AlertBanner';
import ServiceList from '../components/ServiceList';
import IncidentList from '../components/IncidentList';
import ComposePanel from '../../emails/components/ComposePanel';
import { formatTimeAgo } from '../../../utils/formatters';

export default function DashboardPage() {
  const { user, logout } = useAuth();
  const { services, incidents, openIncidents, stats, hasLoaded, error } = useStatusDashboard();

  return (
    <div className="mx-auto max-w-5xl space-y-4 p-4 sm:p-6">
      <header className="flex items-center justify-between">
        <h1 className="text-xl font-semibold text-gray-900">Outage Copilot</h1>
        <div className="flex items-center gap-3 text-sm text-gray-600">
          <span>{user.name}</span>
          <Button variant="secondary" onClick={logout}>Log out</Button>
        </div>
      </header>

      {!hasLoaded && !error && <p className="text-sm text-gray-500">Loading status...</p>}
      {!hasLoaded && error && <p className="text-sm text-red-600">{error}</p>}

      {hasLoaded && (
        <>
          {error && (
            <p className="text-sm text-amber-700">
              Could not refresh, showing the last data we have.
            </p>
          )}

          <AlertBanner openIncidents={openIncidents} />

          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard label="Services up" value={`${stats.up} / ${stats.total}`} />
            <StatCard label="Open incidents" value={stats.openIncidents} />
            <StatCard
              label="Avg response"
              value={stats.averageMs !== null ? `${stats.averageMs} ms` : '-'}
            />
            <StatCard
              label="Last checked"
              value={stats.lastChecked ? formatTimeAgo(stats.lastChecked) : '-'}
            />
          </div>

          <div className="grid gap-4 lg:grid-cols-2">
            <Panel title="Services"><ServiceList services={services} /></Panel>
            <Panel title="Incident history"><IncidentList incidents={incidents} /></Panel>
          </div>

          <Panel title="Write an email (works even when Outlook is down)">
            <ComposePanel />
          </Panel>

          <p className="text-xs text-gray-400">
            Services are checked every minute and this page refreshes every 30 seconds.
            A check confirms a service responds, not that every feature works.
          </p>
        </>
      )}
    </div>
  );
}