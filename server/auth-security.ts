/**
 * Authentication Security
 * 
 * - Password strength validation
 * - Account lockout after failed login attempts
 * - Password policy enforcement
 */

import { z } from "zod";
import { auditLogger, AuditEventType, AuditSeverity, logSecurityThreat } from "./audit-log";
import { db } from "./db";
import {
  accountLockouts,
  failedLoginAttempts,
  type InsertAccountLockout,
  type InsertFailedLoginAttempt,
} from "@shared/schema";
import { eq, and, gte, count, desc, sql, lt } from "drizzle-orm";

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
export async function isAccountLocked(email: string): Promise<boolean> {
  try {
    const normalizedEmail = email.toLowerCase();
    const now = new Date();
    
    // First, clean up expired lockouts
    await db
      .delete(accountLockouts)
      .where(and(
        eq(accountLockouts.email, normalizedEmail),
        lt(accountLockouts.lockedUntil, now)
      ));
    
    // Check for active lockout
    const lockout = await db
      .select()
      .from(accountLockouts)
      .where(eq(accountLockouts.email, normalizedEmail))
      .limit(1);
    
    return lockout.length > 0;
  } catch (error) {
    console.error('[AUTH-SECURITY] Error checking account lock:', error);
    return false; // Safe default - don't lock user out on error
  }
}

/**
 * Get time remaining for account lockout
 */
export async function getLockoutTimeRemaining(email: string): Promise<number> {
  try {
    const normalizedEmail = email.toLowerCase();
    
    const lockout = await db
      .select()
      .from(accountLockouts)
      .where(eq(accountLockouts.email, normalizedEmail))
      .limit(1);
    
    if (lockout.length === 0) return 0;
    
    const remaining = lockout[0].lockedUntil.getTime() - Date.now();
    return remaining > 0 ? remaining : 0;
  } catch (error) {
    console.error('[AUTH-SECURITY] Error getting lockout time:', error);
    return 0;
  }
}

/**
 * Record a failed login attempt
 */
export async function recordFailedLogin(email: string, ipAddress: string, req: any): Promise<boolean> {
  try {
    const normalizedEmail = email.toLowerCase();
    const now = new Date();
    const windowStart = new Date(Date.now() - LOCKOUT_POLICY.attemptWindow);
    
    // Insert failed attempt
    await db.insert(failedLoginAttempts).values({
      email: normalizedEmail,
      ipAddress,
      userAgent: req.headers?.['user-agent'] || null,
    });
    
    // Clean up old attempts outside the window
    await db
      .delete(failedLoginAttempts)
      .where(and(
        eq(failedLoginAttempts.email, normalizedEmail),
        lt(failedLoginAttempts.attemptedAt, windowStart)
      ));
    
    // Count recent attempts
    const attemptCountResult = await db
      .select({ count: count() })
      .from(failedLoginAttempts)
      .where(and(
        eq(failedLoginAttempts.email, normalizedEmail),
        gte(failedLoginAttempts.attemptedAt, windowStart)
      ));
    
    const attemptCount = attemptCountResult[0]?.count || 0;
    
    // Log security event
    auditLogger.log({
      eventType: AuditEventType.LOGIN_FAILED,
      severity: AuditSeverity.WARNING,
      ipAddress,
      userAgent: req.headers?.['user-agent'],
      details: {
        email: normalizedEmail,
        attemptCount,
      },
      success: false,
    });
    
    // Check if should lock account
    if (attemptCount >= LOCKOUT_POLICY.maxAttempts) {
      const lockedUntil = new Date(Date.now() + LOCKOUT_POLICY.lockoutDuration);
      
      // Insert or update lockout
      const existingLockout = await db
        .select()
        .from(accountLockouts)
        .where(eq(accountLockouts.email, normalizedEmail))
        .limit(1);
      
      if (existingLockout.length > 0) {
        await db
          .update(accountLockouts)
          .set({
            lockedUntil,
            failedAttempts: attemptCount,
            lastAttemptIp: ipAddress,
            updatedAt: now,
          })
          .where(eq(accountLockouts.email, normalizedEmail));
      } else {
        await db.insert(accountLockouts).values({
          email: normalizedEmail,
          lockedUntil,
          failedAttempts: attemptCount,
          lastAttemptIp: ipAddress,
        });
      }
      
      // Log critical security event
      auditLogger.log({
        eventType: AuditEventType.SUSPICIOUS_ACTIVITY,
        severity: AuditSeverity.CRITICAL,
        ipAddress,
        userAgent: req.headers?.['user-agent'],
        details: {
          email: normalizedEmail,
          reason: 'Account locked due to too many failed login attempts',
          attemptCount,
          lockedUntil: lockedUntil.toISOString(),
        },
        success: false,
      });
      
      return true; // Account is now locked
    }
    
    return false; // Account not locked yet
  } catch (error) {
    console.error('[AUTH-SECURITY] Error recording failed login:', error);
    return false; // Safe default
  }
}

