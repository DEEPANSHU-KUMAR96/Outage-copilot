const TEMPORARY_CLIENT_ERRORS = [408, 429];

// A 4xx error (except timeout/rate limit) will fail again on retry, so stop early
export const isPermanentFailure = (error) =>
  error.statusCode >= 400 &&
  error.statusCode < 500 &&
  !TEMPORARY_CLIENT_ERRORS.includes(error.statusCode);