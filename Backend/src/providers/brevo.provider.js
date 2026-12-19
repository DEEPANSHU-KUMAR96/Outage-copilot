import { config } from '../config/config.js';
import { httpClient, HttpError } from '../utils/httpClient.js';
import { AppError } from '../utils/AppError.js';

const BREVO_SEND_URL = 'https://api.brevo.com/v3/smtp/email';

export const sendWithBrevo = async ({ to, subject, html, text }) => {
  try {
    const data = await httpClient.post(
      BREVO_SEND_URL,
      {
        sender: { email: config.EMAIL_FROM_EMAIL, name: config.EMAIL_FROM_NAME },
        to: [{ email: to }],
        subject,
        htmlContent: html,
        textContent: text,
      },
      {
        headers: { 'api-key': config.BREVO_API_KEY },
        // Set retries to 1 to avoid multiple charges for the same email in case of transient errors
        retries: 1,
      }
    );

    return { provider: 'brevo', messageId: data.messageId };
  } catch (error) {
    if (error instanceof HttpError) {
      const reason = error.body?.message || error.message;
      throw new AppError(`Brevo failed: ${reason}`, error.statusCode);
    }
    throw error;
  }
};