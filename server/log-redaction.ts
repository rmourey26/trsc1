/**
 * Log Redaction Middleware
 * 
 * Prevents sensitive data (tokens, passwords, PII) from being logged.
 * This middleware should be applied early in the request pipeline.
 */

import type { Request, Response, NextFunction } from 'express';

/**
 * Sensitive field patterns to redact from logs
 */
const SENSITIVE_PATTERNS = [
  /password/i,
  /token/i,
  /secret/i,
  /key/i,
  /authorization/i,
  /cookie/i,
  /session/i,
  /ssn/i,
  /social.?security/i,
  /credit.?card/i,
  /cvv/i,
  /pin/i,
];

/**
 * Check if a field name is sensitive
 */
function isSensitiveField(fieldName: string): boolean {
  return SENSITIVE_PATTERNS.some(pattern => pattern.test(fieldName));
}

/**
 * Redact sensitive data from an object
 */
export function redactSensitiveData(obj: any): any {
  if (!obj || typeof obj !== 'object') {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(item => redactSensitiveData(item));
  }

  const redacted: any = {};
  
  for (const [key, value] of Object.entries(obj)) {
    if (isSensitiveField(key)) {
      redacted[key] = '[REDACTED]';
    } else if (typeof value === 'object' && value !== null) {
      redacted[key] = redactSensitiveData(value);
    } else {
      redacted[key] = value;
    }
  }

  return redacted;
}

/**
 * Middleware to disable detailed response logging in production
 * This prevents PII and financial data from being logged
 */
export function logRedactionMiddleware(req: Request, res: Response, next: NextFunction) {
  const originalJson = res.json;

  res.json = function(data: any) {
    // In production, don't log response bodies
    if (process.env.NODE_ENV === 'production') {
      // Only log that a response was sent, not the content
      console.log(`[API] ${req.method} ${req.path} ${res.statusCode}`);
    } else {
      // In development, log redacted data
      const redactedData = redactSensitiveData(data);
      console.log(`[API] ${req.method} ${req.path} ${res.statusCode}:`, JSON.stringify(redactedData).substring(0, 200));
    }

    return originalJson.call(this, data);
  };

  next();
}

/**
 * Create a safe logger that redacts sensitive information
 */
export function createSafeLogger(prefix: string = '') {
  return {
    log: (message: string, data?: any) => {
      if (data) {
        const redacted = redactSensitiveData(data);
        console.log(`${prefix}${message}`, redacted);
      } else {
        console.log(`${prefix}${message}`);
      }
    },
    error: (message: string, error?: any) => {
      if (error) {
        // Redact error details but keep stack trace for debugging
        const safeError = error instanceof Error 
          ? { message: error.message, stack: error.stack }
          : redactSensitiveData(error);
        console.error(`${prefix}${message}`, safeError);
      } else {
        console.error(`${prefix}${message}`);
      }
    },
    warn: (message: string, data?: any) => {
      if (data) {
        const redacted = redactSensitiveData(data);
        console.warn(`${prefix}${message}`, redacted);
      } else {
        console.warn(`${prefix}${message}`);
      }
    },
  };
}
