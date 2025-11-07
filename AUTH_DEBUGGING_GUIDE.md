# Authentication Debugging Guide

## Current Status

### ✅ What's Working

1. **Session System**: Sessions are being created and stored in the database
2. **Cookie Setting**: Server IS sending `Set-Cookie` headers correctly
3. **Dev-Login Bypass**: `/api/dev-login` endpoint creates valid sessions (development only)
4. **Session Configuration**: Properly configured with explicit settings
5. **Diagnostic Tools**: Multiple tools for debugging auth issues

### ❌ The Problem

**Browser is NOT sending cookies back to the server on subsequent requests**

From logs:
```
[Session Debug] GET /api/transactions: {
  hasSession: true,
  sessionID: 'QaMGyVLt-3J7tZATz-FFlxyEBibK3OSw',
  hasCookie: false,           ← Cookie NOT received
  cookieHeader: 'NONE',       ← No cookie in request
  hasPassport: false,         ← No auth data
  isAuthenticated: false      ← Not authenticated
}
```

But the server IS sending cookies:
```
[Session] Set-Cookie header being sent: {
  cookie: 'connect.sid=s%3A9dLk1x...; Path=/; HttpOnly; SameSite=Lax'
}
```

## Root Cause Investigation

### Possible Causes

1. **Browser Cookie Blocking** - Third-party cookie restrictions
2. **Cross-Origin Issues** - Even though same domain
3. **Cookie Path Mismatch** - Cookie set for wrong path
4. **Redirect Timing** - Cookie set but lost on redirect
5. **Browser Developer Tools** - Incognito mode or cookie blocking

### What We Know

- ✅ Sessions created in database during login
- ✅ Set-Cookie header is sent by server
- ✅ Cookie has correct settings: `Path=/; HttpOnly; SameSite=Lax`
- ✅ Dev-login endpoint works (proven via curl)
- ❌ Browser doesn't send cookie back on subsequent requests

## Diagnostic Tools

### 1. Diagnostic Endpoint

Check auth status and cookie headers:
```bash
curl http://localhost:5000/api/auth/diagnostic
```

Or visit in browser:
```
https://[your-domain]/api/auth/diagnostic
```

### 2. Dev-Login Bypass (Development Only)

Bypass OIDC login for testing:
```bash
curl -c cookies.txt http://localhost:5000/api/dev-login
```

Or click the floating "Dev Login" button (bottom-right corner) on the landing page.

### 3. Database Sessions Check

See active sessions:
```sql
SELECT * FROM sessions ORDER BY expire DESC LIMIT 5;
```

### 4. Enhanced Server Logging

Server now logs:
- Session configuration on startup
- Set-Cookie headers being sent
- Cookie headers received in requests
- Session state for all API requests

## How to Test

### Test 1: Dev-Login Flow (Browser)

1. Go to landing page: `https://[your-domain]/`
2. Click floating "Dev Login" button (bottom-right)
3. Should redirect to `/onboarding`
4. Check if API calls work (should see data loading)

### Test 2: Dev-Login Flow (curl)

```bash
# Create session and save cookie
curl -v -c cookies.txt http://localhost:5000/api/dev-login

# Use cookie for API call
curl -b cookies.txt http://localhost:5000/api/transactions

# Should return data, not 401
```

### Test 3: Regular Login Flow

1. Go to landing page
2. Click "Get Started Free" or login button
3. Complete Replit OAuth flow
4. Check server logs for Set-Cookie header
5. Check if redirected page works
6. Open browser DevTools → Application → Cookies
7. Look for `connect.sid` cookie

## Session Configuration

Current settings in `server/replitAuth.ts`:

```javascript
{
  name: 'connect.sid',
  secret: process.env.SESSION_SECRET,
  proxy: true,                    // Trust reverse proxy
  rolling: true,                  // Refresh cookie on each request
  cookie: {
    path: '/',                    // Cookie sent for all routes
    httpOnly: true,               // Prevent XSS
    secure: isProduction,         // HTTPS only in production
    sameSite: 'lax',             // CSRF protection
    maxAge: 604800000,           // 1 week
  }
}
```

## Next Steps for Debugging

### If dev-login works in browser:

The issue is with the OIDC callback flow. Check:
1. Is Set-Cookie header sent during `/api/callback`?
2. Does redirect happen before cookie is set?
3. Is `req.session.save()` called before redirect?

### If dev-login doesn't work in browser:

The issue is browser-specific. Check:
1. Browser DevTools → Application → Cookies
2. Are cookies being blocked?
3. Try different browser
4. Check if in incognito mode
5. Check browser security settings

### Additional Logging

Add to callback handler to debug OIDC flow:
```javascript
console.log('[Callback] Set-Cookie being sent:', res.getHeader('Set-Cookie'));
```

## Temporary Workarounds

### Development

Use the dev-login endpoint to bypass authentication for testing:
- Click "Dev Login" button on landing page
- Or visit `/api/dev-login` directly

### Production

**DO NOT** use dev-login in production (it's disabled automatically).

For production debugging:
1. Check session store (PostgreSQL `sessions` table)
2. Verify `NODE_ENV=production` is set
3. Verify `secure: true` cookies work with HTTPS
4. Check reverse proxy configuration

## Files Modified

- `server/replitAuth.ts`: Enhanced session config + logging + dev-login
- `client/src/pages/landing.tsx`: Added dev-login button
- `server/index.ts`: Middleware order (already correct)

## Environment Variables Required

- `SESSION_SECRET`: Session encryption key (required)
- `DATABASE_URL`: PostgreSQL connection (required)
- `REPLIT_DOMAINS`: Domain for callbacks (required)
- `NODE_ENV`: Set to 'production' in production
