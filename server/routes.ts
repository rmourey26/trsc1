import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import session from "express-session";
import bcrypt from "bcrypt";
import { storage } from "./storage";
import { insertUserSchema, insertAccountSchema, insertTransactionSchema, insertSavingsGoalSchema, type InsertUser } from "@shared/schema";
import { loginSchema, suggestionUpdateSchema, profileUpdateSchema } from "@shared/validation";
import { ZodError } from "zod";
import OpenAI from "openai";

// Session user extension
declare module "express-session" {
  interface SessionData {
    userId: string;
  }
}

// Initialize OpenAI with Replit AI Integrations
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

// Auth middleware
const requireAuth = (req: Request, res: Response, next: Function) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
};

export async function registerRoutes(app: Express): Promise<Server> {
  // Require SESSION_SECRET for security
  if (!process.env.SESSION_SECRET) {
    throw new Error("SESSION_SECRET environment variable must be set");
  }

  // Session configuration
  app.use(
    session({
      secret: process.env.SESSION_SECRET,
      resave: false,
      saveUninitialized: false,
      cookie: {
        secure: process.env.NODE_ENV === "production",
        httpOnly: true,
        maxAge: 1000 * 60 * 60 * 24 * 7, // 1 week
      },
    })
  );

  // ===== AUTH ROUTES =====
  
  app.post("/api/auth/register", async (req: Request, res: Response) => {
    try {
      // Validate legal consent (required by law)
      const { acceptTerms, acceptPrivacy } = req.body;
      if (!acceptTerms || !acceptPrivacy) {
        return res.status(400).json({ 
          error: "You must accept the Terms of Service and Privacy Policy to create an account" 
        });
      }

      // Validate request body
      const { fullName, email, username, password } = insertUserSchema.parse(req.body);

      // Check if user already exists
      const existingUser = await storage.getUserByUsername(username);
      if (existingUser) {
        return res.status(400).json({ error: "Username already exists" });
      }

      const existingEmail = await storage.getUserByEmail(email);
      if (existingEmail) {
        return res.status(400).json({ error: "Email already exists" });
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, 10);

      // Calculate trial end date (7 days from now)
      const trialEndsAt = new Date();
      trialEndsAt.setDate(trialEndsAt.getDate() + 7);

      // Create user with free trial
      const user = await storage.createUser({
        fullName,
        email,
        username,
        password: hashedPassword,
        subscriptionTier: "free_trial",
        trialEndsAt,
        subscriptionStartedAt: null,
        billingCycle: null,
      });

      // Set session
      req.session.userId = user.id;

      // Create user stats for gamification
      await storage.createUserStats({
        userId: user.id,
        currentStreak: 0,
        longestStreak: 0,
        lastCheckIn: null,
        totalSugggestionsApproved: 0,
        totalGoalsCompleted: 0,
        totalPointsEarned: 0,
        level: 1,
      });

      // Create sample data for demo
      const account = await storage.createAccount({
        userId: user.id,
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
          userId: user.id,
          amount: "3200.00",
          description: "Monthly Salary",
          category: "Income",
          type: "income",
          date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        },
        {
          accountId: account.id,
          userId: user.id,
          amount: "-1200.00",
          description: "Rent Payment",
          category: "Housing",
          type: "expense",
          date: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
        },
        {
          accountId: account.id,
          userId: user.id,
          amount: "-85.50",
          description: "Grocery Store",
          category: "Food & Dining",
          type: "expense",
          date: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
        },
        {
          accountId: account.id,
          userId: user.id,
          amount: "-45.00",
          description: "Gas Station",
          category: "Transportation",
          type: "expense",
          date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
        },
        {
          accountId: account.id,
          userId: user.id,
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

      // Create sample goal
      await storage.createGoal({
        userId: user.id,
        name: "Emergency Fund",
        targetAmount: "10000.00",
        currentAmount: "2500.00",
        deadline: new Date(Date.now() + 180 * 24 * 60 * 60 * 1000),
      });

      return res.json({ user: { id: user.id, username: user.username, email: user.email, fullName: user.fullName } });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Registration error:", error);
      return res.status(500).json({ error: "Registration failed" });
    }
  });

  app.post("/api/auth/login", async (req: Request, res: Response) => {
    try {
      // Validate credentials format
      const { username, password } = loginSchema.parse(req.body);

      const user = await storage.getUserByUsername(username);
      if (!user) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      const validPassword = await bcrypt.compare(password, user.password);
      if (!validPassword) {
        return res.status(401).json({ error: "Invalid credentials" });
      }

      req.session.userId = user.id;

      return res.json({ user: { id: user.id, username: user.username, email: user.email, fullName: user.fullName } });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Login error:", error);
      return res.status(500).json({ error: "Login failed" });
    }
  });

  app.post("/api/auth/logout", (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ error: "Logout failed" });
      }
      res.json({ success: true });
    });
  });

  app.get("/api/auth/me", requireAuth, async (req: Request, res: Response) => {
    const user = await storage.getUser(req.session.userId!);
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }
    res.json({ user: { id: user.id, username: user.username, email: user.email, fullName: user.fullName } });
  });

  // ===== USER SETTINGS ROUTES =====

  app.patch("/api/user/profile", requireAuth, async (req: Request, res: Response) => {
    try {
      const validatedData = profileUpdateSchema.parse(req.body);
      const user = await storage.getUser(req.session.userId!);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const updates: Partial<InsertUser> = {};

      if (validatedData.fullName) {
        updates.fullName = validatedData.fullName;
      }

      if (validatedData.email) {
        const existingEmail = await storage.getUserByEmail(validatedData.email);
        if (existingEmail && existingEmail.id !== user.id) {
          return res.status(400).json({ error: "Email already in use" });
        }
        updates.email = validatedData.email;
      }

      if (validatedData.newPassword && validatedData.currentPassword) {
        const validPassword = await bcrypt.compare(validatedData.currentPassword, user.password);
        if (!validPassword) {
          return res.status(401).json({ error: "Current password is incorrect" });
        }
        updates.password = await bcrypt.hash(validatedData.newPassword, 10);
      }

      const updatedUser = await storage.updateUser(req.session.userId!, updates);
      
      if (!updatedUser) {
        return res.status(500).json({ error: "Failed to update profile" });
      }

      res.json({ 
        user: { 
          id: updatedUser.id, 
          username: updatedUser.username, 
          email: updatedUser.email, 
          fullName: updatedUser.fullName 
        } 
      });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Update profile error:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  app.get("/api/user/export", requireAuth, async (req: Request, res: Response) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      const accounts = await storage.getAccountsByUserId(req.session.userId!);
      const transactions = await storage.getTransactionsByUserId(req.session.userId!);
      const goals = await storage.getGoalsByUserId(req.session.userId!);
      const suggestions = await storage.getSuggestionsByUserId(req.session.userId!);

      const exportData = {
        exportDate: new Date().toISOString(),
        user: {
          id: user?.id,
          username: user?.username,
          email: user?.email,
          fullName: user?.fullName,
          createdAt: user?.createdAt,
        },
        accounts,
        transactions,
        goals,
        suggestions,
      };

      res.setHeader('Content-Type', 'application/json');
      res.setHeader('Content-Disposition', `attachment; filename="saverflow-data-${new Date().toISOString().split('T')[0]}.json"`);
      res.json(exportData);
    } catch (error) {
      console.error("Export data error:", error);
      res.status(500).json({ error: "Failed to export data" });
    }
  });

  app.delete("/api/user/account", requireAuth, async (req: Request, res: Response) => {
    try {
      await storage.deleteUser(req.session.userId!);
      req.session.destroy((err) => {
        if (err) {
          console.error("Session destroy error:", err);
        }
      });
      res.json({ success: true });
    } catch (error) {
      console.error("Delete account error:", error);
      res.status(500).json({ error: "Failed to delete account" });
    }
  });

  // ===== ACCOUNT ROUTES =====

  app.get("/api/accounts", requireAuth, async (req: Request, res: Response) => {
    try {
      const accounts = await storage.getAccountsByUserId(req.session.userId!);
      res.json(accounts);
    } catch (error) {
      console.error("Get accounts error:", error);
      res.status(500).json({ error: "Failed to fetch accounts" });
    }
  });

  app.post("/api/accounts", requireAuth, async (req: Request, res: Response) => {
    try {
      const validatedData = insertAccountSchema.parse({
        ...req.body,
        userId: req.session.userId,
      });

      const account = await storage.createAccount(validatedData);
      res.json(account);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Create account error:", error);
      res.status(500).json({ error: "Failed to create account" });
    }
  });

  app.post("/api/accounts/:id/disconnect", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      // Verify account belongs to user
      const account = await storage.getAccount(id);
      if (!account || account.userId !== req.session.userId) {
        return res.status(404).json({ error: "Account not found" });
      }

      const disconnected = await storage.disconnectAccount(id);
      res.json(disconnected);
    } catch (error) {
      console.error("Disconnect account error:", error);
      res.status(500).json({ error: "Failed to disconnect account" });
    }
  });

  app.delete("/api/accounts/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      
      // Verify account belongs to user
      const account = await storage.getAccount(id);
      if (!account || account.userId !== req.session.userId) {
        return res.status(404).json({ error: "Account not found" });
      }

      await storage.deleteAccount(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Delete account error:", error);
      res.status(500).json({ error: "Failed to delete account" });
    }
  });

  // ===== TRANSACTION ROUTES =====

  app.get("/api/transactions", requireAuth, async (req: Request, res: Response) => {
    try {
      const transactions = await storage.getTransactionsByUserId(req.session.userId!);
      res.json(transactions);
    } catch (error) {
      console.error("Get transactions error:", error);
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  app.post("/api/transactions", requireAuth, async (req: Request, res: Response) => {
    try {
      const validatedData = insertTransactionSchema.parse({
        ...req.body,
        userId: req.session.userId,
      });

      const transaction = await storage.createTransaction(validatedData);
      res.json(transaction);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Create transaction error:", error);
      res.status(500).json({ error: "Failed to create transaction" });
    }
  });

  // ===== SAVINGS GOAL ROUTES =====

  app.get("/api/goals", requireAuth, async (req: Request, res: Response) => {
    try {
      const goals = await storage.getGoalsByUserId(req.session.userId!);
      res.json(goals);
    } catch (error) {
      console.error("Get goals error:", error);
      res.status(500).json({ error: "Failed to fetch goals" });
    }
  });

  app.post("/api/goals", requireAuth, async (req: Request, res: Response) => {
    try {
      const validatedData = insertSavingsGoalSchema.parse({
        ...req.body,
        userId: req.session.userId,
      });

      const goal = await storage.createGoal(validatedData);
      res.json(goal);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Create goal error:", error);
      res.status(500).json({ error: "Failed to create goal" });
    }
  });

  // ===== AI SUGGESTION ROUTES =====

  app.get("/api/suggestions", requireAuth, async (req: Request, res: Response) => {
    try {
      const suggestions = await storage.getSuggestionsByUserId(req.session.userId!);
      res.json(suggestions);
    } catch (error) {
      console.error("Get suggestions error:", error);
      res.status(500).json({ error: "Failed to fetch suggestions" });
    }
  });

  app.post("/api/suggestions/generate", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId!;
      
      // Get user data for context
      const transactions = await storage.getTransactionsByUserId(userId);
      const goals = await storage.getGoalsByUserId(userId);
      const accounts = await storage.getAccountsByUserId(userId);

      // Calculate spending patterns
      const totalExpenses = transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);
      
      const totalIncome = transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);

      const totalBalance = accounts.reduce((sum, a) => sum + parseFloat(a.balance), 0);

      // Create context for AI
      const context = `
User Financial Profile:
- Total Balance: $${totalBalance.toFixed(2)}
- Monthly Income: $${totalIncome.toFixed(2)}
- Monthly Expenses: $${totalExpenses.toFixed(2)}
- Active Savings Goals: ${goals.length}
- Most Common Expense Categories: ${transactions.filter(t => t.type === 'expense').slice(0, 5).map(t => t.category).join(', ')}

Generate 2-3 personalized, actionable saving suggestions. Each suggestion should:
1. Be specific and realistic (e.g., "Move $25 today")
2. Reference actual spending patterns
3. Be motivating and friendly
4. Include a specific dollar amount to save

Format: Return JSON array with objects containing "suggestion" (string) and "amount" (number).
`;

      // Call OpenAI
      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a friendly financial advisor for SaverFlow. Generate personalized, actionable saving suggestions based on user spending patterns. Be specific, realistic, and motivating. Format your response as a JSON array.",
          },
          {
            role: "user",
            content: context,
          },
        ],
        response_format: { type: "json_object" },
      });

      const aiResponse = JSON.parse(completion.choices[0].message.content || "{}");
      const suggestions = aiResponse.suggestions || [];

      // Save suggestions to database
      const savedSuggestions = [];
      for (const sugg of suggestions) {
        const goal = goals.length > 0 ? goals[0] : null;
        const saved = await storage.createSuggestion({
          userId,
          suggestion: sugg.suggestion,
          amount: sugg.amount.toString(),
          goalId: goal?.id || null,
          status: "pending",
        });
        savedSuggestions.push(saved);
      }

      res.json(savedSuggestions);
    } catch (error) {
      console.error("Generate suggestions error:", error);
      res.status(500).json({ error: "Failed to generate suggestions" });
    }
  });

  app.patch("/api/suggestions/:id", requireAuth, async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { status } = suggestionUpdateSchema.parse(req.body);
      const userId = req.session.userId!;

      const suggestion = await storage.getSuggestion(id);
      if (!suggestion || suggestion.userId !== userId) {
        return res.status(404).json({ error: "Suggestion not found" });
      }

      const updated = await storage.updateSuggestionStatus(id, status);
      
      // If approved, update the associated goal and gamification stats
      if (status === "approved") {
        if (suggestion.goalId) {
          const goal = await storage.getGoal(suggestion.goalId);
          if (goal) {
            const newAmount = (parseFloat(goal.currentAmount) + parseFloat(suggestion.amount)).toString();
            await storage.updateGoal(suggestion.goalId, newAmount);
          }
        }

        // Update user stats for gamification
        const stats = await storage.getUserStats(userId);
        if (stats) {
          const newTotal = stats.totalSugggestionsApproved + 1;
          const pointsEarned = 50; // Points for approving a suggestion
          
          // Check for achievements and award bonus points
          let achievementPoints = 0;
          if (newTotal === 1) {
            achievementPoints = 100;
            await storage.createAchievement({
              userId,
              achievementType: "first_suggestion",
              title: "Smart Saver",
              description: "Approved your first AI suggestion",
              icon: "sparkles",
              pointsAwarded: achievementPoints,
            });
          } else if (newTotal === 10) {
            achievementPoints = 250;
            await storage.createAchievement({
              userId,
              achievementType: "suggestions_10",
              title: "Wisdom Seeker",
              description: "Approved 10 AI suggestions",
              icon: "star",
              pointsAwarded: achievementPoints,
            });
          } else if (newTotal === 50) {
            achievementPoints = 1000;
            await storage.createAchievement({
              userId,
              achievementType: "suggestions_50",
              title: "Financial Guru",
              description: "Approved 50 AI suggestions",
              icon: "trophy",
              pointsAwarded: achievementPoints,
            });
          }

          // Update stats with suggestion points and achievement bonus
          const newTotalPoints = stats.totalPointsEarned + pointsEarned + achievementPoints;
          console.log('[GAMIFICATION DEBUG] Suggestion approved:', {
            currentPoints: stats.totalPointsEarned,
            suggestionPoints: pointsEarned,
            achievementPoints,
            newTotal: newTotalPoints,
          });
          
          await storage.updateUserStats(userId, {
            totalSugggestionsApproved: newTotal,
            totalPointsEarned: newTotalPoints,
          });
        }
      }

      res.json(updated);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Update suggestion error:", error);
      res.status(500).json({ error: "Failed to update suggestion" });
    }
  });

  // ===== FORECAST ROUTE =====

  app.get("/api/forecast/:period", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId!;
      const period = parseInt(req.params.period);
      
      if (![30, 60, 90].includes(period)) {
        return res.status(400).json({ error: "Period must be 30, 60, or 90 days" });
      }

      // Get user's accounts and transactions
      const accounts = await storage.getAccountsByUserId(userId);
      const transactions = await storage.getTransactionsByUserId(userId);

      // Calculate current total balance
      const currentBalance = accounts.reduce((sum, acc) => sum + parseFloat(acc.balance), 0);

      // Analyze historical spending patterns (last 30 days)
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

      const recentTransactions = transactions.filter(t => 
        new Date(t.date) >= thirtyDaysAgo
      );

      // Calculate average daily income and expenses
      const totalIncome = recentTransactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      
      const totalExpenses = recentTransactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);

      const avgDailyIncome = totalIncome / 30;
      const avgDailyExpense = totalExpenses / 30;
      const avgDailyNet = avgDailyIncome - avgDailyExpense;

      // Generate forecast data points (one per week for the period)
      const forecastPoints = [];
      const pointsCount = Math.ceil(period / 7);
      let runningBalance = currentBalance;

      for (let i = 0; i <= pointsCount; i++) {
        const daysFromNow = Math.min(i * 7, period);
        runningBalance = currentBalance + (avgDailyNet * daysFromNow);
        
        // Add some variance for realism (±5% of the change)
        const variance = i > 0 ? (Math.random() - 0.5) * Math.abs(avgDailyNet) * daysFromNow * 0.1 : 0;
        
        forecastPoints.push({
          day: daysFromNow,
          balance: Math.max(runningBalance + variance, 0),
          date: new Date(Date.now() + daysFromNow * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
        });
      }

      // Calculate projected end balance
      const projectedBalance = currentBalance + (avgDailyNet * period);
      const balanceChange = projectedBalance - currentBalance;

      // Calculate confidence based on transaction volume and consistency
      const transactionCount = recentTransactions.length;
      const hasRegularIncome = recentTransactions.filter(t => t.type === 'income').length >= 2;
      let confidence = 0; // Start at zero
      
      // Need minimum transaction volume for any confidence
      if (transactionCount === 0) {
        confidence = 0;
      } else if (transactionCount < 5) {
        confidence = 15;
      } else if (transactionCount < 10) {
        confidence = 35;
      } else if (transactionCount < 20) {
        // 10-19 transactions: fixed at 50%
        confidence = 50;
      } else if (transactionCount < 30) {
        // 20-29 transactions: fixed at 70%
        confidence = 70;
      } else {
        // 30+ transactions: start at 80% and add bonuses
        confidence = 80;
        if (hasRegularIncome) confidence += 10;
        if (Math.abs(avgDailyNet) > 0) confidence += 5;
      }
      
      confidence = Math.min(confidence, 95); // Cap at 95%

      res.json({
        period,
        currentBalance: currentBalance.toFixed(2),
        projectedBalance: projectedBalance.toFixed(2),
        balanceChange: balanceChange.toFixed(2),
        confidence,
        avgDailyIncome: avgDailyIncome.toFixed(2),
        avgDailyExpense: avgDailyExpense.toFixed(2),
        avgDailyNet: avgDailyNet.toFixed(2),
        forecastPoints,
      });
    } catch (error) {
      console.error("Forecast error:", error);
      res.status(500).json({ error: "Failed to generate forecast" });
    }
  });

  // ===== GAMIFICATION ROUTES =====

  // Get user stats
  app.get("/api/gamification/stats", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId!;
      let stats = await storage.getUserStats(userId);
      
      // If stats don't exist, create them (for existing users)
      if (!stats) {
        stats = await storage.createUserStats({
          userId,
          currentStreak: 0,
          longestStreak: 0,
          lastCheckIn: null,
          totalSugggestionsApproved: 0,
          totalGoalsCompleted: 0,
          totalPointsEarned: 0,
          level: 1,
        });
      }

      res.json(stats);
    } catch (error) {
      console.error("Get stats error:", error);
      res.status(500).json({ error: "Failed to get stats" });
    }
  });

  // Check in (update streak)
  app.post("/api/gamification/checkin", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId!;
      const stats = await storage.getUserStats(userId);
      
      if (!stats) {
        return res.status(404).json({ error: "Stats not found" });
      }

      const now = new Date();
      const lastCheckIn = stats.lastCheckIn ? new Date(stats.lastCheckIn) : null;
      
      // Check if this is a new day
      const isNewDay = !lastCheckIn || 
        now.toDateString() !== lastCheckIn.toDateString();
      
      if (isNewDay) {
        const daysSinceLastCheckIn = lastCheckIn 
          ? Math.floor((now.getTime() - lastCheckIn.getTime()) / (1000 * 60 * 60 * 24))
          : 0;
        
        let newStreak = stats.currentStreak;
        if (daysSinceLastCheckIn === 1) {
          // Consecutive day
          newStreak += 1;
        } else if (daysSinceLastCheckIn > 1) {
          // Streak broken
          newStreak = 1;
        } else if (!lastCheckIn) {
          // First check-in
          newStreak = 1;
        }

        const newLongestStreak = Math.max(stats.longestStreak, newStreak);
        const pointsForCheckIn = 10;

        // Check for streak achievements and award bonus points
        let streakAchievementPoints = 0;
        if (newStreak === 7 && stats.currentStreak < 7) {
          streakAchievementPoints = 100;
          await storage.createAchievement({
            userId,
            achievementType: "streak_7",
            title: "Week Warrior",
            description: "Checked in for 7 consecutive days",
            icon: "zap",
            pointsAwarded: streakAchievementPoints,
          });
        } else if (newStreak === 30 && stats.currentStreak < 30) {
          streakAchievementPoints = 500;
          await storage.createAchievement({
            userId,
            achievementType: "streak_30",
            title: "Monthly Master",
            description: "Checked in for 30 consecutive days",
            icon: "trophy",
            pointsAwarded: streakAchievementPoints,
          });
        }

        // Update stats with achievement bonus if unlocked
        const totalPoints = stats.totalPointsEarned + pointsForCheckIn + streakAchievementPoints;
        
        const updatedStats = await storage.updateUserStats(userId, {
          currentStreak: newStreak,
          longestStreak: newLongestStreak,
          lastCheckIn: now,
          totalPointsEarned: totalPoints,
        });

        res.json({ stats: updatedStats, pointsEarned: pointsForCheckIn, isNewDay: true });
      } else {
        res.json({ stats, pointsEarned: 0, isNewDay: false });
      }
    } catch (error) {
      console.error("Check-in error:", error);
      res.status(500).json({ error: "Failed to check in" });
    }
  });

  // Get achievements
  app.get("/api/gamification/achievements", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId!;
      const achievements = await storage.getAchievementsByUserId(userId);
      res.json(achievements);
    } catch (error) {
      console.error("Get achievements error:", error);
      res.status(500).json({ error: "Failed to get achievements" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
