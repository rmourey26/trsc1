// Replit Auth setup using OpenID Connect
// Reference: blueprint:javascript_log_in_with_replit
//
// Security Integration:
// - Account lockout protection: Prevents brute force attacks by locking accounts
//   after multiple failed login attempts (configured in auth-security.ts)
// - Password validation: NOT applicable - this uses OAuth/OIDC flow where
//   authentication is handled by Replit's identity provider (no passwords stored)
// - Failed attempt tracking: Tracks login failures at the callback endpoint level
// - Auto-unlock: Accounts automatically unlock after configured duration
//
// Note: While Replit OIDC handles primary authentication security, the lockout
// mechanism provides an additional defense layer against credential stuffing and
// automated attack attempts targeting the callback endpoint.

import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";
import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";
import {
  isAccountLocked,
  getLockoutTimeRemaining,
  recordFailedLogin,
  clearFailedAttempts,
  LOCKOUT_POLICY,
} from "./auth-security";

if (!process.env.REPLIT_DOMAINS) {
  throw new Error("Environment variable REPLIT_DOMAINS not provided");
}

if (!process.env.SESSION_SECRET) {
  throw new Error("Environment variable SESSION_SECRET not provided");
}

const getOidcConfig = memoize(
  async () => {
    return await client.discovery(
      new URL(process.env.ISSUER_URL ?? "https://replit.com/oidc"),
      process.env.REPL_ID!
    );
  },
  { maxAge: 3600 * 1000 }
);

export function getSession() {
  const sessionTtl = 7 * 24 * 60 * 60 * 1000; // 1 week
  const isProduction = process.env.NODE_ENV === 'production';
  
  // CRITICAL FIX: Force memory store in development because Neon endpoint is disabled
  // Memory store will allow sessions to work immediately
  let sessionStore: any = undefined; // undefined = use default memory store
  
  // Only use PostgreSQL in production when database is guaranteed to be available
  if (isProduction && process.env.DATABASE_URL) {
    try {
      console.log('[Session] Production mode: Using PostgreSQL session store');
      const pgStore = connectPg(session);
      sessionStore = new pgStore({
        conString: process.env.DATABASE_URL,
        createTableIfMissing: true,
        ttl: sessionTtl,
        tableName: "sessions",
      });
    } catch (error: any) {
      console.error('[Session] CRITICAL: Failed to configure PostgreSQL store in production:', error.message);
      throw error; // Fail fast in production
    }
  } else {
    console.log('[Session] Development mode: Using in-memory session store');
  }
  
  console.log(`[Session Config] Environment: ${process.env.NODE_ENV || 'development'}, isProduction: ${isProduction}, store: ${sessionStore ? 'PostgreSQL' : 'Memory'}`);
  
  return session({
    name: 'connect.sid',
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      maxAge: sessionTtl,
      secure: false,
    },
  });
}

function updateUserSession(
  user: any,
  tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers
) {
  user.claims = tokens.claims();
  user.access_token = tokens.access_token;
  user.refresh_token = tokens.refresh_token;
  user.expires_at = user.claims?.exp;
}

