export const DRAFT_TONES = ['professional', 'friendly', 'formal'];
export const DRAFT_LANGUAGES = ['English', 'Hinglish', 'Hindi'];
export const MAX_SITUATION_LENGTH = 1000;

export const JOB_POLL_INTERVAL_MS = 3000;
export const TERMINAL_JOB_STATES = ['completed', 'failed'];

export const JOB_STATE_VIEW = {
  waiting: { label: 'Queued, sending shortly...', color: 'text-gray-600' },
  active: { label: 'Sending...', color: 'text-gray-600' },
  delayed: { label: 'Could not send yet, retrying automatically...', color: 'text-amber-700' },
  completed: { label: 'Email sent', color: 'text-green-700' },
  failed: { label: 'Email failed', color: 'text-red-700' },
};

export const UNKNOWN_JOB_VIEW = { label: 'Checking status...', color: 'text-gray-600' };