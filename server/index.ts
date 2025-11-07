import express, { type Request, Response, NextFunction } from "express";
import { registerRoutes } from "./routes";
import { setupVite, serveStatic, log } from "./vite";
import { logRedactionMiddleware } from "./log-redaction";
import { securityHeadersMiddleware } from "./security-headers";
import { inputValidationMiddleware } from "./input-validation";
import rateLimit from "express-rate-limit";
import { initializeSentry } from "./sentry";
import { initializeScheduler } from "./scheduler";

initializeSentry();

const app = express();

// Apply security headers to all responses
app.use(securityHeadersMiddleware);

declare module 'http' {
  interface IncomingMessage {
    rawBody: unknown
  }
}
app.use(express.json({
  verify: (req, _res, buf) => {
    req.rawBody = buf;
  }
}));
app.use(express.urlencoded({ extended: false }));

// Apply input validation and sanitization to all API requests
app.use('/api', inputValidationMiddleware);

// Rate limiting to prevent abuse
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: process.env.NODE_ENV === 'production' ? 100 : 1000, // Stricter in production
  message: 'Too many requests from this IP, please try again later.',
  standardHeaders: true,
  legacyHeaders: false,
});

// Stricter rate limiting for authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 20, // 20 requests per 15 minutes
  message: 'Too many authentication attempts, please try again later.',
  skipSuccessfulRequests: true, // Don't count successful auth against the limit
});

// Apply rate limiting to API routes
// CRITICAL: Apply auth limiter to ALL authentication endpoints for stricter rate limiting
app.use('/api/auth', authLimiter);
app.use('/api/callback', authLimiter);
app.use('/api/login', authLimiter);
app.use('/api/logout', authLimiter);
app.use('/api', apiLimiter);

// Apply log redaction middleware
app.use(logRedactionMiddleware);

// Request timing and logging (simplified for production)
app.use((req, res, next) => {
  const start = Date.now();
  const path = req.path;

  res.on("finish", () => {
    const duration = Date.now() - start;
    if (path.startsWith("/api")) {
      log(`${req.method} ${path} ${res.statusCode} in ${duration}ms`);
    }
  });

  next();
});

(async () => {
  const server = await registerRoutes(app);

  if (process.env.SENTRY_DSN) {
    const Sentry = await import('@sentry/node');
    Sentry.setupExpressErrorHandler(app);
  }

  app.use((err: any, _req: Request, res: Response, _next: NextFunction) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";

    // Don't try to send response if headers already sent
    if (res.headersSent) {
      return;
    }

    res.status(status).json({ message });
  });

  // importantly only setup vite in development and after
  // setting up all the other routes so the catch-all route
  // doesn't interfere with the other routes
  if (app.get("env") === "development") {
    await setupVite(app, server);
  } else {
    serveStatic(app);
  }

  // ALWAYS serve the app on the port specified in the environment variable PORT
  // Other ports are firewalled. Default to 5000 if not specified.
  // this serves both the API and the client.
  // It is the only port that is not firewalled.
  const port = parseInt(process.env.PORT || '5000', 10);
  server.listen({
    port,
    host: "0.0.0.0",
    reusePort: true,
  }, () => {
    log(`serving on port ${port}`);
    
    // TEMPORARILY DISABLED: Database endpoint is disabled, causing scheduler crashes
    // TODO: Re-enable once database is provisioned/enabled
    // initializeScheduler();
    log('[Scheduler] DISABLED - Database endpoint unavailable. Set AUTOMATION_JOBS_ENABLED=false or fix database to enable.');
  });
})();