/**
 * Clear failed login attempts on successful login
 */
export async function clearFailedAttempts(email: string): Promise<void> {
  try {
    const normalizedEmail = email.toLowerCase();
    
    await Promise.all([
      db.delete(failedLoginAttempts).where(eq(failedLoginAttempts.email, normalizedEmail)),
      db.delete(accountLockouts).where(eq(accountLockouts.email, normalizedEmail)),
    ]);
  } catch (error) {
    console.error('[AUTH-SECURITY] Error clearing failed attempts:', error);
  }
}

/**
 * Get failed login attempt count
 */
export async function getFailedAttemptCount(email: string): Promise<number> {
  try {
    const normalizedEmail = email.toLowerCase();
    const windowStart = new Date(Date.now() - LOCKOUT_POLICY.attemptWindow);
    
    const result = await db
      .select({ count: count() })
      .from(failedLoginAttempts)
      .where(and(
        eq(failedLoginAttempts.email, normalizedEmail),
        gte(failedLoginAttempts.attemptedAt, windowStart)
      ));
    
    return result[0]?.count || 0;
  } catch (error) {
    console.error('[AUTH-SECURITY] Error getting failed attempt count:', error);
    return 0;
  }
}

/**
 * Get remaining login attempts before lockout
 */
export async function getRemainingAttempts(email: string): Promise<number> {
  const failedCount = await getFailedAttemptCount(email);
  return Math.max(0, LOCKOUT_POLICY.maxAttempts - failedCount);
}

/**
 * Manual unlock (for admin use)
 */
export async function unlockAccount(email: string): Promise<void> {
  try {
    const normalizedEmail = email.toLowerCase();
    
    await Promise.all([
      db.delete(accountLockouts).where(eq(accountLockouts.email, normalizedEmail)),
      db.delete(failedLoginAttempts).where(eq(failedLoginAttempts.email, normalizedEmail)),
    ]);
    
    console.log(`[AUTH-SECURITY] Account manually unlocked: ${normalizedEmail}`);
  } catch (error) {
    console.error('[AUTH-SECURITY] Error unlocking account:', error);
  }
}

/**
 * Get security statistics (for monitoring)
 */
export async function getSecurityStats(): Promise<{
  totalLockedAccounts: number;
  totalFailedAttempts: number;
  mostTargetedEmails: Array<{ email: string; attempts: number }>;
}> {
  try {
    const now = new Date();
    const windowStart = new Date(Date.now() - LOCKOUT_POLICY.attemptWindow);
    
    // Count locked accounts (clean up expired ones first)
    await db.delete(accountLockouts).where(lt(accountLockouts.lockedUntil, now));
    
    const lockedAccountsResult = await db
      .select({ count: count() })
      .from(accountLockouts);
    
    // Count total recent failed attempts
    const totalAttemptsResult = await db
      .select({ count: count() })
      .from(failedLoginAttempts)
      .where(gte(failedLoginAttempts.attemptedAt, windowStart));
    
    // Get most targeted emails
    const targetedEmailsResult = await db
      .select({
        email: failedLoginAttempts.email,
        attempts: count(),
      })
      .from(failedLoginAttempts)
      .where(gte(failedLoginAttempts.attemptedAt, windowStart))
      .groupBy(failedLoginAttempts.email)
      .orderBy(desc(count()))
      .limit(10);
    
    return {
      totalLockedAccounts: lockedAccountsResult[0]?.count || 0,
      totalFailedAttempts: totalAttemptsResult[0]?.count || 0,
      mostTargetedEmails: targetedEmailsResult.map(row => ({
        email: row.email,
        attempts: row.attempts,
      })),
    };
  } catch (error) {
    console.error('[AUTH-SECURITY] Error getting security stats:', error);
    return {
      totalLockedAccounts: 0,
      totalFailedAttempts: 0,
      mostTargetedEmails: [],
    };
  }
}
