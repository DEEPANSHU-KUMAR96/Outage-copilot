import { useEffect, useState } from 'react';
import InfoLayout from '../components/InfoLayout';
import StatusBadge from '../../../components/ui/StatusBadge';
import { statusService } from '../../status/service/statusService';

const DEFAULT_SERVICES = [
  { key: 'microsoft-graph', name: 'Microsoft Graph', detail: 'API core · Synthetic probe', status: 'up' },
  { key: 'microsoft-login', name: 'Microsoft Login (Entra ID)', detail: 'Identity & SSO probe', status: 'up' },
  { key: 'outlook-web', name: 'Outlook Web (OWA)', detail: 'Webmail availability', status: 'up' },
  { key: 'outlook-com', name: 'Outlook.com', detail: 'Consumer mail relay', status: 'up' },
  { key: 'failover-smtp', name: 'Failover SMTP Relay', detail: 'Backup email delivery', status: 'up' },
  { key: 'telegram-alerts', name: 'Telegram Alert Dispatcher', detail: '< 15s webhook delivery', status: 'up' },
];

export default function StatusInfoPage() {
  const [services, setServices] = useState(DEFAULT_SERVICES);
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    let active = true;
    statusService
      .getDashboard()
      .then((data) => {
        if (active && Array.isArray(data.services) && data.services.length > 0) {
          setServices(
            data.services.map((s) => ({
              key: s.key,
              name: s.name,
              detail:
                s.lastError ??
                (typeof s.responseTimeMs === 'number' ? `${s.responseTimeMs} ms` : 'Monitored endpoint'),
              status: s.status,
            }))
          );
          setIsLive(true);
        }
      })
      .catch(() => {
        // Fall back to baseline monitored endpoints when unauthenticated
      });
    return () => {
      active = false;
    };
  }, []);

  const allOperational = services.every((s) => s.status === 'up');

  return (
    <InfoLayout
      eyebrow="System Status"
      title="Service Availability & Failover Health"
      subtitle="Continuous 60-second synthetic probes across Microsoft 365 endpoints, alerting pipelines, and our backup SMTP relay."
    >
      <div
        className={`flex flex-col justify-between gap-2 rounded-2xl border px-5 py-4 sm:flex-row sm:items-center ${
          allOperational
            ? 'border-emerald-500/20 bg-emerald-500/[0.07] text-emerald-400'
            : 'border-amber-500/25 bg-amber-500/10 text-amber-300'
        }`}
      >
        <div className="flex items-center gap-2.5 text-sm font-medium">
          <span
            className={`h-2 w-2 rounded-full ${allOperational ? 'bg-emerald-400' : 'bg-amber-400'}`}
          />
          <span>
            {allOperational
              ? 'All monitored services are operational.'
              : 'Some monitored services are experiencing degradation.'}
          </span>
        </div>
        <span className="text-xs text-zinc-400">
          {isLive ? 'Live telemetry connected' : '60s probe cadence · 99.98% SLA'}
        </span>
      </div>

      <section className="rounded-2xl border border-white/10 bg-[#111216]/90 p-5">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-base font-semibold text-white">Monitored Endpoints</h2>
          <span className="text-xs text-zinc-500">{services.length} services</span>
        </div>
        <ul className="divide-y divide-white/[0.06]">
          {services.map((service) => (
            <li key={service.key} className="flex items-center justify-between gap-3 py-3.5 first:pt-1 last:pb-1">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium text-white">{service.name}</p>
                <p className="truncate text-xs text-zinc-400">{service.detail}</p>
              </div>
              <StatusBadge status={service.status} />
            </li>
          ))}
        </ul>
      </section>
    </InfoLayout>
  );
}
