import { AppError } from './AppError.js';
import { retry } from './retry.js';

const RETRYABLE_STATUS = [408, 429, 500, 502, 503, 504];

export class HttpError extends AppError {
  constructor(message, statusCode, body) {
    super(message, statusCode);
    this.body = body;
  }
}

// Server ke temporary errors aur network/timeout failures par hi dobara try karo.
// 400, 401, 404 jaise errors retry karne se theek nahi hote.
const isRetryable = (error) =>
  error instanceof HttpError ? RETRYABLE_STATUS.includes(error.statusCode) : true;

const parseBody = async (response) => {
  const text = await response.text();
  try {
    return JSON.parse(text);
  } catch {
    return text;
  }
};

const request = async (
  url,
  { method = 'GET', headers = {}, body, timeoutMs = 10000, retries = 2 } = {}
) =>
  retry(
    async () => {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);

      try {
        const response = await fetch(url, {
          method,
          headers: { 'Content-Type': 'application/json', ...headers },
          body: body ? JSON.stringify(body) : undefined,
          signal: controller.signal,
        });

        const data = await parseBody(response);

        if (!response.ok) {
          throw new HttpError(`HTTP ${response.status} from ${url}`, response.status, data);
        }
        return data;
      } finally {
        clearTimeout(timer);
      }
    },
    { retries, shouldRetry: isRetryable }
  );

export const httpClient = {
  get: (url, options) => request(url, { ...options, method: 'GET' }),
  post: (url, body, options) => request(url, { ...options, method: 'POST', body }),
};