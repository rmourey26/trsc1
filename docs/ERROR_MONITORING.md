# Error Monitoring with Sentry

SaverFlow uses Sentry for production error monitoring, crash reporting, and performance tracking.

## Quick Start

```bash
# 1. Sign up for Sentry (free tier available)
Visit https://sentry.io/signup/

# 2. Create a new project
- Select "Node.js" for backend
- Select "React" for frontend

# 3. Copy your DSN
- Backend: Copy the Node.js DSN
- Frontend: Copy the React DSN

# 4. Add to environment secrets (Replit Secrets tab)
SENTRY_DSN=https://...@o....ingest.sentry.io/...
VITE_SENTRY_DSN=https://...@o....ingest.sentry.io/...

# 5. Restart the application
The server and client will automatically initialize Sentry
```

## What is Sentry?

Sentry is an error monitoring platform that helps you:

- **Track Errors**: Automatically capture unhandled exceptions
- **Monitor Performance**: Identify slow API endpoints and database queries
- **Session Replay**: Watch user sessions leading up to errors
- **Real-Time Alerts**: Get notified via email, Slack, or PagerDuty
- **Context**: See user info, browser details, stack traces, and breadcrumbs
- **Trends**: Identify which errors affect the most users

## Setup Instructions

### 1. Create Sentry Account

1. Go to https://sentry.io/signup/
2. Sign up with email or GitHub
3. Verify your email

**Pricing:**
- **Developer** (Free): 5,000 errors/month, 1 user
- **Team** ($26/month): 50,000 errors/month, unlimited users
- **Business** (Custom): High-volume, SLA support

For SaverFlow, the **free tier is sufficient** during initial launch.

### 2. Create Projects

Sentry works best with separate projects for frontend and backend:

#### Create Backend Project

1. Click "Create Project"
2. Select platform: **Node.js**
3. Set alert frequency: **Real-time alerts**
4. Name: `saverflow-backend`
5. Click "Create Project"
6. Copy the **DSN** (looks like: `https://abc123@o0.ingest.sentry.io/12345`)

#### Create Frontend Project

1. Create another project
2. Select platform: **React**
3. Set alert frequency: **Real-time alerts**
4. Name: `saverflow-frontend`
5. Copy the **DSN**

### 3. Configure Environment Variables

Add these secrets in Replit:

1. Go to your Repl's **Secrets** tab (lock icon 🔒)
2. Add backend DSN:
   - Key: `SENTRY_DSN`
   - Value: `https://abc123...@o0.ingest.sentry.io/12345` (your backend DSN)
3. Add frontend DSN:
   - Key: `VITE_SENTRY_DSN`
   - Value: `https://xyz789...@o0.ingest.sentry.io/67890` (your frontend DSN)

**Important:** Use different DSNs for frontend and backend to track errors separately!

### 4. Verify Installation

Restart your application and check for initialization messages:

**Backend (server console):**
```
✅ Sentry error monitoring initialized for production environment
```

**Frontend (browser console):**
```
✅ Sentry error monitoring initialized for production
```

### 5. Test Error Reporting

Send a test error to verify Sentry is working:

#### Test Backend

```bash
# Create a test error endpoint (temporary)
curl http://localhost:5000/api/test-sentry-error
```

Or add this temporary route to `server/routes.ts`:
```typescript
app.get('/api/test-sentry-error', (req, res) => {
  throw new Error('Test Sentry error from backend');
});
```

#### Test Frontend

Add this to any React component (temporary):
```typescript
import { captureException } from '@/sentry';

<button onClick={() => {
  captureException(new Error('Test Sentry error from frontend'));
}}>
  Test Sentry
</button>
```

Check Sentry dashboard - you should see the errors appear within seconds!

## Features Enabled

### Backend Features

✅ **Automatic Exception Capture**
- Unhandled promise rejections
- Uncaught exceptions
- Express route errors

✅ **Performance Monitoring**
- API response times
- Database query duration (10% sampling in production)

✅ **Context Enrichment**
- User ID and email (when logged in)
- Request URL, method, headers
- Server environment (dev/staging/production)

✅ **Privacy Protection**
- Automatically redacts passwords, tokens, cookies
- Filters sensitive data before sending to Sentry
- Never logs banking credentials or access tokens

✅ **Error Filtering**
- Ignores known network errors (ECONNRESET, ETIMEDOUT)
- Skips browser extension errors
- Only reports 5xx errors (not 4xx client errors)

### Frontend Features

✅ **Automatic Error Boundaries**
- Catches React component crashes
- Prevents full app failure

✅ **Session Replay** (opt-in)
- Records user sessions leading to errors
- Masked sensitive text and media

✅ **Performance Monitoring**
- Page load times
- Component render duration
- Network request tracking

✅ **Breadcrumbs**
- User actions (clicks, navigation)
- Console logs
- Network requests

## Monitoring in Production

### Sentry Dashboard

Access your dashboard at https://sentry.io

Key sections:

1. **Issues**: List of all errors, sorted by frequency
2. **Performance**: Slow transactions and endpoints
3. **Releases**: Track errors by deployment version
4. **Alerts**: Configure notifications
5. **Replays**: Watch user sessions (if enabled)

### Key Metrics to Monitor

| Metric | What It Means | Action Threshold |
|--------|---------------|------------------|
| Error Rate | Errors per minute | > 5 errors/min |
| Unique Errors | New error types | Any new error |
| Affected Users | Users hitting errors | > 10% of users |
| P95 Response Time | 95th percentile API latency | > 1000ms |

### Setting Up Alerts

1. Go to **Alerts** → **Create Alert**
2. Choose condition:
   - **Issue**: Alert on new errors or frequency spikes
   - **Metric**: Alert on performance degradation
