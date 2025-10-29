import * as Sentry from '@sentry/node';

export function initializeSentry() {
  const sentryDsn = process.env.SENTRY_DSN;
  const nodeEnv = process.env.NODE_ENV || 'development';

  if (!sentryDsn) {
    if (nodeEnv === 'production') {
      console.warn(
        '⚠️  SENTRY_DSN not configured. Error monitoring is disabled in production!'
      );
    } else {
      console.log('ℹ️  Sentry disabled in development (no SENTRY_DSN configured)');
    }
    return false;
  }

  Sentry.init({
    dsn: sentryDsn,
    environment: nodeEnv,
    tracesSampleRate: nodeEnv === 'production' ? 0.1 : 1.0,
    sendDefaultPii: false,

    beforeSend(event) {
      if (event.request) {
        delete event.request.cookies;
      }
      
      if (event.extra) {
        delete event.extra.session;
        delete event.extra.password;
        delete event.extra.token;
        delete event.extra.providerAccessToken;
      }

      return event;
    },

    ignoreErrors: [
      'Non-Error promise rejection captured',
      'ResizeObserver loop limit exceeded',
      'Network request failed',
      /ECONNRESET/,
      /ETIMEDOUT/,
    ],

    denyUrls: [
      /extensions\//i,
      /^chrome:\/\//i,
      /^moz-extension:\/\//i,
    ],
  });

  console.log(`✅ Sentry error monitoring initialized for ${nodeEnv} environment`);
  return true;
}

export function captureException(error: Error, context?: Record<string, any>) {
  if (!process.env.SENTRY_DSN) return;

  Sentry.captureException(error, {
    extra: context,
  });
}

export function captureMessage(message: string, level: 'info' | 'warning' | 'error' = 'info') {
  if (!process.env.SENTRY_DSN) return;

  Sentry.captureMessage(message, level);
}

export function configureSentryUser(userId: number, email: string) {
  if (!process.env.SENTRY_DSN) return;

  Sentry.setUser({
    id: userId.toString(),
    email,
  });
}

export function clearSentryUser() {
  if (!process.env.SENTRY_DSN) return;

  Sentry.setUser(null);
}
