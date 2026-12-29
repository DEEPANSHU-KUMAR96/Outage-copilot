import { useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { usePolling } from '../../../hooks/usePolling';
import { POLL_INTERVAL_MS, LIVE_POLL_INTERVAL_MS } from '../../../constants/status';
import {
  fetchDashboard,
  selectServices,
  selectIncidents,
  selectOpenIncidents,
  selectHasLoaded,
  selectStatusError,
} from '../state/statusSlice';

const buildStats = (services, openIncidents) => {
  const timed = services.filter((service) => typeof service.responseTimeMs === 'number');
  const totalMs = timed.reduce((sum, service) => sum + service.responseTimeMs, 0);
  const lastChecked = services.reduce(
    (latest, service) =>
      service.lastCheckedAt && (!latest || service.lastCheckedAt > latest) ? service.lastCheckedAt : latest,
    null
  );

  return {
    total: services.length,
    up: services.filter((service) => service.status === 'up').length,
    openIncidents: openIncidents.length,
    averageMs: timed.length ? Math.round(totalMs / timed.length) : null,
    lastChecked,
  };
};

export const useStatusDashboard = ({ isLive = false } = {}) => {
  const dispatch = useDispatch();
  const refresh = useCallback(() => dispatch(fetchDashboard()), [dispatch]);

  usePolling(refresh, isLive ? LIVE_POLL_INTERVAL_MS : POLL_INTERVAL_MS);

  const services = useSelector(selectServices);
  const incidents = useSelector(selectIncidents);
  const openIncidents = useSelector(selectOpenIncidents);
  const stats = useMemo(() => buildStats(services, openIncidents), [services, openIncidents]);

  return {
    services,
    incidents,
    openIncidents,
    stats,
    hasLoaded: useSelector(selectHasLoaded),
    error: useSelector(selectStatusError),
  };
};