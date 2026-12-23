import { generateWithGroq, isGroqConfigured } from '../providers/groq.provider.js';
import { AppError } from '../utils/AppError.js';
import { isStringWithin, isNonEmptyString } from '../utils/validators.js';
import { logger } from '../utils/logger.js';

const SYSTEM_PROMPT = ` You are the IT assistant of Outage Copilot. Your job is to explain an outage to a non-technical user in Hinglish (Hindi written in Roman script, mixed with English).

Rules:
- Write only 3 to 4 short lines.
- Line 1: what is down or slow.
- Line 2: the status of the other services (only those listed in the data).
- Last line: 1 or 2 simple, general suggestions, such as "try again after some time" or "use an alternate channel for urgent emails".
- Rely only on the data provided. Do not state a cause, an ETA, or words like "hack" or "attack".
- Do not claim that the mobile app, IMAP, or anything else is working unless the data says so explicitly.
- Do not use markdown, asterisks, or headings. Plain text only.`;

const buildContext = ({ incident, services }) => {
  const serviceLines = services
    .map((s) => `- ${s.name}: ${s.status}${s.lastError ? ` (${s.lastError})` : ''}`)
    .join('\n');

  return [
    `New incident: ${incident.serviceName} status "${incident.severity}" .`,
    incident.lastError ? `Error: ${incident.lastError}` : null,
    '',
    'Every monitored service :',
    serviceLines,
  ]
    .filter((line) => line !== null)
    .join('\n');
};

// if fails to generate summary, it will log the error and return the original message without AI summary
export const summarizeIncident = async ({ incident, services }) => {
  if (!isGroqConfigured()) return null;

  try {
    return await generateWithGroq({
      system: SYSTEM_PROMPT,
      prompt: buildContext({ incident, services }),
    });
  } catch (error) {
    logger.warn(`AI summary skipped: ${error.message}`);
    return null;
  }
};

const DRAFT_TONES = ['professional', 'friendly', 'formal'];
const DRAFT_LANGUAGES = ['English', 'Hinglish', 'Hindi'];
const MAX_SITUATION_LENGTH = 1000;

const DRAFT_SYSTEM_PROMPT = `You write short emails for people whose usual email service (such as Outlook) is temporarily unavailable.
Return ONLY a JSON object with exactly two string fields: "subject" and "body".

Rules:
- Write the email in the requested language and tone.
- Keep the body under 120 words, plain text, with a greeting and a sign-off.
- Use only the facts the user gave. Do not invent names, dates, times, promises, or reasons.
- If a detail is missing, use a neutral placeholder such as [name] instead of making one up.`;

const parseDraft = (raw) => {
  let parsed;
  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new AppError('AI returned an invalid draft, please try again', 502);
  }

  if (!isNonEmptyString(parsed.subject) || !isNonEmptyString(parsed.body)) {
    throw new AppError('AI returned an incomplete draft, please try again', 502);
  }

  return { subject: parsed.subject.trim(), body: parsed.body.trim() };
};

// Unlike summarizeIncident, this throws on failure because the user asked for it directly
export const draftEmail = async ({ situation, tone = 'professional', language = 'English' }) => {
  if (!isStringWithin(situation, MAX_SITUATION_LENGTH)) {
    throw new AppError(`situation is required (max ${MAX_SITUATION_LENGTH} characters)`, 400);
  }
  if (!DRAFT_TONES.includes(tone)) {
    throw new AppError(`tone must be one of: ${DRAFT_TONES.join(', ')}`, 400);
  }
  if (!DRAFT_LANGUAGES.includes(language)) {
    throw new AppError(`language must be one of: ${DRAFT_LANGUAGES.join(', ')}`, 400);
  }
  if (!isGroqConfigured()) throw new AppError('AI is not configured', 503);

  const raw = await generateWithGroq({
    system: DRAFT_SYSTEM_PROMPT,
    prompt: `Language: ${language}\nTone: ${tone}\nSituation: ${situation.trim()}`,
    maxTokens: 500,
    temperature: 0.5,
    timeoutMs: 15000,
    json: true,
  });

  return parseDraft(raw);
};