export const DRAFT_TONES = ['professional', 'friendly', 'formal'];
export const DRAFT_LANGUAGES = ['English', 'Hinglish', 'Hindi'];
export const MAX_SITUATION_LENGTH = 1000;

export const JOB_POLL_INTERVAL_MS = 3000;
export const TERMINAL_JOB_STATES = ['completed', 'failed'];

export const JOB_STATE_VIEW = {
  waiting: { label: 'Queued, sending shortly...', color: 'text-zinc-300', dot: 'bg-zinc-400' },
  active: { label: 'Sending...', color: 'text-amber-300', dot: 'bg-amber-400' },
  delayed: { label: 'Retrying automatically...', color: 'text-amber-400', dot: 'bg-amber-400' },
  completed: { label: 'Email sent', color: 'text-emerald-400', dot: 'bg-emerald-400' },
  failed: { label: 'Email failed', color: 'text-red-400', dot: 'bg-red-400' },
};

export const UNKNOWN_JOB_VIEW = { label: 'Checking status...', color: 'text-zinc-400', dot: 'bg-zinc-400' };
