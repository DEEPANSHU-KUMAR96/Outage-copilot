const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (value) =>
  typeof value === 'string' && EMAIL_REGEX.test(value.trim());

export const isNonEmptyString = (value) =>
  typeof value === 'string' && value.trim().length > 0;

export const isStringWithin = (value, maxLength) =>
  typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength;

// Display names go into email headers, so strip anything that could break them
export const toSafeDisplayName = (value, maxLength = 60) =>
  String(value ?? '')
    .replace(/[\r\n\t<>"]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLength);