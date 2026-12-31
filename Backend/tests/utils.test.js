import { describe, expect, test } from '@jest/globals';
import {
  isNonEmptyString,
  isStringWithin,
  isValidEmail,
  toSafeDisplayName,
} from '../src/utils/validators.js';
import { formatDuration } from '../src/utils/formatters.js';
import { isPermanentFailure } from '../src/utils/queueErrors.js';

describe('validators', () => {
  test('validates email addresses after trimming whitespace', () => {
    expect(isValidEmail(' user@example.com ')).toBe(true);
    expect(isValidEmail('invalid-email')).toBe(false);
    expect(isValidEmail(null)).toBe(false);
  });

  test('checks non-empty strings and maximum lengths', () => {
    expect(isNonEmptyString('  value  ')).toBe(true);
    expect(isNonEmptyString('  ')).toBe(false);
    expect(isStringWithin('abc', 3)).toBe(true);
    expect(isStringWithin('abcd', 3)).toBe(false);
  });

  test('sanitizes and limits display names', () => {
    expect(toSafeDisplayName(' Alice\r\n<script> ')).toBe('Alice script');
    expect(toSafeDisplayName('Long name', 4)).toBe('Long');
  });
});

describe('formatDuration', () => {
  test('formats minute and hour boundaries', () => {
    expect(formatDuration(0)).toBe('1 min');
    expect(formatDuration(60_000)).toBe('1 min');
    expect(formatDuration(3_600_000)).toBe('1 hr');
    expect(formatDuration(5_460_000)).toBe('1 hr 31 min');
  });
});

describe('isPermanentFailure', () => {
  test('marks non-retryable client errors permanent but allows transient errors', () => {
    expect(isPermanentFailure({ statusCode: 400 })).toBe(true);
    expect(isPermanentFailure({ statusCode: 408 })).toBe(false);
    expect(isPermanentFailure({ statusCode: 429 })).toBe(false);
    expect(isPermanentFailure({ statusCode: 500 })).toBe(false);
  });
});
