/**
 * Authentication Security
 * 
 * - Password strength validation
 * - Account lockout after failed login attempts
 * - Password policy enforcement
 */

import { z } from "zod";
import { auditLogger, AuditEventType, AuditSeverity, logSecurityThreat } from "./audit-log";

// Password Policy Configuration
export const PASSWORD_POLICY = {
  minLength: 8,
  requireUppercase: true,
  requireLowercase: true,
  requireNumbers: true,
  requireSpecialChars: false, // Optional for better UX
  maxLength: 128,
};

// Account Lockout Configuration
export const LOCKOUT_POLICY = {
  maxAttempts: 5,
  lockoutDuration: 15 * 60 * 1000, // 15 minutes in milliseconds
  attemptWindow: 15 * 60 * 1000, // Track attempts within 15 minutes
};

// In-memory store for failed login attempts
// In production, this should be stored in Redis or database
interface LoginAttempt {
  email: string;
  timestamp: number;
  ipAddress: string;
}

interface AccountLockout {
  email: string;
  lockedUntil: number;
  failedAttempts: number;
}

const failedAttempts: Map<string, LoginAttempt[]> = new Map();
const accountLockouts: Map<string, AccountLockout> = new Map();

/**
 * Password strength validator using Zod
 */
export const passwordSchema = z.string()
  .min(PASSWORD_POLICY.minLength, `Password must be at least ${PASSWORD_POLICY.minLength} characters`)
  .max(PASSWORD_POLICY.maxLength, `Password must not exceed ${PASSWORD_POLICY.maxLength} characters`)
  .refine(
    (password) => !PASSWORD_POLICY.requireUppercase || /[A-Z]/.test(password),
    "Password must contain at least one uppercase letter"
  )
  .refine(
    (password) => !PASSWORD_POLICY.requireLowercase || /[a-z]/.test(password),
    "Password must contain at least one lowercase letter"
  )
  .refine(
    (password) => !PASSWORD_POLICY.requireNumbers || /[0-9]/.test(password),
    "Password must contain at least one number"
  )
  .refine(
    (password) => !PASSWORD_POLICY.requireSpecialChars || /[^A-Za-z0-9]/.test(password),
    "Password must contain at least one special character"
  );

/**
 * Validate password strength
 */
export function validatePassword(password: string): { 
  valid: boolean; 
  errors: string[];
  strength: 'weak' | 'medium' | 'strong';
} {
  const result = passwordSchema.safeParse(password);
  
  if (!result.success) {
    return {
      valid: false,
      errors: result.error.errors.map(e => e.message),
      strength: 'weak',
    };
  }

  // Calculate password strength
  let score = 0;
  if (password.length >= 12) score += 2;
  else if (password.length >= 10) score += 1;
  if (/[A-Z]/.test(password)) score += 1;
  if (/[a-z]/.test(password)) score += 1;
  if (/[0-9]/.test(password)) score += 1;
  if (/[^A-Za-z0-9]/.test(password)) score += 2;

  const strength = score >= 6 ? 'strong' : score >= 4 ? 'medium' : 'weak';

  return {
    valid: true,
    errors: [],
    strength,
  };
}

/**
 * Check if account is locked
 */
export function isAccountLocked(email: string): boolean {
  const lockout = accountLockouts.get(email.toLowerCase());
  
  if (!lockout) return false;
  
  // Check if lockout has expired
  if (Date.now() >= lockout.lockedUntil) {
    accountLockouts.delete(email.toLowerCase());
    failedAttempts.delete(email.toLowerCase());
    return false;
  }
  
  return true;
}

/**
 * Get time remaining for account lockout
 */
export function getLockoutTimeRemaining(email: string): number {
  const lockout = accountLockouts.get(email.toLowerCase());
  
  if (!lockout) return 0;
  
  const remaining = lockout.lockedUntil - Date.now();
  return remaining > 0 ? remaining : 0;
}

/**
 * Record a failed login attempt
 */
