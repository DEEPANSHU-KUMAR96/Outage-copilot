import { MONITORED_SERVICES, CONTROL_URL } from '../config/services.js';
import { httpCheck } from '../checks/httpCheck.js';
import { ServiceStatus } from '../models/ServiceStatus.js';
import { Incident } from '../models/incident.js';
import { SERVICE_STATUS, INCIDENT_STATUS } from '../constants/statuses.js';
import { logger } from '../utils/logger.js';

const FAILURES_BEFORE_INCIDENT = 2;

const saveServiceStatus = async (target, result) => {
  const previous = await ServiceStatus.findOne({ key: target.key });
  const isHealthy = result.status === SERVICE_STATUS.UP;
  const now = new Date();
  const statusChanged = !previous || previous.status !== result.status;

  return ServiceStatus.findOneAndUpdate(
    { key: target.key },
    {
      $set: {
        name: target.name,
        url: target.url,
        status: result.status,
        responseTimeMs: result.responseTimeMs,
        lastError: result.error,
        consecutiveFailures: isHealthy ? 0 : (previous?.consecutiveFailures ?? 0) + 1,
        lastCheckedAt: now,
        ...(statusChanged && { statusChangedAt: now }),
      },
    },
    { upsert: true, returnDocument: 'after' }
  );
};

// Sync incidents based on the service status and previous incidents
const syncIncident = async (service) => {
  const openIncident = await Incident.findOne({
    serviceKey: service.key,
    status: INCIDENT_STATUS.OPEN,
  });

  if (service.status === SERVICE_STATUS.UP) {
    if (!openIncident) return null;

    openIncident.status = INCIDENT_STATUS.RESOLVED;
    openIncident.resolvedAt = new Date();
    await openIncident.save();
    return { type: 'resolved', service, incident: openIncident };
  }

  if (service.consecutiveFailures < FAILURES_BEFORE_INCIDENT || openIncident) return null;

  const incident = await Incident.create({
    serviceKey: service.key,
    serviceName: service.name,
    severity: service.status,
    lastError: service.lastError,
  });
  return { type: 'opened', service, incident };
};

const checkService = async (target) => {
  const result = await httpCheck(target.url);
  const service = await saveServiceStatus(target, result);
  return syncIncident(service);
};

export const checkAllServices = async () => {
  const control = await httpCheck(CONTROL_URL);
  if (control.status === SERVICE_STATUS.DOWN) {
    logger.warn('Internet connectivity check failed, skipping this cycle');
    return [];
  }

  const events = await Promise.all(MONITORED_SERVICES.map(checkService));
  return events.filter(Boolean);
};

export const getAllStatuses = () => ServiceStatus.find().sort({ name: 1 });

export const getRecentIncidents = (limit = 20) =>
  Incident.find().sort({ startedAt: -1 }).limit(limit);