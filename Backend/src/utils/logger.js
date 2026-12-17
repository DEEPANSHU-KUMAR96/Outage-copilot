const createLog = (level, output) => (message, ...extra) =>
  output(`[${new Date().toISOString()}] ${level.toUpperCase()}: ${message}`, ...extra);

export const logger = {
  info: createLog('info', console.log),
  warn: createLog('warn', console.warn),
  error: createLog('error', console.error),
};