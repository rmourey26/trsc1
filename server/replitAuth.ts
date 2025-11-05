// Replit Auth setup using OpenID Connect
// Reference: blueprint:javascript_log_in_with_replit

import * as client from "openid-client";
import { Strategy, type VerifyFunction } from "openid-client/passport";
import passport from "passport";
import session from "express-session";
import type { Express, RequestHandler } from "express";
import memoize from "memoizee";
import connectPg from "connect-pg-simple";
import { storage } from "./storage";

if (!process.env.REPLIT_DOMAINS) {
  throw new Error("Environment variable REPLIT_DOMAINS not provided");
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
  const pgStore = connectPg(session);
  const sessionStore = new pgStore({
    conString: process.env.DATABASE_URL,
    createTableIfMissing: false,
    ttl: sessionTtl,
    tableName: "sessions",
  });
  return session({
    secret: process.env.SESSION_SECRET!,
    store: sessionStore,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: true,
      sameSite: 'lax', // CSRF protection: prevents cookie from being sent in cross-site requests
      maxAge: sessionTtl,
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
  app.use(getSession());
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
      throw new Error("No claims found in token");
    }
    
    // Check if user already exists
    const existingUser = await storage.getUser(String(claims["sub"]));
    
    const actualUser = await storage.upsertUser({
      id: String(claims["sub"]),
      email: String(claims["email"] || ""),
      firstName: String(claims["first_name"] || ""),
      lastName: String(claims["last_name"] || ""),
      profileImageUrl: String(claims["profile_image_url"] || ""),
      // Only set trial end date for NEW users (not already set)
      trialEndsAt: existingUser?.trialEndsAt || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });
    
    // Store the actual user ID in the session
    user.userId = actualUser.id;
    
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

  passport.serializeUser((user: Express.User, cb) => cb(null, user));
  passport.deserializeUser((user: Express.User, cb) => cb(null, user));

  app.get("/api/login", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, {
      prompt: "login consent",
      scope: ["openid", "email", "profile", "offline_access"],
    })(req, res, next);
  });

  app.get("/api/callback", (req, res, next) => {
    passport.authenticate(`replitauth:${req.hostname}`, async (err: any, user: any) => {
      if (err) {
        return next(err);
      }
      if (!user) {
        return res.redirect("/api/login");
      }
      
      req.logIn(user, async (loginErr) => {
        if (loginErr) {
          return next(loginErr);
        }
        
        // Honor successReturnToOrRedirect for deep-linking
        const returnTo = (req.session as any).returnTo;
        if (returnTo && typeof returnTo === 'string') {
          delete (req.session as any).returnTo;
          return res.redirect(returnTo);
        }
        
        // Check if user has existing data (more reliable than session-based flag)
        // Use the actual user ID stored in the session
        const userId = user.userId || user.claims?.sub;
        const hasStats = userId ? await storage.getUserStats(userId) : null;
        
        // Redirect new users to onboarding, returning users to dashboard
        const redirectPath = hasStats ? "/dashboard" : "/onboarding";
        return res.redirect(redirectPath);
      });
    })(req, res, next);
  });

  app.get("/api/logout", (req, res) => {
    req.logout((err) => {
      if (err) {
        console.error("Logout error:", err);
      }
      // Destroy the session completely
      req.session.destroy((destroyErr) => {
        if (destroyErr) {
          console.error("Session destroy error:", destroyErr);
        }
        // Clear the session cookie
        res.clearCookie('connect.sid');
        // Redirect to OIDC logout and then back to homepage
        res.redirect(
          client.buildEndSessionUrl(config, {
            client_id: process.env.REPL_ID!,
            post_logout_redirect_uri: `${req.protocol}://${req.hostname}`,
          }).href
        );
      });
    });
  });
}

export const isAuthenticated: RequestHandler = async (req, res, next) => {
  const user = req.user as any;

  if (!req.isAuthenticated() || !user.expires_at) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  const now = Math.floor(Date.now() / 1000);
  if (now <= user.expires_at) {
    return next();
  }

  const refreshToken = user.refresh_token;
  if (!refreshToken) {
    res.status(401).json({ message: "Unauthorized" });
    return;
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
