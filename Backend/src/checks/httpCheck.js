import { fetchWithTimeout } from '../utils/fetchWithTimeout.js';
import { SERVICE_STATUS } from '../constants/statuses.js';

const SLOW_RESPONSE_MS = 3000;

export const httpCheck = async (url, { timeoutMs = 8000, slowMs = SLOW_RESPONSE_MS } = {}) => {
  const startedAt = Date.now();

  try {
    const response = await fetchWithTimeout(url, { redirect: 'manual', timeoutMs });
    await response.body?.cancel(); // Cancel the body to avoid reading the entire response if not needed

    const responseTimeMs = Date.now() - startedAt;

    if (response.status >= 500) {
      return { status: SERVICE_STATUS.DOWN, responseTimeMs, error: `HTTP ${response.status}` };
    }
    if (responseTimeMs > slowMs) {
      return { status: SERVICE_STATUS.DEGRADED, responseTimeMs, error: 'Slow response' };
    }
    return { status: SERVICE_STATUS.UP, responseTimeMs, error: null };
  } catch (error) {
    return {
      status: SERVICE_STATUS.DOWN,
      responseTimeMs: Date.now() - startedAt,
      error: error.name === 'AbortError' ? 'Timeout' : error.message,
    };
  }
};