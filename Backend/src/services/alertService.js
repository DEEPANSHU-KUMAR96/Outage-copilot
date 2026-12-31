import { config } from '../config/config.js';
import { isTelegramConfigured } from '../providers/telegram.provider.js';
import { alertQueue } from '../queues/alertQueue.js';
import { JOB_NAMES } from '../constants/queueNames.js';
import  User  from '../models/user.js';
import { summarizeIncident } from './aiService.js';
import { getAllStatuses } from './statusService.js';
import { SERVICE_STATUS } from '../constants/statuses.js';
import { sendTelegramMessage } from '../providers/telegram.provider.js';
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

// AI summary is added only for newly opened incidents
const addAiSummary = async (message, event) => {
  if (event.type !== 'opened') return message;

  const services = await getAllStatuses();
  const summary = await summarizeIncident({ incident: event.incident, services });

  return summary ? `${message}\n\n🤖 ${summary}` : message;
};

// Everyone who connected Telegram, plus the fixed chat IDs from the environment
const getAlertChatIds = async () => {
  const users = await User.find({ telegramChatId: { $type: 'string' } })
    .select('telegramChatId')
    .lean();

  return [...new Set([...config.TELEGRAM_CHAT_IDS, ...users.map((user) => user.telegramChatId)])];
};

// Adds one job per chat. The job id makes the same alert impossible to queue twice.
export const queueTelegramAlert = async (message, alertKey) => {
  const chatIds = await getAlertChatIds();
  if (chatIds.length === 0) return 0;

  await alertQueue.addBulk(
    chatIds.map((chatId) => ({
      name: JOB_NAMES.SEND_ALERT,
      data: { chatId, message },
      opts: { jobId: `${alertKey}-${chatId}` }, // BullMQ ids cannot contain ":"
    }))
  );
  return chatIds.length;
};

export const sendIncidentAlerts = async (events) => {
  if (events.length === 0) return;

  if (!isTelegramConfigured()) {
    logger.warn('Telegram not configured, skipping alerts');
    return;
  }

  for (const event of events) {
    const message = await addAiSummary(buildMessage(event), event);
    const recipients = await queueTelegramAlert(message, `incident-${event.incident.id}-${event.type}`);

    logger.info(`Alert queued for ${event.type}: ${event.incident.serviceName} (${recipients} recipient(s))`);
  }
};

// Called by the worker. Throws on failure so the queue can retry.
export const deliverAlert = ({ chatId, message }) => sendTelegramMessage(chatId, message);