3. Set filters (e.g., only production environment)
4. Choose notification channel:
   - Email
   - Slack (recommended for teams)
   - PagerDuty (for on-call)
5. Name and save

**Recommended Alerts:**
- New error type appears
- More than 10 occurrences of same error in 5 minutes
- API endpoint P95 > 2000ms

## Advanced Configuration

### Release Tracking

Track which code version caused errors:

```typescript
// In server/sentry.ts or client/src/sentry.ts
Sentry.init({
  dsn: '...',
  release: process.env.REPLIT_DEPLOYMENT_ID || 'dev',
  // ... other config
});
```

Then in Sentry dashboard, you can see which deployment introduced errors.

### Source Maps

Enable source maps for better stack traces:

1. Generate source maps during build:
```json
// vite.config.ts
export default defineConfig({
  build: {
    sourcemap: true,
  },
});
```

2. Upload to Sentry (advanced):
```bash
npm install @sentry/cli
npx sentry-cli releases files <release-name> upload-sourcemaps ./dist
```

### Custom Context

Add custom data to error reports:

```typescript
import { captureException } from '@/sentry';

try {
  await processPayment(userId, amount);
} catch (error) {
  captureException(error as Error, {
    userId,
    amount,
    paymentMethod: 'stripe',
  });
  throw error;
}
```

### User Feedback

Let users report problems directly:

```typescript
import * as Sentry from '@sentry/react';

// When error occurs, show feedback dialog
Sentry.showReportDialog({
  eventId: sentryEventId,
  title: 'It looks like we had a problem',
  subtitle: 'Our team has been notified',
  subtitle2: 'If you'd like to help, tell us what happened below.',
});
```

## Troubleshooting

### "Sentry disabled in development"

This is expected! Sentry only activates when `SENTRY_DSN` is set.

**To enable in development:**
```bash
# Add dev DSN to secrets
SENTRY_DSN=https://...
```

### "VITE_SENTRY_DSN not configured"

Frontend requires `VITE_` prefix for environment variables.

**Fix:**
1. Go to Secrets tab
2. Add: `VITE_SENTRY_DSN` (not just `SENTRY_DSN`)
3. Restart application

### Errors not appearing in Sentry

1. **Check DSN is correct:** Copy from Sentry project settings
2. **Verify initialization:** Look for "✅ Sentry initialized" in console
3. **Test manually:** Use test error endpoints (see above)
4. **Check filters:** Errors might be filtered (see `ignoreErrors` in sentry.ts)
5. **Rate limits:** Free tier has 5,000 errors/month cap

### Too many errors reported

Sentry can get noisy. Filter out noise:

```typescript
// server/sentry.ts or client/src/sentry.ts
ignoreErrors: [
  'Network request failed',
  'timeout',
  'cancelled',
  // Add more patterns to ignore
],
```

### Performance overhead

Sentry adds minimal overhead, but you can adjust sampling:

```typescript
Sentry.init({
  // ... other config
  tracesSampleRate: 0.1, // Sample 10% of transactions in production
});
```

## Privacy & Compliance

### Data Sent to Sentry

- Error messages and stack traces
- Request URLs (not query parameters with sensitive data)
- User ID and email (non-sensitive identifiers)
- Browser/OS information
- Breadcrumbs (user actions)

### Data NOT Sent

- Passwords
- Session tokens
- Banking access tokens
- Cookie values
- Full request/response bodies

### GDPR Compliance

Sentry is GDPR-compliant. Additional steps:

1. **Data Processing Agreement:** Sign DPA in Sentry settings
2. **User Consent:** Add Sentry to privacy policy
3. **Data Retention:** Set to 30 days in Sentry project settings
4. **Right to Deletion:** Remove user data via Sentry API if requested

## Cost Optimization

### Free Tier Limits

- 5,000 errors/month
- 1 project member
- 30-day retention

### Staying Under Limit

1. **Filter noisy errors** (network timeouts, etc.)
2. **Sample performance** (10% in production)
3. **Upgrade only when needed** (> 5K errors/month consistently)

### When to Upgrade

Upgrade to Team ($26/month) when:
- Hitting 5,000 errors/month regularly
- Need more than 1 team member
- Want longer retention (90 days)
- Need Slack/PagerDuty integrations

## Alternative Tools

If Sentry doesn't fit your needs:

| Tool | Free Tier | Best For |
|------|-----------|----------|
| **Sentry** | 5K errors/month | Full-featured, industry standard |
| **Rollbar** | 5K errors/month | Simpler UI, good for small teams |
| **Bugsnag** | 7.5K errors/month | Mobile apps, cross-platform |
| **LogRocket** | 1K sessions/month | Session replay focused |
| **Datadog** | 14-day trial only | Enterprise, full observability |

## Support Resources

- **Documentation:** https://docs.sentry.io
- **Community Forum:** https://forum.sentry.io
- **Status Page:** https://status.sentry.io
- **Support:** support@sentry.io (Team plan and above)

## Summary Checklist

Before going to production:

- [ ] Sentry account created
- [ ] Backend project created, DSN copied
- [ ] Frontend project created, DSN copied
- [ ] `SENTRY_DSN` secret added
- [ ] `VITE_SENTRY_DSN` secret added
- [ ] Application restarted
- [ ] Verified "✅ Sentry initialized" messages
- [ ] Sent test errors, confirmed in dashboard
- [ ] Configured alerts (email/Slack)
- [ ] Added Sentry to privacy policy
- [ ] Set data retention to 30 days

**Error monitoring is now active! 🎉**

Your production errors will be tracked, analyzed, and you'll be notified in real-time.
