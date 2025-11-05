import { type Request, Response, NextFunction } from "express";

export function securityHeadersMiddleware(req: Request, res: Response, next: NextFunction) {
  // Prevent clickjacking attacks
  res.setHeader('X-Frame-Options', 'DENY');
  
  // Prevent MIME type sniffing
  res.setHeader('X-Content-Type-Options', 'nosniff');
  
  // Enable XSS protection (legacy browsers)
  res.setHeader('X-XSS-Protection', '1; mode=block');
  
  // Control referrer information
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  
  // Restrict feature access
  res.setHeader('Permissions-Policy', 'geolocation=(), microphone=(), camera=()');
  
  // HSTS - Force HTTPS (only in production)
  if (process.env.NODE_ENV === 'production') {
    res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains; preload');
  }
  
  // Content Security Policy - Environment-specific policies
  // Development: Allow inline for HMR and dev tools
  // Production: Strict CSP without unsafe-inline/unsafe-eval
  const csp = process.env.NODE_ENV === 'production' 
    ? [
        "default-src 'self'",
        // Production: No unsafe-inline or unsafe-eval for maximum security
        "script-src 'self' https://js.stripe.com https://cdn.plaid.com",
        // Styles: Allow inline for Tailwind (generated styles are safe)
        "style-src 'self' 'unsafe-inline'",
        // Allow images from self, data URLs (for base64), and CDNs
        "img-src 'self' data: https: blob:",
        // Allow fonts from self and data URLs
        "font-src 'self' data:",
        // Allow connections to self, Stripe, Plaid, and API endpoints
        "connect-src 'self' https://api.stripe.com https://cdn.plaid.com https://production.plaid.com https://sandbox.plaid.com https://development.plaid.com",
        // Allow frames from Stripe and Plaid (for their embedded UIs)
        "frame-src 'self' https://js.stripe.com https://hooks.stripe.com https://cdn.plaid.com",
        // Prevent loading in frames from other origins
        "frame-ancestors 'none'",
        // Block all object/embed content
        "object-src 'none'",
        // Only allow form submissions to same origin
        "form-action 'self'",
        // Upgrade insecure requests
        "upgrade-insecure-requests",
      ].join('; ')
    : [
        // Development: Relaxed CSP for Vite HMR and dev tools
        "default-src 'self'",
        "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://js.stripe.com https://cdn.plaid.com",
        "style-src 'self' 'unsafe-inline'",
        "img-src 'self' data: https: blob:",
        "font-src 'self' data:",
        "connect-src 'self' https://api.stripe.com https://cdn.plaid.com https://production.plaid.com https://sandbox.plaid.com https://development.plaid.com wss:",
        "frame-src 'self' https://js.stripe.com https://hooks.stripe.com https://cdn.plaid.com",
        "frame-ancestors 'none'",
        "object-src 'none'",
        "form-action 'self'",
      ].join('; ');
  
  res.setHeader('Content-Security-Policy', csp);
  
  next();
}
