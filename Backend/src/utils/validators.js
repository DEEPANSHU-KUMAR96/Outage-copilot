const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export const isValidEmail = (value) =>
  typeof value === 'string' && EMAIL_REGEX.test(value.trim());

export const isNonEmptyString = (value) =>
  typeof value === 'string' && value.trim().length > 0;

export const isStringWithin = (value, maxLength) =>
  typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength;