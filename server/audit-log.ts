/**
 * Security Audit Logging System
 * 
 * Tracks security-sensitive events for compliance and incident response:
 * - Authentication events (login, logout, failed attempts)
 * - Data access (exports, deletions)
 * - Account changes (profile updates, password changes)
 * - Billing events (subscription changes, payments)
 * - Admin actions (organization management, permissions)
 * - Security events (suspicious activity, rate limit hits)
 */

import { Response } from "express";
import { db } from "./db";
import { auditLogs, type InsertAuditLog } from "@shared/schema";
import { desc, eq, and, gte, lte, sql } from "drizzle-orm";

export enum AuditEventType {
  // Authentication
  LOGIN_SUCCESS = "auth.login.success",
  LOGIN_FAILED = "auth.login.failed",
  LOGOUT = "auth.logout",
  SESSION_EXPIRED = "auth.session.expired",
  
  // Data Protection (GDPR/CCPA)
  DATA_EXPORT = "data.export",
  DATA_DELETE = "data.delete",
  DATA_SUMMARY = "data.summary",
  
  // Account Management
  ACCOUNT_CREATED = "account.created",
  ACCOUNT_UPDATED = "account.updated",
  ACCOUNT_DELETED = "account.deleted",
  PASSWORD_CHANGED = "account.password.changed",
  EMAIL_CHANGED = "account.email.changed",
  
  // Billing & Subscription
  SUBSCRIPTION_CREATED = "billing.subscription.created",
  SUBSCRIPTION_UPDATED = "billing.subscription.updated",
  SUBSCRIPTION_CANCELLED = "billing.subscription.cancelled",
  PAYMENT_SUCCESS = "billing.payment.success",
  PAYMENT_FAILED = "billing.payment.failed",
  
  // Organization & Team
  ORG_CREATED = "org.created",
  ORG_UPDATED = "org.updated",
  ORG_DELETED = "org.deleted",
  MEMBER_INVITED = "org.member.invited",
  MEMBER_REMOVED = "org.member.removed",
  ROLE_CHANGED = "org.role.changed",
  
  // Banking & Connections
  BANK_CONNECTED = "banking.connected",
  BANK_DISCONNECTED = "banking.disconnected",
  BANK_SYNC = "banking.sync",
  
  // Security Events
  RATE_LIMIT_HIT = "security.rate_limit",
  SUSPICIOUS_ACTIVITY = "security.suspicious",
  UNAUTHORIZED_ACCESS = "security.unauthorized",
  CSRF_DETECTED = "security.csrf",
  XSS_ATTEMPT = "security.xss",
  SQL_INJECTION_ATTEMPT = "security.sql_injection",
}

export enum AuditSeverity {
  INFO = "info",
  WARNING = "warning",
  ERROR = "error",
  CRITICAL = "critical",
}

interface AuditLogEntry {
  timestamp: string;
  eventType: AuditEventType;
  severity: AuditSeverity;
  userId?: string;
  sessionId?: string;
  ipAddress?: string;
  userAgent?: string;
  resource?: string;
  action?: string;
  details?: Record<string, any>;
  success: boolean;
  errorMessage?: string;
}

class AuditLogger {
  /**
   * Log an audit event
   * Persists to database for compliance and incident response
   */
  async log(entry: Partial<AuditLogEntry> & { eventType: AuditEventType }): Promise<void> {
    const fullEntry: AuditLogEntry = {
      timestamp: new Date().toISOString(),
      severity: entry.severity || AuditSeverity.INFO,
      success: entry.success !== false,
      ...entry,
    };

    // Log to console based on severity (immediate feedback)
    const logMessage = this.formatLogMessage(fullEntry);
    switch (fullEntry.severity) {
      case AuditSeverity.CRITICAL:
      case AuditSeverity.ERROR:
        console.error(logMessage);
        break;
      case AuditSeverity.WARNING:
        console.warn(logMessage);
        break;
      default:
        console.log(logMessage);
    }

    // Persist to database asynchronously (don't block request)
    try {
      const insertData: InsertAuditLog = {
        userId: entry.userId || null,
        eventType: entry.eventType,
        severity: entry.severity || AuditSeverity.INFO,
        ipAddress: entry.ipAddress || null,
        userAgent: entry.userAgent || null,
        details: entry.details || null,
        success: entry.success !== false,
      };

      await db.insert(auditLogs).values(insertData);
    } catch (error) {
      // Don't let audit logging failures break the application
      console.error('[AUDIT-LOG-ERROR] Failed to persist audit log:', error);
    }

    // In production, you can also:
    // - Send to external logging service (Datadog, Sentry, etc.)
    // - Trigger alerts for critical events
    // - Send to SIEM for security monitoring
  }

  /**
   * Format log message for console output
   */
  private formatLogMessage(entry: AuditLogEntry): string {
    const parts = [
      `[AUDIT]`,
      `[${entry.severity.toUpperCase()}]`,
      `${entry.eventType}`,
      entry.userId ? `userId=${entry.userId}` : null,
      entry.resource ? `resource=${entry.resource}` : null,
      entry.success ? '✓' : '✗',
      entry.errorMessage ? `error="${entry.errorMessage}"` : null,
    ].filter(Boolean);

    return parts.join(' ');
  }

  /**
   * Get recent audit logs (for admin dashboard)
   */
  async getRecentLogs(limit: number = 100): Promise<AuditLogEntry[]> {
    try {
      const logs = await db
        .select()
        .from(auditLogs)
        .orderBy(desc(auditLogs.createdAt))
        .limit(limit);

      return logs.map(log => ({
        timestamp: log.createdAt.toISOString(),
        eventType: log.eventType as AuditEventType,
        severity: log.severity as AuditSeverity,
        userId: log.userId || undefined,
        ipAddress: log.ipAddress || undefined,
        userAgent: log.userAgent || undefined,
        details: log.details as Record<string, any> || undefined,
        success: log.success,
      }));
    } catch (error) {
      console.error('[AUDIT-LOG-ERROR] Failed to fetch recent logs:', error);
      return [];
    }
  }

