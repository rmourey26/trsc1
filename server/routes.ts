// Reference: blueprint:javascript_log_in_with_replit
import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { insertAccountSchema, insertTransactionSchema, insertSavingsGoalSchema } from "@shared/schema";
import { suggestionUpdateSchema, profileUpdateSchema } from "@shared/validation";
import { ZodError } from "zod";
import OpenAI from "openai";
import { calculateFlowScore } from "./utils/flowscore";

// Initialize OpenAI with Replit AI Integrations
const openai = new OpenAI({
  apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
  baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup Replit Auth
  await setupAuth(app);

  // ===== AUTH ROUTES =====
  // Login, logout, callback routes are handled by setupAuth
  // Reference: blueprint:javascript_log_in_with_replit
  
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(user);
    } catch (error) {
      console.error("Error fetching user:", error);
      res.status(500).json({ message: "Failed to fetch user" });
    }
  });

  // ===== USER SETTINGS ROUTES =====

  app.patch("/api/user/profile", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = profileUpdateSchema.parse(req.body);
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const updates: any = {};

      if (validatedData.email) {
        const existingEmail = await storage.getUserByEmail(validatedData.email);
        if (existingEmail && existingEmail.id !== user.id) {
          return res.status(400).json({ error: "Email already in use" });
        }
        updates.email = validatedData.email;
      }

      const updatedUser = await storage.updateUser(userId, updates);
      
      if (!updatedUser) {
        return res.status(500).json({ error: "Failed to update profile" });
      }

      res.json({ user: updatedUser });
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error("Update profile error:", error);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  app.get("/api/user/export", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      const accounts = await storage.getAccountsByUserId(userId);
      const transactions = await storage.getTransactionsByUserId(userId);
      const goals = await storage.getGoalsByUserId(userId);
      const suggestions = await storage.getSuggestionsByUserId(userId);

      const exportData = {
        exportDate: new Date().toISOString(),
        user: {
          id: user?.id,
          email: user?.email,
          firstName: user?.firstName,
          lastName: user?.lastName,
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

  app.delete("/api/user/account", isAuthenticated, async (req: any, res: Response) => {
    try {
      await storage.deleteUser(req.user.claims.sub);
      req.logout((err: any) => {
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

  app.get("/api/accounts", isAuthenticated, async (req: any, res: Response) => {
    try {
      const accounts = await storage.getAccountsByUserId(req.user.claims.sub);
      res.json(accounts);
    } catch (error) {
      console.error("Get accounts error:", error);
      res.status(500).json({ error: "Failed to fetch accounts" });
    }
  });

  app.post("/api/accounts", isAuthenticated, async (req: any, res: Response) => {
    try {
      const validatedData = insertAccountSchema.parse({
        ...req.body,
        userId: req.user.claims.sub,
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

  app.post("/api/accounts/:id/disconnect", isAuthenticated, async (req: any, res: Response) => {
    try {
      const { id } = req.params;
      
      // Verify account belongs to user
      const account = await storage.getAccount(id);
      if (!account || account.userId !== req.user.claims.sub) {
        return res.status(404).json({ error: "Account not found" });
      }

      const disconnected = await storage.disconnectAccount(id);
      res.json(disconnected);
    } catch (error) {
      console.error("Disconnect account error:", error);
      res.status(500).json({ error: "Failed to disconnect account" });
    }
  });

  app.delete("/api/accounts/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const { id } = req.params;
      
      // Verify account belongs to user
      const account = await storage.getAccount(id);
      if (!account || account.userId !== req.user.claims.sub) {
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

  app.get("/api/transactions", isAuthenticated, async (req: any, res: Response) => {
    try {
      const transactions = await storage.getTransactionsByUserId(req.user.claims.sub);
      res.json(transactions);
    } catch (error) {
      console.error("Get transactions error:", error);
      res.status(500).json({ error: "Failed to fetch transactions" });
    }
  });

  app.post("/api/transactions", isAuthenticated, async (req: any, res: Response) => {
    try {
      const validatedData = insertTransactionSchema.parse({
        ...req.body,
        userId: req.user.claims.sub,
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

  app.get("/api/goals", isAuthenticated, async (req: any, res: Response) => {
    try {
      const goals = await storage.getGoalsByUserId(req.user.claims.sub);
      res.json(goals);
    } catch (error) {
      console.error("Get goals error:", error);
      res.status(500).json({ error: "Failed to fetch goals" });
    }
  });

  app.post("/api/goals", isAuthenticated, async (req: any, res: Response) => {
    try {
      const validatedData = insertSavingsGoalSchema.parse({
        ...req.body,
        userId: req.user.claims.sub,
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

  app.get("/api/suggestions", isAuthenticated, async (req: any, res: Response) => {
    try {
      const suggestions = await storage.getSuggestionsByUserId(req.user.claims.sub);
      res.json(suggestions);
    } catch (error) {
      console.error("Get suggestions error:", error);
      res.status(500).json({ error: "Failed to fetch suggestions" });
    }
  });

  app.post("/api/suggestions/generate", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      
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

  app.patch("/api/suggestions/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const { id } = req.params;
      const { status } = suggestionUpdateSchema.parse(req.body);
      const userId = req.user.claims.sub;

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

  app.get("/api/forecast/:period", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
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

  // ===== FLOWSCORE™ ROUTE =====

  app.get("/api/flowscore", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;

      // Get user data
      const accounts = await storage.getAccountsByUserId(userId);
      const transactions = await storage.getTransactionsByUserId(userId);
      const stats = await storage.getUserStats(userId);

      // Calculate FlowScore
      const flowScoreResult = calculateFlowScore({
        accounts,
        transactions,
        stats
      });

      // Update user stats with new FlowScore
      if (stats) {
        const currentHistory = Array.isArray(stats.flowScoreHistory) 
          ? stats.flowScoreHistory as any[]
          : [];
        
        const newHistory = [
          ...currentHistory,
          { timestamp: new Date().toISOString(), score: flowScoreResult.score }
        ].slice(-30); // Keep last 30 scores

        await storage.updateUserStats(userId, {
          flowScore: flowScoreResult.score,
          flowScoreHistory: newHistory as any,
          lastFlowScoreUpdate: new Date()
        });
      }

      res.json(flowScoreResult);
    } catch (error) {
      console.error("FlowScore error:", error);
      res.status(500).json({ error: "Failed to calculate FlowScore" });
    }
  });

  // ===== GAMIFICATION ROUTES =====

  // Get user stats
  app.get("/api/gamification/stats", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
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
  app.post("/api/gamification/checkin", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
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
  app.get("/api/gamification/achievements", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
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
