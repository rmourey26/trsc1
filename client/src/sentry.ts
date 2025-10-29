import * as Sentry from '@sentry/react';

export function initializeSentry() {
  const sentryDsn = import.meta.env.VITE_SENTRY_DSN;
  const nodeEnv = import.meta.env.MODE;

  if (!sentryDsn) {
    if (nodeEnv === 'production') {
      console.warn('⚠️  VITE_SENTRY_DSN not configured. Error monitoring is disabled!');
    }
    return false;
  }

  Sentry.init({
    dsn: sentryDsn,
    environment: nodeEnv,
    integrations: [
      Sentry.browserTracingIntegration(),
      Sentry.replayIntegration({
        maskAllText: true,
        blockAllMedia: true,
      }),
    ],

    tracesSampleRate: nodeEnv === 'production' ? 0.1 : 1.0,

    replaysSessionSampleRate: 0.1,

    replaysOnErrorSampleRate: 1.0,

    beforeSend(event) {
      if (event.extra) {
        delete event.extra.session;
        delete event.extra.password;
        delete event.extra.token;
      }

      return event;
    },

    ignoreErrors: [
      'Non-Error promise rejection captured',
      'ResizeObserver loop limit exceeded',
      'Network request failed',
      /^cancelled$/i,
      /timeout/i,
    ],

    denyUrls: [
      /extensions\//i,
      /^chrome:\/\//i,
      /^moz-extension:\/\//i,
    ],
  });

  console.log(`✅ Sentry error monitoring initialized for ${nodeEnv}`);
  return true;
}

export function setUser(userId: number, email: string) {
  if (!import.meta.env.VITE_SENTRY_DSN) return;

  Sentry.setUser({
    id: userId.toString(),
    email,
  });
}

export function clearUser() {
  if (!import.meta.env.VITE_SENTRY_DSN) return;

  Sentry.setUser(null);
}

export function captureException(error: Error, context?: Record<string, any>) {
  if (!import.meta.env.VITE_SENTRY_DSN) return;

  Sentry.captureException(error, {
    extra: context,
  });
}

export function captureMessage(message: string, level: 'info' | 'warning' | 'error' = 'info') {
  if (!import.meta.env.VITE_SENTRY_DSN) return;

  Sentry.captureMessage(message, level);
}
