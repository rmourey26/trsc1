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
  private logs: AuditLogEntry[] = [];
  private maxInMemoryLogs = 10000; // Keep last 10k logs in memory

  /**
   * Log an audit event
   */
  log(entry: Partial<AuditLogEntry> & { eventType: AuditEventType }): void {
    const fullEntry: AuditLogEntry = {
      timestamp: new Date().toISOString(),
      severity: entry.severity || AuditSeverity.INFO,
      success: entry.success !== false,
      ...entry,
    };

    // Add to in-memory store
    this.logs.push(fullEntry);
    
    // Trim old logs
    if (this.logs.length > this.maxInMemoryLogs) {
      this.logs = this.logs.slice(-this.maxInMemoryLogs);
    }

    // Log to console based on severity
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

    // In production, you would also:
    // - Write to database for long-term storage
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
  getRecentLogs(limit: number = 100): AuditLogEntry[] {
    return this.logs.slice(-limit).reverse();
  }

  /**
   * Search audit logs
   */
  searchLogs(filters: {
    userId?: string;
    eventType?: AuditEventType;
    severity?: AuditSeverity;
    startDate?: Date;
    endDate?: Date;
  }): AuditLogEntry[] {
    let results = this.logs;

    if (filters.userId) {
      results = results.filter(log => log.userId === filters.userId);
    }

    if (filters.eventType) {
      results = results.filter(log => log.eventType === filters.eventType);
    }

    if (filters.severity) {
      results = results.filter(log => log.severity === filters.severity);
    }

    if (filters.startDate) {
      results = results.filter(log => new Date(log.timestamp) >= filters.startDate!);
    }

    if (filters.endDate) {
      results = results.filter(log => new Date(log.timestamp) <= filters.endDate!);
    }

    return results;
  }

  /**
   * Get security summary (for monitoring dashboard)
   */
  getSecuritySummary(hours: number = 24): {
    totalEvents: number;
    failedLogins: number;
    rateLimitHits: number;
    suspiciousActivity: number;
    dataExports: number;
    dataDeletes: number;
  } {
    const cutoff = new Date(Date.now() - hours * 60 * 60 * 1000);
    const recentLogs = this.logs.filter(log => new Date(log.timestamp) >= cutoff);

    return {
      totalEvents: recentLogs.length,
      failedLogins: recentLogs.filter(log => log.eventType === AuditEventType.LOGIN_FAILED).length,
      rateLimitHits: recentLogs.filter(log => log.eventType === AuditEventType.RATE_LIMIT_HIT).length,
      suspiciousActivity: recentLogs.filter(log => log.eventType === AuditEventType.SUSPICIOUS_ACTIVITY).length,
      dataExports: recentLogs.filter(log => log.eventType === AuditEventType.DATA_EXPORT).length,
      dataDeletes: recentLogs.filter(log => log.eventType === AuditEventType.DATA_DELETE).length,
    };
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