export function recordFailedLogin(email: string, ipAddress: string, req: any): boolean {
  const normalizedEmail = email.toLowerCase();
  const now = Date.now();
  
  // Get existing attempts
  let attempts = failedAttempts.get(normalizedEmail) || [];
  
  // Remove old attempts outside the window
  attempts = attempts.filter(
    attempt => now - attempt.timestamp < LOCKOUT_POLICY.attemptWindow
  );
  
  // Add new attempt
  attempts.push({
    email: normalizedEmail,
    timestamp: now,
    ipAddress,
  });
  
  failedAttempts.set(normalizedEmail, attempts);
  
  // Log security event
  auditLogger.log({
    eventType: AuditEventType.LOGIN_FAILED,
    severity: AuditSeverity.WARNING,
    ipAddress,
    userAgent: req.headers?.['user-agent'],
    details: {
      email: normalizedEmail,
      attemptCount: attempts.length,
    },
    success: false,
  });
  
  // Check if should lock account
  if (attempts.length >= LOCKOUT_POLICY.maxAttempts) {
    const lockedUntil = now + LOCKOUT_POLICY.lockoutDuration;
    
    accountLockouts.set(normalizedEmail, {
      email: normalizedEmail,
      lockedUntil,
      failedAttempts: attempts.length,
    });
    
    // Log critical security event
    auditLogger.log({
      eventType: AuditEventType.SUSPICIOUS_ACTIVITY,
      severity: AuditSeverity.CRITICAL,
      ipAddress,
      userAgent: req.headers?.['user-agent'],
      details: {
        email: normalizedEmail,
        reason: 'Account locked due to too many failed login attempts',
        attemptCount: attempts.length,
        lockedUntil: new Date(lockedUntil).toISOString(),
      },
      success: false,
    });
    
    return true; // Account is now locked
  }
  
  return false; // Account not locked yet
}

/**
 * Clear failed login attempts on successful login
 */
export function clearFailedAttempts(email: string): void {
  const normalizedEmail = email.toLowerCase();
  failedAttempts.delete(normalizedEmail);
  accountLockouts.delete(normalizedEmail);
}

/**
 * Get failed login attempt count
 */
export function getFailedAttemptCount(email: string): number {
  const normalizedEmail = email.toLowerCase();
  const attempts = failedAttempts.get(normalizedEmail) || [];
  const now = Date.now();
  
  // Filter to recent attempts only
  const recentAttempts = attempts.filter(
    attempt => now - attempt.timestamp < LOCKOUT_POLICY.attemptWindow
  );
  
  return recentAttempts.length;
}

/**
 * Get remaining login attempts before lockout
 */
export function getRemainingAttempts(email: string): number {
  const failedCount = getFailedAttemptCount(email);
  return Math.max(0, LOCKOUT_POLICY.maxAttempts - failedCount);
}

/**
 * Manual unlock (for admin use)
 */
export function unlockAccount(email: string): void {
  const normalizedEmail = email.toLowerCase();
  accountLockouts.delete(normalizedEmail);
  failedAttempts.delete(normalizedEmail);
  
  console.log(`[AUTH-SECURITY] Account manually unlocked: ${normalizedEmail}`);
}

/**
 * Get security statistics (for monitoring)
 */
export function getSecurityStats(): {
  totalLockedAccounts: number;
  totalFailedAttempts: number;
  mostTargetedEmails: Array<{ email: string; attempts: number }>;
} {
  const stats = {
    totalLockedAccounts: accountLockouts.size,
    totalFailedAttempts: 0,
    mostTargetedEmails: [] as Array<{ email: string; attempts: number }>,
  };
  
  // Calculate total failed attempts
  const emailAttempts = new Map<string, number>();
  
  failedAttempts.forEach((attempts, email) => {
    const now = Date.now();
    const recentAttempts = attempts.filter(
      attempt => now - attempt.timestamp < LOCKOUT_POLICY.attemptWindow
    );
    
    if (recentAttempts.length > 0) {
      emailAttempts.set(email, recentAttempts.length);
      stats.totalFailedAttempts += recentAttempts.length;
    }
  });
  
  // Get most targeted emails
  stats.mostTargetedEmails = Array.from(emailAttempts.entries())
    .map(([email, attempts]) => ({ email, attempts }))
    .sort((a, b) => b.attempts - a.attempts)
    .slice(0, 10);
  
  return stats;
}