  /**
   * Search audit logs
   */
  async searchLogs(filters: {
    userId?: string;
    eventType?: AuditEventType;
    severity?: AuditSeverity;
    startDate?: Date;
    endDate?: Date;
  }): Promise<AuditLogEntry[]> {
    try {
      const conditions = [];

      if (filters.userId) {
        conditions.push(eq(auditLogs.userId, filters.userId));
      }

      if (filters.eventType) {
        conditions.push(eq(auditLogs.eventType, filters.eventType));
      }

      if (filters.severity) {
        conditions.push(eq(auditLogs.severity, filters.severity));
      }

      if (filters.startDate) {
        conditions.push(gte(auditLogs.createdAt, filters.startDate));
      }

      if (filters.endDate) {
        conditions.push(lte(auditLogs.createdAt, filters.endDate));
      }

      const logs = await db
        .select()
        .from(auditLogs)
        .where(conditions.length > 0 ? and(...conditions) : undefined)
        .orderBy(desc(auditLogs.createdAt))
        .limit(1000); // Prevent unbounded queries

      return logs.map(log => ({
        timestamp: log.createdAt.toISOString(),
        eventType: log.eventType as AuditEventType,
        severity: log.severity as AuditSeverity,
        userId: log.userId || undefined,
        ipAddress: log.ipAddress || undefined,
        userAgent: log.userAgent || undefined,
        details: log.details as Record<string, any> || undefined,
        success: log.success,
      }));
    } catch (error) {
      console.error('[AUDIT-LOG-ERROR] Failed to search logs:', error);
      return [];
    }
  }

  /**
   * Get security summary (for monitoring dashboard)
   */
  async getSecuritySummary(hours: number = 24): Promise<{
    totalEvents: number;
    failedLogins: number;
    rateLimitHits: number;
    suspiciousActivity: number;
    dataExports: number;
    dataDeletes: number;
  }> {
    try {
      const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);

      const logs = await db
        .select()
        .from(auditLogs)
        .where(gte(auditLogs.createdAt, cutoff));

      return {
        totalEvents: logs.length,
        failedLogins: logs.filter(log => log.eventType === AuditEventType.LOGIN_FAILED).length,
        rateLimitHits: logs.filter(log => log.eventType === AuditEventType.RATE_LIMIT_HIT).length,
        suspiciousActivity: logs.filter(log => log.eventType === AuditEventType.SUSPICIOUS_ACTIVITY).length,
        dataExports: logs.filter(log => log.eventType === AuditEventType.DATA_EXPORT).length,
        dataDeletes: logs.filter(log => log.eventType === AuditEventType.DATA_DELETE).length,
      };
    } catch (error) {
      console.error('[AUDIT-LOG-ERROR] Failed to get security summary:', error);
      return {
        totalEvents: 0,
        failedLogins: 0,
        rateLimitHits: 0,
        suspiciousActivity: 0,
        dataExports: 0,
        dataDeletes: 0,
      };
    }
  }
}

// Singleton instance
export const auditLogger = new AuditLogger();

/**
 * Express middleware to automatically log requests
 */
export function auditMiddleware(req: any, res: Response, next: Function) {
  const originalSend = res.send;

  // Override res.send to capture response
  res.send = function(data: any) {
    const success = res.statusCode < 400;

    // Log request based on endpoint
    if (req.path.includes('/login')) {
      auditLogger.log({
        eventType: success ? AuditEventType.LOGIN_SUCCESS : AuditEventType.LOGIN_FAILED,
        severity: success ? AuditSeverity.INFO : AuditSeverity.WARNING,
        userId: req.user?.claims?.sub,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
        success,
      });
    } else if (req.path.includes('/logout')) {
      auditLogger.log({
        eventType: AuditEventType.LOGOUT,
        severity: AuditSeverity.INFO,
        userId: req.user?.claims?.sub,
        ipAddress: req.ip,
        success,
      });
    }

    return originalSend.call(this, data);
  };

  next();
}

/**
 * Helper function to extract request metadata
 */
export function getRequestMetadata(req: any) {
  return {
    userId: req.user?.claims?.sub,
    sessionId: req.sessionID,
    ipAddress: req.ip || req.headers['x-forwarded-for'] || req.connection.remoteAddress,
    userAgent: req.headers['user-agent'],
  };
}

/**
 * Helper to log authentication events
 */
export function logAuthEvent(
  type: AuditEventType,
  req: any,
  success: boolean = true,
  errorMessage?: string
) {
  auditLogger.log({
    eventType: type,
    severity: success ? AuditSeverity.INFO : AuditSeverity.WARNING,
    ...getRequestMetadata(req),
    success,
    errorMessage,
  });
}

/**
 * Helper to log data protection events (GDPR/CCPA)
 */
export function logDataEvent(
  type: AuditEventType,
  userId: string,
  details?: Record<string, any>
) {
  auditLogger.log({
    eventType: type,
    severity: AuditSeverity.INFO,
    userId,
    details,
    success: true,
  });
}

/**
 * Helper to log security threats
 */
export function logSecurityThreat(
  type: AuditEventType,
  req: any,
  details?: Record<string, any>
) {
  auditLogger.log({
    eventType: type,
    severity: AuditSeverity.WARNING,
    ...getRequestMetadata(req),
    details,
    success: false,
  });
}