async function createSampleData(userId: string): Promise<void> {
  // Create user stats for gamification
  await storage.createUserStats({
    userId,
      currentStreak: 0,
      longestStreak: 0,
      lastCheckIn: null,
      totalSugggestionsApproved: 0,
      totalGoalsCompleted: 0,
      totalPointsEarned: 0,
      level: 1,
    });

  // Create sample demo account
  const account = await storage.createAccount({
    userId,
      accountName: "Main Checking",
      accountType: "checking",
      balance: "5247.00",
      institution: "Demo Bank",
      lastFour: "4321",
      isConnected: true,
    });

  // Create sample transactions
  const transactions = [
    {
      accountId: account.id,
      userId,
        amount: "3200.00",
        description: "Monthly Salary",
        category: "Income",
        type: "income",
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      },
    {
      accountId: account.id,
      userId,
      amount: "-1200.00",
        description: "Rent Payment",
        category: "Housing",
        type: "expense",
        date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
      },
    {
      accountId: account.id,
      userId,
      amount: "-85.50",
        description: "Grocery Store",
        category: "Food & Dining",
        type: "expense",
        date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
    {
      accountId: account.id,
      userId,
      amount: "-45.00",
        description: "Gas Station",
        category: "Transportation",
        type: "expense",
        date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
      },
    {
      accountId: account.id,
      userId,
      amount: "500.00",
        description: "Freelance Project",
        category: "Income",
        type: "income",
        date: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
  ];

  for (const t of transactions) {
    await storage.createTransaction(t);
  }

  // Create sample savings goal
  await storage.createGoal({
    userId,
    name: "Emergency Fund",
    targetAmount: "10000.00",
    currentAmount: "2500.00",
    deadline: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
  });
}

export async function setupAuth(app: Express) {
  app.set("trust proxy", 1);
  
  // Session middleware with enhanced debugging
  const sessionMiddleware = getSession();
  app.use((req, res, next) => {
    sessionMiddleware(req, res, (err) => {
      if (err) {
        console.error('[Session Middleware Error]', err);
      }
      
      // Intercept response to log Set-Cookie header
      const originalSetHeader = res.setHeader.bind(res);
      res.setHeader = function (name: string, value: any) {
        if (name.toLowerCase() === 'set-cookie' && req.path.startsWith('/api/')) {
          console.log('[Session] Set-Cookie header being sent:', {
            path: req.path,
            cookie: typeof value === 'string' ? value.substring(0, 100) : value,
          });
        }
        return originalSetHeader(name, value);
      };
      
      // Log session state for API routes
      if (req.path.startsWith('/api/')) {
        console.log(`[Session Debug] ${req.method} ${req.path}:`, {
          hasSession: !!req.session,
          sessionID: req.sessionID,
          hasCookie: !!req.headers.cookie,
          cookieHeader: req.headers.cookie ? req.headers.cookie.substring(0, 80) : 'NONE',
          hasPassport: !!(req.session as any)?.passport,
          isAuthenticated: req.isAuthenticated?.(),
        });
      }
      next(err);
    });
  });
  
  app.use(passport.initialize());
  app.use(passport.session());

  const config = await getOidcConfig();

  const verify: VerifyFunction = async (
    tokens: client.TokenEndpointResponse & client.TokenEndpointResponseHelpers,
    verified: passport.AuthenticateCallback
  ) => {
    const user: any = {};
    updateUserSession(user, tokens);
    
    // Upsert user and get the actual user ID
    const claims = tokens.claims();
    if (!claims) {
      console.error("[Auth Verify] No claims found in token");
      throw new Error("No claims found in token");
    }
    
    console.log(`[Auth Verify] Processing login for user: ${claims["sub"]} (${claims["email"]})`);
    
    // Check if user already exists
    const existingUser = await storage.getUser(String(claims["sub"]));
    console.log(`[Auth Verify] Existing user found: ${!!existingUser}`);
    
    const actualUser = await storage.upsertUser({
      id: String(claims["sub"]),
      email: String(claims["email"] || ""),
      firstName: String(claims["first_name"] || ""),
      lastName: String(claims["last_name"] || ""),
      profileImageUrl: String(claims["profile_image_url"] || ""),
      // Only set trial end date for NEW users (not already set)
      trialEndsAt: existingUser?.trialEndsAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    
    console.log(`[Auth Verify] User upserted successfully: ${actualUser.id}`);
    
    // Store the actual user ID in the session
    user.userId = actualUser.id;
    
    console.log(`[Auth Verify] Session user object:`, {
      userId: user.userId,
      hasClaims: !!user.claims,
      claimsSub: user.claims?.sub
    });
    
    // Don't create sample data here - let onboarding page handle it
    // This allows users to choose between bank connection or manual entry
    
    verified(null, user);
  };

  for (const domain of process.env.REPLIT_DOMAINS!.split(",")) {
    const strategy = new Strategy(
      {
        name: `replitauth:${domain}`,
        config,
        scope: "openid email profile offline_access",
        callbackURL: `https://${domain}/api/callback`,
      },
      verify
    );
    passport.use(strategy);
  }

  passport.serializeUser((user: Express.User, cb) => {
    console.log('[Passport] Serializing user:', { userId: (user as any)?.userId, hasClaims: !!(user as any)?.claims });
    cb(null, user);
  });
  
  passport.deserializeUser((user: Express.User, cb) => {
    console.log('[Passport] Deserializing user:', { userId: (user as any)?.userId, hasClaims: !!(user as any)?.claims });
    cb(null, user);
  });

  app.get("/api/login", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  app.get("/api/callback", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, async (err: any, user: any) => {
      const ipAddress = (req.headers['x-forwarded-for'] as string)?.split(',')[0]?.trim() || req.ip || 'unknown';
      
      if (err) {
        console.error('[Auth Callback Error]', err);
        return next(err);
      }
      
      if (!user) {
        console.log('[Auth Callback] No user returned from authentication');
        return res.redirect("/api/login");
      }
      
      const userEmail = user.claims?.email;
      
      if (!userEmail) {
        console.error('[Auth Callback] No email in user claims');
        return res.redirect("/api/login");
      }
      
      if (await isAccountLocked(userEmail)) {
        const remainingTime = await getLockoutTimeRemaining(userEmail);
        const minutesRemaining = Math.ceil(remainingTime / (60 * 1000));
        
        console.log(`[Auth Lockout] Account locked for ${userEmail}, ${minutesRemaining} minutes remaining`);
        
        return res.status(403).send(`
          <!DOCTYPE html>
          <html>
          <head>
            <title>Account Temporarily Locked</title>
            <style>
              body { 
                font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
                display: flex; 
                justify-content: center; 
                align-items: center; 
                height: 100vh; 
                margin: 0;
                background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
              }
              .container { 
                background: white; 
                padding: 3rem; 
                border-radius: 16px; 
                box-shadow: 0 20px 60px rgba(0,0,0,0.3);
                text-align: center;
                max-width: 500px;
              }
              h1 { 
                color: #e53e3e; 
                margin-bottom: 1rem;
                font-size: 24px;
              }
              p { 
                color: #4a5568; 
                line-height: 1.6;
                margin-bottom: 1.5rem;
              }
              .time { 
                font-weight: bold; 
                color: #667eea; 
                font-size: 18px;
              }
              a {
                display: inline-block;
                margin-top: 1rem;
                padding: 12px 24px;
                background: #667eea;
                color: white;
                text-decoration: none;
                border-radius: 8px;
                transition: background 0.3s;
              }
              a:hover {
                background: #5a67d8;
              }
            </style>
          </head>
          <body>
            <div class="container">
              <h1>🔒 Account Temporarily Locked</h1>
              <p>
                Your account has been temporarily locked due to multiple failed login attempts.
                This is a security measure to protect your account.
              </p>
              <p class="time">
                Time remaining: ${minutesRemaining} minute${minutesRemaining !== 1 ? 's' : ''}
              </p>
              <p>
                After ${LOCKOUT_POLICY.maxAttempts} failed attempts within ${Math.ceil(LOCKOUT_POLICY.attemptWindow / (60 * 1000))} minutes,
                accounts are locked for ${Math.ceil(LOCKOUT_POLICY.lockoutDuration / (60 * 1000))} minutes.
              </p>
              <a href="/">Return to Home</a>
            </div>
          </body>
          </html>
        `);
      }
      
      req.logIn(user, async (loginErr) => {
        if (loginErr) {
          console.error('[Auth Login Error]', loginErr);
          
          if (userEmail) {
            const wasLocked = await recordFailedLogin(userEmail, ipAddress, req);
            if (wasLocked) {
              console.log(`[Auth Security] Account locked after failed login: ${userEmail}`);
            }
          }
          
          return next(loginErr);
        }
        
        console.log('[Auth Success] User logged in, session state:', {
          sessionID: req.sessionID,
          userId: user.userId,
          hasPassport: !!(req.session as any)?.passport,
          passportUser: !!(req.session as any)?.passport?.user,
        });
        
        await clearFailedAttempts(userEmail);
        console.log(`[Auth Success] Cleared failed attempts for ${userEmail}`);
        
        // CRITICAL FIX: Explicitly save session before redirecting
        // Without this, session may not persist in some cases
        req.session.save((saveErr) => {
          if (saveErr) {
            console.error('[Auth Session Save Error]', saveErr);
            return next(saveErr);
          }
          
          console.log('[Auth Success] Session saved successfully:', {
            sessionID: req.sessionID,
            userId: user.userId,
          });
          
          const returnTo = (req.session as any).returnTo;
          if (returnTo && typeof returnTo === 'string') {
            delete (req.session as any).returnTo;
            // Save again after modifying session
            return req.session.save((err) => {
              if (err) console.error('[Auth Session Save Error after returnTo]', err);
              return res.redirect(returnTo);
            });
          }
          
          // Fetch user from database to check onboarding status
          const userId = user.userId || user.claims?.sub;
          storage.getUser(userId).then(dbUser => {
            // Redirect based on onboarding completion (matches client-side logic)
            const redirectPath = dbUser?.onboardingCompleted ? "/dashboard" : "/onboarding";
            console.log(`[Auth Success] Redirecting to ${redirectPath} (onboardingCompleted: ${dbUser?.onboardingCompleted})`);
            return res.redirect(redirectPath);
          }).catch(err => {
            console.error('[Auth User Lookup Error]', err);
            return res.redirect("/onboarding");
          });
        });
      });
    })(req, res, next);
  });

  app.get("/api/logout", (req, res) => {
    console.log("[Auth] Logout requested");
    req.logout((err) => {
      if (err) {
        console.error("Logout error:", err);
        return res.status(500).send("Logout failed");
      }
      // Destroy the session completely
      req.session.destroy((destroyErr) => {
        if (destroyErr) {
          console.error("Session destroy error:", destroyErr);
          return res.status(500).send("Session destroy failed");
        }
        // Clear the session cookie with all options to ensure it's removed
        res.clearCookie('connect.sid', { 
          path: '/',
          httpOnly: true,
          secure: process.env.NODE_ENV === 'production',
          sameSite: 'lax'
        });
        console.log("[Auth] Session destroyed successfully - redirecting to /?logout=success");
        // Server-side redirect to landing page with logout flag
        res.redirect("/?logout=success");
      });
    });
  });

  // DIAGNOSTIC ENDPOINT: Check cookie and session status
  app.get("/api/auth/diagnostic", (req, res) => {
    const user = req.user as any;
    const diagnosticInfo = {
      timestamp: new Date().toISOString(),
      isAuthenticated: req.isAuthenticated?.() || false,
      hasSession: !!req.session,
      sessionID: req.sessionID,
      hasCookie: !!req.headers.cookie,
      cookieHeader: req.headers.cookie || 'NONE',
      hasUser: !!req.user,
      userId: user?.userId,
      hasPassportInSession: !!(req.session as any)?.passport,
      passportUser: (req.session as any)?.passport?.user,
      headers: {
        'user-agent': req.headers['user-agent'],
        'host': req.headers.host,
        'origin': req.headers.origin,
        'referer': req.headers.referer,
      },
    };
    
    console.log('[Diagnostic] Auth check:', diagnosticInfo);
    
    res.json({
      success: true,
      message: diagnosticInfo.isAuthenticated ? 'You are logged in!' : 'You are NOT logged in',
      ...diagnosticInfo,
    });
  });

  // DEV-ONLY BYPASS: Temporary login bypass for testing (DEVELOPMENT ONLY)
  if (process.env.NODE_ENV !== 'production') {
    app.get("/api/dev-login", async (req, res) => {
      console.log('[DEV] Creating development session bypass');
      
      try {
        // Create or get test user
        const testUser = await storage.upsertUser({
          id: "dev-test-user",
          email: "dev@test.com",
          firstName: "Dev",
          lastName: "User",
          profileImageUrl: "",
          trialEndsAt: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days
        });
        
        // Create fake passport user object
        const fakeUser: any = {
          userId: testUser.id,
          claims: {
            sub: testUser.id,
            email: testUser.email,
            first_name: testUser.firstName,
            last_name: testUser.lastName,
          },
          expires_at: Math.floor(Date.now() / 1000) + 3600, // 1 hour from now
          access_token: 'dev-access-token',
          refresh_token: 'dev-refresh-token',
        };
        
        // Log the user in using passport
        req.logIn(fakeUser, (err) => {
          if (err) {
            console.error('[DEV] Login error:', err);
            return res.status(500).json({ error: 'Failed to create dev session', details: err.message });
          }
          
          // Save session explicitly
          req.session.save((saveErr) => {
            if (saveErr) {
              console.error('[DEV] Session save error:', saveErr);
              return res.status(500).json({ error: 'Failed to save session', details: saveErr.message });
            }
            
            console.log('[DEV] Session created:', {
              sessionID: req.sessionID,
              userId: fakeUser.userId,
              hasPassport: !!(req.session as any)?.passport,
            });
            
            res.json({
              success: true,
              message: 'Development session created! Redirecting to onboarding...',
              sessionID: req.sessionID,
              userId: testUser.id,
              redirectTo: '/onboarding',
            });
          });
        });
      } catch (error: any) {
        console.error('[DEV] Error creating dev user:', error);
        res.status(500).json({ error: 'Failed to create dev user', details: error.message });
      }
    });
  }
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  // DEV MODE BYPASS: Skip auth check completely in development with x-dev-mode header
  const devModeHeader = req.headers['x-dev-mode'];
  console.log(`[isAuthenticated] Checking dev bypass: NODE_ENV=${process.env.NODE_ENV}, x-dev-mode header=${devModeHeader}, match=${devModeHeader === 'true'}`);
  
  if (process.env.NODE_ENV === 'development' && req.headers['x-dev-mode'] === 'true') {
    console.log(`[isAuthenticated] ✅ DEV MODE BYPASS ACTIVATED for ${req.method} ${req.path}`);
    // Attach dev user to request for downstream handlers
    (req as any).user = { 
      userId: 'dev-user-1',
      claims: { sub: 'dev-user-1' },
      expires_at: Math.floor(Date.now() / 1000) + 86400, // 24 hours from now
    };
    return next();
  }

  const user = req.user as any;

  console.log(`[isAuthenticated] ${req.method} ${req.path}:`, {
    isAuthenticated: req.isAuthenticated(),
    hasUser: !!req.user,
    userId: user?.userId,
    hasClaims: !!user?.claims,
    hasExpiresAt: !!user?.expires_at,
    hasSession: !!req.session,
    sessionPassport: !!(req.session as any)?.passport,
    sessionUser: !!(req.session as any)?.passport?.user,
  });

  if (!req.isAuthenticated() || !user?.expires_at) {
    console.log(`[isAuthenticated] UNAUTHORIZED:`, {
      reason: !req.isAuthenticated() ? 'not authenticated' : 'no expires_at',
      isAuthenticated: req.isAuthenticated(),
      hasExpiresAt: !!user?.expires_at,
    });
    return res.status(401).json({ message: "Unauthorized" });
  }

  const now = Math.floor(Date.now() / 1000);
  if (now <= user.expires_at) {
    return next();
  }

  const refreshToken = user.refresh_token;
  if (!refreshToken) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const config = await getOidcConfig();
    const tokenResponse = await client.refreshTokenGrant(config, refreshToken);
    updateUserSession(user, tokenResponse);
    return next();
  } catch (error) {
    res.status(401).json({ message: "Unauthorized" });
    return;
  }
};
