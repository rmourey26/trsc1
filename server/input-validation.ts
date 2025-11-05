import { type Request, Response, NextFunction } from "express";
import { log } from "./vite";

// Dangerous patterns that could indicate XSS or injection attacks
const XSS_PATTERNS = [
  /<script[\s\S]*?>[\s\S]*?<\/script>/gi,
  /javascript:/gi,
  /on\w+\s*=\s*["'][^"']*["']/gi, // on* event handlers
  /<iframe[\s\S]*?>/gi,
  /<object[\s\S]*?>/gi,
  /<embed[\s\S]*?>/gi,
  /eval\s*\(/gi,
  /expression\s*\(/gi,
];

// SQL injection patterns (defense in depth - ORM should handle this)
const SQL_INJECTION_PATTERNS = [
  /(\bunion\b.*\bselect\b)|(\bselect\b.*\bunion\b)/gi,
  /;.*drop\s+table/gi,
  /;.*truncate\s+table/gi,
  /;.*delete\s+from/gi,
  /--.*$/gm,
  /\/\*.*\*\//g,
];

/**
 * Sanitize a string value by removing/escaping dangerous patterns
 */
function sanitizeString(value: string): string {
  if (typeof value !== 'string') return value;
  
  let sanitized = value;
  
  // Remove script tags and other dangerous HTML
  XSS_PATTERNS.forEach(pattern => {
    sanitized = sanitized.replace(pattern, '');
  });
  
  // HTML entity encode angle brackets as additional protection
  sanitized = sanitized
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
  
  return sanitized;
}

/**
 * Check if value contains dangerous SQL patterns
 * This is defense-in-depth; ORM should prevent SQL injection
 */
function containsDangerousSQL(value: string): boolean {
  if (typeof value !== 'string') return false;
  
  return SQL_INJECTION_PATTERNS.some(pattern => pattern.test(value));
}

/**
 * Recursively sanitize object values
 */
function sanitizeObject(obj: any, depth = 0): any {
  // Prevent deep recursion attacks
  if (depth > 10) {
    log('⚠️  Deep object nesting detected, truncating');
    return obj;
  }
  
  if (obj === null || obj === undefined) return obj;
  
  if (typeof obj === 'string') {
    return sanitizeString(obj);
  }
  
  if (Array.isArray(obj)) {
    return obj.map(item => sanitizeObject(item, depth + 1));
  }
  
  if (typeof obj === 'object') {
    const sanitized: any = {};
    for (const [key, value] of Object.entries(obj)) {
      // Sanitize keys too
      const sanitizedKey = sanitizeString(key);
      sanitized[sanitizedKey] = sanitizeObject(value, depth + 1);
    }
    return sanitized;
  }
  
  return obj;
}

/**
 * Middleware to validate and sanitize all request input
 * Protects against XSS, script injection, and provides defense-in-depth for SQL injection
 */
export function inputValidationMiddleware(req: Request, res: Response, next: NextFunction) {
  try {
    // Sanitize request body
    if (req.body && typeof req.body === 'object') {
      req.body = sanitizeObject(req.body);
      
      // Check for SQL injection patterns in string values
      const checkForSQL = (obj: any): void => {
        if (typeof obj === 'string' && containsDangerousSQL(obj)) {
          log(`⚠️  Potential SQL injection attempt detected: ${req.method} ${req.path}`);
          throw new Error('Invalid input detected');
        }
        if (obj && typeof obj === 'object') {
          Object.values(obj).forEach(checkForSQL);
        }
      };
      checkForSQL(req.body);
    }
    
    // Sanitize query parameters
    if (req.query && typeof req.query === 'object') {
      req.query = sanitizeObject(req.query);
    }
    
    // Sanitize URL parameters
    if (req.params && typeof req.params === 'object') {
      req.params = sanitizeObject(req.params);
    }
    
    next();
  } catch (error) {
    log(`❌ Input validation error: ${error}`);
    res.status(400).json({ 
      message: 'Invalid input detected. Please check your request and try again.' 
    });
  }
}

/**
 * Strict input validation for sensitive endpoints (auth, payments, etc.)
 * Applies more aggressive validation rules
 */
export function strictInputValidationMiddleware(req: Request, res: Response, next: NextFunction) {
  // First apply standard validation
  inputValidationMiddleware(req, res, (err) => {
    if (err) return next(err);
    
    // Additional strict validation for sensitive data
    const validateStrict = (obj: any): void => {
      if (typeof obj === 'string') {
        // Reject strings that are too long (potential DoS)
        if (obj.length > 10000) {
          throw new Error('Input too long');
        }
        
        // Reject strings with null bytes
        if (obj.includes('\0')) {
          throw new Error('Invalid characters detected');
        }
      }
      if (obj && typeof obj === 'object') {
        Object.values(obj).forEach(validateStrict);
      }
    };
    
    try {
      if (req.body) validateStrict(req.body);
      if (req.query) validateStrict(req.query);
      if (req.params) validateStrict(req.params);
      next();
    } catch (error) {
      log(`❌ Strict validation failed: ${error}`);
      res.status(400).json({ 
        message: 'Invalid input for this endpoint' 
      });
    }
  });
}
