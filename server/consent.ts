/**
 * Cookie Consent Enforcement Middleware
 * 
 * Server-side enforcement of GDPR cookie consent preferences.
 * Blocks analytics/marketing endpoints when user hasn't consented.
 * 
 * Note: SaverFlow currently doesn't use analytics/marketing trackers,
 * so this middleware is prepared for future use.
 */

import type { Request, Response, NextFunction } from "express";
import { auditLogger, AuditEventType, AuditSeverity } from "./audit-log";

interface CookiePreferences {
  necessary: boolean;
  functional: boolean;
  analytics: boolean;
  marketing: boolean;
}

/**
 * Middleware to require consent for specific cookie categories
 * 
 * Usage:
 * app.post('/api/analytics/track', requireConsent('analytics'), handler);
 * app.get('/api/marketing/campaigns', requireConsent('marketing'), handler);
 */
export function requireConsent(category: keyof Omit<CookiePreferences, 'necessary'>) {
  return (req: Request, res: Response, next: NextFunction) => {
    // Necessary cookies always allowed (required for app functionality)
    if (category === 'functional') {
      return next();
    }

    try {
      const consentCookie = req.cookies?.['cookie-consent'];
      
      if (!consentCookie) {
        // No consent given - block request
        return res.status(403).json({ 
          error: 'Cookie consent required',
          category,
          message: `You must accept ${category} cookies to use this feature`,
        });
      }

      const preferences: CookiePreferences = JSON.parse(consentCookie);
      
      if (!preferences[category]) {
        // User explicitly declined this category
        auditLogger.log({
          eventType: AuditEventType.UNAUTHORIZED_ACCESS,
          severity: AuditSeverity.WARNING,
          userId: (req as any).user?.claims?.sub,
          ipAddress: req.ip,
          userAgent: req.headers['user-agent'],
          details: {
            reason: 'Cookie consent not granted',
            category,
            endpoint: req.path,
          },
          success: false,
        });

        return res.status(403).json({ 
          error: `${category} consent not granted`,
          category,
          message: `You declined ${category} cookies. Update your preferences to use this feature.`,
        });
      }

      // Consent granted, proceed
      next();
    } catch (error) {
      // Invalid cookie format - treat as no consent
      console.error('[CONSENT] Failed to parse cookie preferences:', error);
      return res.status(403).json({ 
        error: 'Invalid consent cookie',
        message: 'Please refresh your consent preferences',
      });
    }
  };
}

/**
 * Endpoint to save user consent preferences
 * Sets httpOnly cookie that can be read server-side
 */
export async function saveConsent(req: Request, res: Response) {
  try {
    const preferences: CookiePreferences = req.body.preferences;

    // Validate preferences
    if (!preferences || typeof preferences !== 'object') {
      return res.status(400).json({ 
        error: 'Invalid preferences format' 
      });
    }

    // Necessary cookies are always required
    preferences.necessary = true;

    // Set httpOnly cookie (readable server-side)
    res.cookie('cookie-consent', JSON.stringify(preferences), {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 365 * 24 * 60 * 60 * 1000, // 1 year
    });

    // Log consent change
    auditLogger.log({
      eventType: AuditEventType.ACCOUNT_UPDATED,
      severity: AuditSeverity.INFO,
      userId: (req as any).user?.claims?.sub,
      ipAddress: req.ip,
      userAgent: req.headers['user-agent'],
      details: {
        action: 'consent_updated',
        analytics: preferences.analytics,
        marketing: preferences.marketing,
        functional: preferences.functional,
      },
      success: true,
    });

    res.json({ 
      success: true,
      preferences,
    });
  } catch (error) {
    console.error('[CONSENT] Failed to save preferences:', error);
    res.status(500).json({ 
      error: 'Failed to save consent preferences' 
    });
  }
}

/**
 * Check if user has given consent for a category (non-blocking)
 * Returns false if consent not given or cookie invalid
 */
export function hasConsent(req: Request, category: keyof CookiePreferences): boolean {
  try {
    const consentCookie = req.cookies?.['cookie-consent'];
    if (!consentCookie) return false;

    const preferences: CookiePreferences = JSON.parse(consentCookie);
    return preferences[category] || false;
  } catch {
    return false;
  }
}
