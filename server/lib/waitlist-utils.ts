import rateLimit from 'express-rate-limit';

/**
 * Normalize email by trimming and converting to lowercase
 */
export function normalizeEmail(email: string): string {
  return email.toLowerCase().trim();
}

/**
 * Create rate limiter for waitlist endpoint
 * Limit: 60 requests per hour per IP
 */
export function createRateLimiter() {
  return rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 60, // 60 requests per hour per IP
    message: {
      success: false,
      message: 'Too many requests from this IP, please try again later.',
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: false,
  });
}

/**
 * Enforce a minimum delay before responding
 * Helps prevent timing attacks and makes the endpoint feel more deliberate
 */
export async function enforceMinDelay(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * Validate honeypot field
 * Honeypot should be empty (not filled by bots)
 */
export function validateHoneypot(value: any): boolean {
  // Honeypot field should be empty or undefined
  return !value || value === '';
}
