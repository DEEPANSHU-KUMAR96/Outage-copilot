import { config } from '../config/config.js';
import { httpClient, HttpError } from '../utils/httpClient.js';
import { AppError } from '../utils/AppError.js';

const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';

export const isGroqConfigured = () => Boolean(config.GROQ_API_KEY && config.GROQ_MODEL);

export const generateWithGroq = async ({
  system,
  prompt,
  maxTokens = 300,
  temperature = 0.3,
  timeoutMs = 8000,
  json = false,
}) => {
  try {
    const data = await httpClient.post(
      GROQ_URL,
      {
        model: config.GROQ_MODEL,
        messages: [
          { role: 'system', content: system },
          { role: 'user', content: prompt },
        ],
        max_tokens: maxTokens,
        temperature,
        ...(json && { response_format: { type: 'json_object' } }),
      },
      {
        headers: { Authorization: `Bearer ${config.GROQ_API_KEY}` },
        timeoutMs,
        retries: 0, // Alerts must not be delayed, so no retries
      }
    );

    const text = data.choices?.[0]?.message?.content?.trim();
    if (!text) throw new AppError('Groq returned an empty response', 502);
    return text;
  } catch (error) {
    if (error instanceof HttpError) {
      const reason = error.body?.error?.message || error.message;
      throw new AppError(`Groq failed: ${reason}`, error.statusCode);
    }
    throw error;
  }
};