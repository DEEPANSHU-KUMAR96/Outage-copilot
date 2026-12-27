import mongoose from 'mongoose';
import { SERVICE_STATUS, INCIDENT_STATUS } from '../constants/statuses.js';

const incidentSchema = new mongoose.Schema(
  {
    serviceKey: { type: String, required: true },
    serviceName: { type: String, required: true },
    severity: { type: String, enum: [SERVICE_STATUS.DOWN, SERVICE_STATUS.DEGRADED], required: true },
    status: { type: String, enum: Object.values(INCIDENT_STATUS), default: INCIDENT_STATUS.OPEN },
    resolution: { type: String, enum: ['recovered', 'monitor_removed'], default: null },
    startedAt: { type: Date, default: Date.now },
    resolvedAt: { type: Date, default: null },
    lastError: { type: String, default: null },
  },
  { timestamps: true }
);

incidentSchema.index(
  { serviceKey: 1 },
  { unique: true, partialFilterExpression: { status: INCIDENT_STATUS.OPEN } }
);

export const Incident = mongoose.model('Incident', incidentSchema);