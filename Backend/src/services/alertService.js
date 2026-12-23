import { config } from '../config/config.js';
import { isTelegramConfigured, sendTelegramMessage } from '../providers/telegram.provider.js';
import { summarizeIncident } from './aiService.js';
import { getAllStatuses } from './statusService.js';
import { SERVICE_STATUS } from '../constants/statuses.js';
import { formatDuration, formatTimeIST } from '../utils/formatters.js';
import { logger } from '../utils/logger.js';

const SEVERITY_LABEL = {
  [SERVICE_STATUS.DOWN]: '🔴 DOWN',
  [SERVICE_STATUS.DEGRADED]: '🟠 DEGRADED',
};

const buildMessage = ({ type, incident }) => {
  if (type === 'opened') {
    return [
      `${SEVERITY_LABEL[incident.severity]}: ${incident.serviceName}`,
      incident.lastError ? `Reason: ${incident.lastError}` : null,
      `Since: ${formatTimeIST(incident.startedAt)}`,
    ]
      .filter(Boolean)
      .join('\n');
  }

  const downtime = formatDuration(incident.resolvedAt - incident.startedAt);
  return `✅ ${incident.serviceName} is back UP\nDowntime: ${downtime}`;
};

// if fails to generate summary, it will log the error and return the original message without AI summary
const addAiSummary = async (message, event) => {
  if (event.type !== 'opened') return message;

  const services = await getAllStatuses();
  const summary = await summarizeIncident({ incident: event.incident, services });

  return summary ? `${message}\n\n🤖 ${summary}` : message;
};

export const sendIncidentAlerts = async (events) => {
  if (events.length === 0) return;

  if (!isTelegramConfigured()) {
    logger.warn('Telegram not configured, skipping alerts');
    return;
  }

  for (const event of events) {
    const message = await addAiSummary(buildMessage(event), event);

    const results = await Promise.allSettled(
      config.TELEGRAM_CHAT_IDS.map((chatId) => sendTelegramMessage(chatId, message))
    );

    results
      .filter((result) => result.status === 'rejected')
      .forEach((result) => logger.error(result.reason.message));

    logger.info(`Alert processed for ${event.type}: ${event.incident.serviceName}`);
  }
};