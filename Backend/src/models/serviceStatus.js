import mongoose from 'mongoose';
import { SERVICE_STATUS } from '../constants/statuses.js';

const serviceStatusSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    url: { type: String, required: true },
    status: { type: String, enum: Object.values(SERVICE_STATUS), required: true },
    responseTimeMs: { type: Number, default: 0 },
    lastError: { type: String, default: null },
    consecutiveFailures: { type: Number, default: 0 },
    lastCheckedAt: { type: Date },
    statusChangedAt: { type: Date },
  },
  { timestamps: true }
);

export const ServiceStatus = mongoose.model('ServiceStatus', serviceStatusSchema);