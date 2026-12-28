import { config } from '../config/config.js';
import { httpClient, HttpError } from '../utils/httpClient.js';
import { AppError } from '../utils/AppError.js';

const BREVO_SEND_URL = config.BREVO_SEND_URL;

const buildSender = (senderName) => ({
  email: config.EMAIL_FROM_EMAIL,
  name: senderName ? `${senderName} via ${config.EMAIL_FROM_NAME}` : config.EMAIL_FROM_NAME,
});

export const sendWithBrevo = async ({ to, subject, html, text, replyTo, senderName }) => {
  try {
    const data = await httpClient.post(
      BREVO_SEND_URL,
      {
        sender: buildSender(senderName),
        to: [{ email: to }],
        ...(replyTo && { replyTo: { email: replyTo } }),
        subject,
        htmlContent: html,
        textContent: text,
      },
      {
        headers: { 'api-key': config.BREVO_API_KEY },
        // Few retries: resending after a timeout can deliver a duplicate email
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