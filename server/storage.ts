// Reference: javascript_database blueprint
// Reference: blueprint:javascript_log_in_with_replit
import {
  users,
  accounts,
  transactions,
  savingsGoals,
  aiSuggestions,
  userStats,
  achievements,
  microGoals,
  scenarios,
  nudges,
  paydayPredictions,
  shortageAlerts,
  spendingPatterns,
  categoryForecasts,
  spendingHabitChallenges,
  spendingHabitProgress,
  savingsChallenges,
  userSavingsChallenges,
  savingsMilestones,
  organizations,
  organizationMembers,
  notifications,
  type User,
  type InsertUser,
  type UpsertUser,
  type Account,
  type InsertAccount,
  type Transaction,
  type InsertTransaction,
  type SavingsGoal,
  type InsertSavingsGoal,
  type AiSuggestion,
  type InsertAiSuggestion,
  type UserStats,
  type InsertUserStats,
  type Achievement,
  type InsertAchievement,
  type MicroGoal,
  type InsertMicroGoal,
  type Scenario,
  type InsertScenario,
  type Nudge,
  type InsertNudge,
  type PaydayPrediction,
  type InsertPaydayPrediction,
  type ShortageAlert,
  type InsertShortageAlert,
  type SpendingPattern,
  type InsertSpendingPattern,
  type CategoryForecast,
  type InsertCategoryForecast,
  type SpendingHabitChallenge,
  type InsertSpendingHabitChallenge,
  type SpendingHabitProgress,
  type InsertSpendingHabitProgress,
  type SavingsChallenge,
  type InsertSavingsChallenge,
  type UserSavingsChallenge,
  type InsertUserSavingsChallenge,
  type SavingsMilestone,
  type InsertSavingsMilestone,
  type Organization,
  type InsertOrganization,
  type OrganizationMember,
  type InsertOrganizationMember,
  type SearchAnalytics,
  type InsertSearchAnalytics,
  searchAnalytics,
  conversationMessages,
  predictiveAlerts,
  smartSuggestions,
  insightsHistory,
  type ConversationMessage,
  type InsertConversationMessage,
  type PredictiveAlert,
  type InsertPredictiveAlert,
  type SmartSuggestion,
  type InsertSmartSuggestion,
  type InsightHistory,
  type InsertInsightHistory,
  type Notification,
  type InsertNotification,
} from "@shared/schema";
import { db } from "./db";
import { eq, desc, and, or, ilike, sql } from "drizzle-orm";
import { encrypt, decrypt, isEncrypted } from "./encryption";

export interface IStorage {
  // User operations - Replit Auth
  getUser(id: string): Promise<User | undefined>;
  getAllUsers(): Promise<User[]>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByEmail(email: string): Promise<User | undefined>;
  getUserByStripeId(stripeCustomerId: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: string): Promise<void>;

  // Account operations
  getAccountsByUserId(userId: string): Promise<Account[]>;
  getAccount(id: string): Promise<Account | undefined>;
  createAccount(account: InsertAccount): Promise<Account>;
  updateAccount(id: string, updates: Partial<InsertAccount>): Promise<Account | undefined>;
  updateAccountSyncStatus(id: string, status: string, latencyMs?: number, errorReason?: string): Promise<Account | undefined>;
  disconnectAccount(id: string): Promise<Account | undefined>;
  deleteAccount(id: string): Promise<void>;

  // Transaction operations
  getTransactionsByUserId(userId: string): Promise<Transaction[]>;
  getTransactionsByAccountId(accountId: string): Promise<Transaction[]>;
  getTransaction(id: string): Promise<Transaction | undefined>;
  getUncategorizedTransactions(userId: string): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  updateTransaction(id: string, updates: Partial<InsertTransaction>): Promise<Transaction | undefined>;
  updateTransactionCategory(id: string, category: string, confidence: number, source: string): Promise<Transaction | undefined>;
  updateTransactionReviewStatus(id: string, reviewStatus: string): Promise<Transaction | undefined>;
  deleteTransaction(id: string): Promise<void>;

  // Savings Goal operations
  getGoalsByUserId(userId: string): Promise<SavingsGoal[]>;
  getGoal(id: string): Promise<SavingsGoal | undefined>;
  createGoal(goal: InsertSavingsGoal): Promise<SavingsGoal>;
  updateGoal(id: string, currentAmount: string): Promise<SavingsGoal | undefined>;
  updateGoalDetails(id: string, updates: Partial<InsertSavingsGoal>): Promise<SavingsGoal | undefined>;
  contributeToGoal(id: string, amount: string): Promise<SavingsGoal | undefined>;
  deleteGoal(id: string): Promise<void>;

  // AI Suggestion operations
  getSuggestionsByUserId(userId: string): Promise<AiSuggestion[]>;
  getSuggestion(id: string): Promise<AiSuggestion | undefined>;
  createSuggestion(suggestion: InsertAiSuggestion): Promise<AiSuggestion>;
  updateSuggestionStatus(id: string, status: string): Promise<AiSuggestion | undefined>;

  // Gamification operations
  getUserStats(userId: string): Promise<UserStats | undefined>;
  createUserStats(stats: InsertUserStats): Promise<UserStats>;
  updateUserStats(userId: string, updates: Partial<UserStats>): Promise<UserStats | undefined>;
  getAchievementsByUserId(userId: string): Promise<Achievement[]>;
  createAchievement(achievement: InsertAchievement): Promise<Achievement>;

  // MicroGoal™ operations
  getMicroGoalsByUserId(userId: string): Promise<MicroGoal[]>;
  getMicroGoal(id: string): Promise<MicroGoal | undefined>;
  createMicroGoal(microGoal: InsertMicroGoal): Promise<MicroGoal>;
  updateMicroGoal(id: string, updates: Partial<MicroGoal>): Promise<MicroGoal | undefined>;
  deleteMicroGoal(id: string): Promise<void>;

  // Scenario Builder™ operations
  getScenariosByUserId(userId: string): Promise<Scenario[]>;
  getScenario(id: string): Promise<Scenario | undefined>;
  createScenario(scenario: InsertScenario): Promise<Scenario>;
  deleteScenario(id: string): Promise<void>;

  // AI Nudges System™ operations
  getNudgesByUserId(userId: string): Promise<Nudge[]>;
  getPendingNudges(userId: string): Promise<Nudge[]>;
  createNudge(nudge: InsertNudge): Promise<Nudge>;
  updateNudgeStatus(id: string, status: string): Promise<Nudge | undefined>;
  markNudgeActed(id: string): Promise<Nudge | undefined>;

  // Predictive Analytics operations
  getPaydayPrediction(userId: string): Promise<PaydayPrediction | undefined>;
  upsertPaydayPrediction(prediction: InsertPaydayPrediction): Promise<PaydayPrediction>;
  getShortageAlerts(userId: string): Promise<ShortageAlert[]>;
  createShortageAlert(alert: InsertShortageAlert): Promise<ShortageAlert>;
  updateShortageAlertStatus(id: string, status: string): Promise<ShortageAlert | undefined>;
  getSpendingPatterns(userId: string): Promise<SpendingPattern[]>;
  upsertSpendingPattern(pattern: InsertSpendingPattern): Promise<SpendingPattern>;
  getCategoryForecasts(userId: string, month?: string): Promise<CategoryForecast[]>;
  upsertCategoryForecast(forecast: InsertCategoryForecast): Promise<CategoryForecast>;

  // Spending Habits™ operations
  getSpendingHabitChallenges(userId: string): Promise<SpendingHabitChallenge[]>;
  getActiveSpendingHabitChallenges(userId: string): Promise<SpendingHabitChallenge[]>;
  getSpendingHabitChallenge(id: string): Promise<SpendingHabitChallenge | undefined>;
  createSpendingHabitChallenge(challenge: InsertSpendingHabitChallenge): Promise<SpendingHabitChallenge>;
  updateSpendingHabitChallenge(id: string, updates: Partial<SpendingHabitChallenge>): Promise<SpendingHabitChallenge | undefined>;
  getSpendingHabitProgress(challengeId: string): Promise<SpendingHabitProgress[]>;
  createSpendingHabitProgress(progress: InsertSpendingHabitProgress): Promise<SpendingHabitProgress>;

  // Savings Challenges™ operations
  getAllSavingsChallenges(): Promise<SavingsChallenge[]>;
  getActiveSavingsChallenges(): Promise<SavingsChallenge[]>;
  getSavingsChallenge(id: string): Promise<SavingsChallenge | undefined>;
  createSavingsChallenge(challenge: InsertSavingsChallenge): Promise<SavingsChallenge>;
  updateSavingsChallenge(id: string, updates: Partial<SavingsChallenge>): Promise<SavingsChallenge | undefined>;
  getUserSavingsChallenges(userId: string): Promise<UserSavingsChallenge[]>;
  getActiveUserSavingsChallenges(userId: string): Promise<UserSavingsChallenge[]>;
  getUserSavingsChallenge(id: string): Promise<UserSavingsChallenge | undefined>;
  createUserSavingsChallenge(userChallenge: InsertUserSavingsChallenge): Promise<UserSavingsChallenge>;
  updateUserSavingsChallenge(id: string, updates: Partial<UserSavingsChallenge>): Promise<UserSavingsChallenge | undefined>;
  getUserMilestones(userId: string): Promise<SavingsMilestone[]>;
  createMilestone(milestone: InsertSavingsMilestone): Promise<SavingsMilestone>;
  updateMilestone(id: string, updates: Partial<SavingsMilestone>): Promise<SavingsMilestone | undefined>;

  // AI Insights operations
  getConversationMessages(userId: string): Promise<any[]>;
  createConversationMessage(message: any): Promise<any>;
  getPredictiveAlerts(userId: string): Promise<any[]>;
  getActivePredictiveAlerts(userId: string): Promise<any[]>;
  createPredictiveAlert(alert: any): Promise<any>;
  updatePredictiveAlert(id: string, updates: Partial<any>): Promise<any | undefined>;
  getSmartSuggestions(userId: string): Promise<any[]>;
  getActiveSmartSuggestions(userId: string): Promise<any[]>;
  createSmartSuggestion(suggestion: any): Promise<any>;
  updateSmartSuggestion(id: string, updates: Partial<any>): Promise<any | undefined>;
  getInsightsHistory(userId: string): Promise<any[]>;
  createInsightHistory(insight: any): Promise<any>;

  // Organization operations (Business Plan)
  getOrganization(id: string): Promise<Organization | undefined>;
  getOrganizationByOwnerId(ownerId: string): Promise<Organization | undefined>;
  createOrganization(org: InsertOrganization): Promise<Organization>;
  updateOrganization(id: string, updates: Partial<Organization>): Promise<Organization | undefined>;
  deleteOrganization(id: string): Promise<void>;
  incrementOrganizationSeats(id: string, delta: number): Promise<Organization | undefined>;
  
  // Organization member operations
  getOrganizationMembers(organizationId: string): Promise<OrganizationMember[]>;
  getOrganizationMember(id: string): Promise<OrganizationMember | undefined>;
  getOrganizationMemberByUserId(organizationId: string, userId: string): Promise<OrganizationMember | undefined>;
  createOrganizationMember(member: InsertOrganizationMember): Promise<OrganizationMember>;
  updateOrganizationMember(id: string, updates: Partial<OrganizationMember>): Promise<OrganizationMember | undefined>;
  removeOrganizationMember(id: string): Promise<void>;

  // SMS Authentication operations
  createPhoneVerification(verification: any): Promise<any>;
  findPhoneVerification(phoneNumber: string, hashedCode: string): Promise<any>;
  markPhoneVerificationAsVerified(id: string): Promise<void>;
  getRecentPhoneVerifications(phoneNumber: string, ipAddress: string, minutes: number): Promise<number>;
  getRecentPhoneVerificationsByPhone(phoneNumber: string, minutes: number): Promise<number>;
  getRecentPhoneVerificationsByIP(ipAddress: string, minutes: number): Promise<number>;
  cleanupExpiredPhoneVerifications(): Promise<void>;
  findUserByPhone(phoneNumber: string): Promise<User | undefined>;
  createUserWithPhone(data: any): Promise<User>;
  updateUserPhoneVerification(userId: string, updates: any): Promise<void>;

  // Search Analytics operations
  trackSearch(analytics: InsertSearchAnalytics): Promise<SearchAnalytics>;
  updateSearchClick(searchId: string, resultType: string, resultId: string): Promise<SearchAnalytics | undefined>;
  getPopularSearches(limit?: number): Promise<Array<{ query: string; count: number }>>;
  getFailedSearches(limit?: number): Promise<Array<{ query: string; count: number }>>;

  // Notification operations
  getNotifications(userId: string): Promise<any[]>;
  getUnreadNotifications(userId: string): Promise<any[]>;
  createNotification(notification: any): Promise<any>;
  markNotificationAsRead(id: string, isRead: boolean): Promise<any | undefined>;
  snoozeNotification(id: string, snoozedUntil: string): Promise<any | undefined>;
  dismissNotification(id: string): Promise<void>;
  markAllNotificationsAsRead(userId: string): Promise<void>;
  clearAllNotifications(userId: string): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  // User operations - Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    if (user && user.phoneNumber && isEncrypted(user.phoneNumber)) {
      return {
        ...user,
        phoneNumber: decrypt(user.phoneNumber),
      };
    }
    return user || undefined;
  }

  async getAllUsers(): Promise<User[]> {
    const allUsers = await db.select().from(users);
    return allUsers;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
    // Check if user exists by email first
    const existingUser = userData.email ? await this.getUserByEmail(userData.email) : undefined;
    
    if (existingUser) {
      // Update existing user - NEVER update the id to preserve foreign key relationships
      const { id, ...updateData } = userData;
      const [user] = await db
        .update(users)
        .set({
          ...updateData,
          updatedAt: new Date(),
        })
        .where(eq(users.id, existingUser.id))
        .returning();
      return user;
    }
    
    // Try to insert new user, handle conflict on id
    const [user] = await db
      .insert(users)
      .values(userData)
      .onConflictDoUpdate({
        target: users.id,
        set: {
          ...userData,
          updatedAt: new Date(),
        },
      })
      .returning();
    return user;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.email, email!));
    if (user && user.phoneNumber && isEncrypted(user.phoneNumber)) {
      return {
        ...user,
        phoneNumber: decrypt(user.phoneNumber),
      };
    }
    return user || undefined;
  }

  async getUserByStripeId(stripeCustomerId: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.stripeCustomerId, stripeCustomerId));
    if (user && user.phoneNumber && isEncrypted(user.phoneNumber)) {
      return {
        ...user,
        phoneNumber: decrypt(user.phoneNumber),
      };
    }
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const { hashPhoneNumber } = await import("./sms-service");
    const encryptedUpdates = { ...updates };
    if (updates.phoneNumber) {
      encryptedUpdates.phoneNumber = encrypt(updates.phoneNumber);
      encryptedUpdates.phoneNumberHash = hashPhoneNumber(updates.phoneNumber);
    }
    const [user] = await db
      .update(users)
      .set({ ...encryptedUpdates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    
    if (user && user.phoneNumber && isEncrypted(user.phoneNumber)) {
      return {
        ...user,
        phoneNumber: decrypt(user.phoneNumber),
      };
    }
    return user || undefined;
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  // Account operations
  async getAccountsByUserId(userId: string): Promise<Account[]> {
    const rawAccounts = await db.select().from(accounts).where(eq(accounts.userId, userId));
    
    // Decrypt access tokens before returning
    return rawAccounts.map(account => ({
      ...account,
      providerAccessToken: account.providerAccessToken 
        ? decrypt(account.providerAccessToken) 
        : account.providerAccessToken,
    }));
  }

  async getAccount(id: string): Promise<Account | undefined> {
    const [account] = await db.select().from(accounts).where(eq(accounts.id, id));
    
    if (!account) {
      return undefined;
    }
    
    // Decrypt access token before returning
    return {
      ...account,
      providerAccessToken: account.providerAccessToken 
        ? decrypt(account.providerAccessToken) 
        : account.providerAccessToken,
    };
  }

  async createAccount(insertAccount: InsertAccount): Promise<Account> {
    // Encrypt access token before storing if it exists
    const accountData = {
      ...insertAccount,
      providerAccessToken: insertAccount.providerAccessToken 
        ? encrypt(insertAccount.providerAccessToken) 
        : insertAccount.providerAccessToken,
    } as typeof accounts.$inferInsert;
    
    const [account] = await db.insert(accounts).values(accountData).returning();
    
    // Decrypt access token before returning
    return {
      ...account,
      providerAccessToken: account.providerAccessToken 
        ? decrypt(account.providerAccessToken) 
        : account.providerAccessToken,
    };
  }

  async updateAccount(id: string, updates: Partial<InsertAccount>): Promise<Account | undefined> {
    // Encrypt access token if being updated
    const updateData = {
      ...updates,
      ...(updates.providerAccessToken && {
        providerAccessToken: encrypt(updates.providerAccessToken),
      }),
    } as Partial<typeof accounts.$inferInsert>;
    
    const [account] = await db
      .update(accounts)
      .set(updateData)
      .where(eq(accounts.id, id))
      .returning();
    
    if (!account) {
      return undefined;
    }
    
    // Decrypt access token before returning
    return {
      ...account,
      providerAccessToken: account.providerAccessToken 
        ? decrypt(account.providerAccessToken) 
        : account.providerAccessToken,
    };
  }

  async updateAccountSyncStatus(id: string, status: string, latencyMs?: number, errorReason?: string): Promise<Account | undefined> {
    const updates: any = {
      syncStatus: status,
      lastSyncedAt: new Date(),
    };
    if (latencyMs !== undefined) updates.syncLatencyMs = latencyMs;
    if (errorReason !== undefined) updates.syncErrorReason = errorReason;
    
    const [account] = await db
      .update(accounts)
      .set(updates)
      .where(eq(accounts.id, id))
      .returning();
    return account || undefined;
  }

  async disconnectAccount(id: string): Promise<Account | undefined> {
    const [account] = await db
      .update(accounts)
      .set({ isConnected: false })
      .where(eq(accounts.id, id))
      .returning();
    return account || undefined;
  }

  async deleteAccount(id: string): Promise<void> {
    await db.delete(accounts).where(eq(accounts.id, id));
  }

  // Transaction operations
  async getTransactionsByUserId(userId: string): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.date));
  }

  async getTransactionsByAccountId(accountId: string): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(eq(transactions.accountId, accountId))
      .orderBy(desc(transactions.date));
  }

  async getTransaction(id: string): Promise<Transaction | undefined> {
    const [transaction] = await db
      .select()
      .from(transactions)
      .where(eq(transactions.id, id));
    return transaction || undefined;
  }

  async getUncategorizedTransactions(userId: string): Promise<Transaction[]> {
    return await db
      .select()
      .from(transactions)
      .where(and(
        eq(transactions.userId, userId),
        eq(transactions.reviewStatus, "pending")
      ))
      .orderBy(desc(transactions.date));
  }

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const [transaction] = await db.insert(transactions).values(insertTransaction).returning();
    return transaction;
  }

  async updateTransaction(id: string, updates: Partial<InsertTransaction>): Promise<Transaction | undefined> {
    const [transaction] = await db
      .update(transactions)
      .set(updates)
      .where(eq(transactions.id, id))
      .returning();
    return transaction || undefined;
  }

  async updateTransactionCategory(id: string, category: string, confidence: number, source: string): Promise<Transaction | undefined> {
    const [transaction] = await db
      .update(transactions)
      .set({ category, categoryConfidence: confidence, categorySource: source })
      .where(eq(transactions.id, id))
      .returning();
    return transaction || undefined;
  }

  async updateTransactionReviewStatus(id: string, reviewStatus: string): Promise<Transaction | undefined> {
    const [transaction] = await db
      .update(transactions)
      .set({ reviewStatus })
      .where(eq(transactions.id, id))
      .returning();
    return transaction || undefined;
  }

  async deleteTransaction(id: string): Promise<void> {
    await db.delete(transactions).where(eq(transactions.id, id));
  }

  // Savings Goal operations
  async getGoalsByUserId(userId: string): Promise<SavingsGoal[]> {
    return await db.select().from(savingsGoals).where(eq(savingsGoals.userId, userId));
  }

  async getGoal(id: string): Promise<SavingsGoal | undefined> {
    const [goal] = await db.select().from(savingsGoals).where(eq(savingsGoals.id, id));
    return goal || undefined;
  }

  async createGoal(insertGoal: InsertSavingsGoal): Promise<SavingsGoal> {
    const [goal] = await db.insert(savingsGoals).values(insertGoal).returning();
    return goal;
  }

  async updateGoal(id: string, currentAmount: string): Promise<SavingsGoal | undefined> {
    const [goal] = await db
      .update(savingsGoals)
      .set({ currentAmount })
      .where(eq(savingsGoals.id, id))
      .returning();
    return goal || undefined;
  }

  async updateGoalDetails(id: string, updates: Partial<InsertSavingsGoal>): Promise<SavingsGoal | undefined> {
    const [goal] = await db
      .update(savingsGoals)
      .set(updates)
      .where(eq(savingsGoals.id, id))
      .returning();
    return goal || undefined;
  }

  async contributeToGoal(id: string, amount: string): Promise<SavingsGoal | undefined> {
    // Use atomic SQL UPDATE to prevent race conditions
    // This ensures concurrent contributions are properly handled
    const [goal] = await db
      .update(savingsGoals)
      .set({ 
        currentAmount: sql`CAST(${savingsGoals.currentAmount} AS DECIMAL) + CAST(${amount} AS DECIMAL)`
      })
      .where(eq(savingsGoals.id, id))
      .returning();
    return goal || undefined;
  }

  async deleteGoal(id: string): Promise<void> {
    await db.delete(savingsGoals).where(eq(savingsGoals.id, id));
  }

  // AI Suggestion operations
  async getSuggestionsByUserId(userId: string): Promise<AiSuggestion[]> {
    return await db
      .select()
      .from(aiSuggestions)
      .where(eq(aiSuggestions.userId, userId))
      .orderBy(desc(aiSuggestions.createdAt));
  }

  async getSuggestion(id: string): Promise<AiSuggestion | undefined> {
    const [suggestion] = await db.select().from(aiSuggestions).where(eq(aiSuggestions.id, id));
    return suggestion || undefined;
  }

  async createSuggestion(insertSuggestion: InsertAiSuggestion): Promise<AiSuggestion> {
    const [suggestion] = await db.insert(aiSuggestions).values(insertSuggestion).returning();
    return suggestion;
  }

  async updateSuggestionStatus(id: string, status: string): Promise<AiSuggestion | undefined> {
    const [suggestion] = await db
      .update(aiSuggestions)
      .set({ status })
      .where(eq(aiSuggestions.id, id))
      .returning();
    return suggestion || undefined;
  }

  // Gamification operations
  async getUserStats(userId: string): Promise<UserStats | undefined> {
    const [stats] = await db.select().from(userStats).where(eq(userStats.userId, userId));
    return stats || undefined;
  }

  async createUserStats(insertStats: InsertUserStats): Promise<UserStats> {
    const [stats] = await db.insert(userStats).values(insertStats).returning();
    return stats;
  }

  async updateUserStats(userId: string, updates: Partial<UserStats>): Promise<UserStats | undefined> {
    const [stats] = await db
      .update(userStats)
      .set(updates)
      .where(eq(userStats.userId, userId))
      .returning();
    return stats || undefined;
  }

  async getAchievementsByUserId(userId: string): Promise<Achievement[]> {
    return await db
      .select()
      .from(achievements)
      .where(eq(achievements.userId, userId))
      .orderBy(desc(achievements.unlockedAt));
  }

  async createAchievement(insertAchievement: InsertAchievement): Promise<Achievement> {
    const [achievement] = await db.insert(achievements).values(insertAchievement).returning();
    return achievement;
  }

  // MicroGoal™ operations
  async getMicroGoalsByUserId(userId: string): Promise<MicroGoal[]> {
    return await db
      .select()
      .from(microGoals)
      .where(eq(microGoals.userId, userId))
      .orderBy(desc(microGoals.createdAt));
  }

  async getMicroGoal(id: string): Promise<MicroGoal | undefined> {
    const [microGoal] = await db.select().from(microGoals).where(eq(microGoals.id, id));
    return microGoal || undefined;
  }

  async createMicroGoal(insertMicroGoal: InsertMicroGoal): Promise<MicroGoal> {
    const [microGoal] = await db.insert(microGoals).values(insertMicroGoal).returning();
    return microGoal;
  }

  async updateMicroGoal(id: string, updates: Partial<MicroGoal>): Promise<MicroGoal | undefined> {
    const [microGoal] = await db
      .update(microGoals)
      .set(updates)
      .where(eq(microGoals.id, id))
      .returning();
    return microGoal || undefined;
  }

  async deleteMicroGoal(id: string): Promise<void> {
    await db.delete(microGoals).where(eq(microGoals.id, id));
  }

  // Scenario Builder™ operations
  async getScenariosByUserId(userId: string): Promise<Scenario[]> {
    return await db
      .select()
      .from(scenarios)
      .where(eq(scenarios.userId, userId))
      .orderBy(desc(scenarios.createdAt));
  }

  async getScenario(id: string): Promise<Scenario | undefined> {
    const [scenario] = await db.select().from(scenarios).where(eq(scenarios.id, id));
    return scenario || undefined;
  }

  async createScenario(insertScenario: InsertScenario): Promise<Scenario> {
    const [scenario] = await db.insert(scenarios).values(insertScenario).returning();
    return scenario;
  }

  async deleteScenario(id: string): Promise<void> {
    await db.delete(scenarios).where(eq(scenarios.id, id));
  }

  // AI Nudges System™ operations
  async getNudgesByUserId(userId: string): Promise<Nudge[]> {
    return await db
      .select()
      .from(nudges)
      .where(eq(nudges.userId, userId))
      .orderBy(desc(nudges.createdAt));
  }

  async getPendingNudges(userId: string): Promise<Nudge[]> {
    return await db
      .select()
      .from(nudges)
      .where(and(
        eq(nudges.userId, userId),
        eq(nudges.status, "pending")
      ))
      .orderBy(desc(nudges.priority));
  }

  async createNudge(insertNudge: InsertNudge): Promise<Nudge> {
    const [nudge] = await db.insert(nudges).values(insertNudge).returning();
    return nudge;
  }

  async updateNudgeStatus(id: string, status: string): Promise<Nudge | undefined> {
    const [nudge] = await db
      .update(nudges)
      .set({ status, sentAt: status === "sent" ? new Date() : undefined })
      .where(eq(nudges.id, id))
      .returning();
    return nudge || undefined;
  }

  async markNudgeActed(id: string): Promise<Nudge | undefined> {
    const [nudge] = await db
      .update(nudges)
      .set({ status: "acted", actedAt: new Date() })
      .where(eq(nudges.id, id))
      .returning();
    return nudge || undefined;
  }

  // Predictive Analytics operations
  async getPaydayPrediction(userId: string): Promise<PaydayPrediction | undefined> {
    const [prediction] = await db
      .select()
      .from(paydayPredictions)
      .where(eq(paydayPredictions.userId, userId));
    return prediction || undefined;
  }

  async upsertPaydayPrediction(prediction: InsertPaydayPrediction): Promise<PaydayPrediction> {
    const [result] = await db
      .insert(paydayPredictions)
      .values(prediction)
      .onConflictDoUpdate({
        target: paydayPredictions.userId,
        set: {
          ...prediction,
          updatedAt: new Date(),
        },
      })
      .returning();
    return result;
  }

  async getShortageAlerts(userId: string): Promise<ShortageAlert[]> {
    return await db
      .select()
      .from(shortageAlerts)
      .where(and(
        eq(shortageAlerts.userId, userId),
        eq(shortageAlerts.status, "active")
      ))
      .orderBy(desc(shortageAlerts.alertDate));
  }

  async createShortageAlert(alert: InsertShortageAlert): Promise<ShortageAlert> {
    const [result] = await db.insert(shortageAlerts).values(alert).returning();
    return result;
  }

  async updateShortageAlertStatus(id: string, status: string): Promise<ShortageAlert | undefined> {
    const [result] = await db
      .update(shortageAlerts)
      .set({ status })
      .where(eq(shortageAlerts.id, id))
      .returning();
    return result || undefined;
  }

  async getSpendingPatterns(userId: string): Promise<SpendingPattern[]> {
    return await db
      .select()
      .from(spendingPatterns)
      .where(eq(spendingPatterns.userId, userId))
      .orderBy(desc(spendingPatterns.averageMonthly));
  }

  async upsertSpendingPattern(pattern: InsertSpendingPattern): Promise<SpendingPattern> {
    // Try to find existing pattern for this user + category
    const [existing] = await db
      .select()
      .from(spendingPatterns)
      .where(and(
        eq(spendingPatterns.userId, pattern.userId),
        eq(spendingPatterns.category, pattern.category)
      ));

    if (existing) {
      const [updated] = await db
        .update(spendingPatterns)
        .set({
          ...pattern,
          lastUpdated: new Date(),
        })
        .where(eq(spendingPatterns.id, existing.id))
        .returning();
      return updated;
    }

    const [created] = await db.insert(spendingPatterns).values(pattern).returning();
    return created;
  }

  async getCategoryForecasts(userId: string, month?: string): Promise<CategoryForecast[]> {
    if (month) {
      return await db
        .select()
        .from(categoryForecasts)
        .where(and(
          eq(categoryForecasts.userId, userId),
          eq(categoryForecasts.forecastMonth, month)
        ))
        .orderBy(desc(categoryForecasts.predictedAmount));
    }

    return await db
      .select()
      .from(categoryForecasts)
      .where(eq(categoryForecasts.userId, userId))
      .orderBy(desc(categoryForecasts.predictedAmount));
  }

  async upsertCategoryForecast(forecast: InsertCategoryForecast): Promise<CategoryForecast> {
    // Try to find existing forecast for this user + category + month
    const [existing] = await db
      .select()
      .from(categoryForecasts)
      .where(and(
        eq(categoryForecasts.userId, forecast.userId),
        eq(categoryForecasts.category, forecast.category),
        eq(categoryForecasts.forecastMonth, forecast.forecastMonth)
      ));

    if (existing) {
      const [updated] = await db
        .update(categoryForecasts)
        .set(forecast)
        .where(eq(categoryForecasts.id, existing.id))
        .returning();
      return updated;
    }

    const [created] = await db.insert(categoryForecasts).values(forecast).returning();
    return created;
  }

  // Spending Habits™ operations
  async getSpendingHabitChallenges(userId: string): Promise<SpendingHabitChallenge[]> {
    return await db
      .select()
      .from(spendingHabitChallenges)
      .where(eq(spendingHabitChallenges.userId, userId))
      .orderBy(desc(spendingHabitChallenges.createdAt));
  }

  async getActiveSpendingHabitChallenges(userId: string): Promise<SpendingHabitChallenge[]> {
    return await db
      .select()
      .from(spendingHabitChallenges)
      .where(and(
        eq(spendingHabitChallenges.userId, userId),
        eq(spendingHabitChallenges.status, "active")
      ))
      .orderBy(desc(spendingHabitChallenges.createdAt));
  }

  async getSpendingHabitChallenge(id: string): Promise<SpendingHabitChallenge | undefined> {
    const [challenge] = await db
      .select()
      .from(spendingHabitChallenges)
      .where(eq(spendingHabitChallenges.id, id));
    return challenge || undefined;
  }

  async createSpendingHabitChallenge(challenge: InsertSpendingHabitChallenge): Promise<SpendingHabitChallenge> {
    const [created] = await db
      .insert(spendingHabitChallenges)
      .values(challenge)
      .returning();
    return created;
  }

  async updateSpendingHabitChallenge(id: string, updates: Partial<SpendingHabitChallenge>): Promise<SpendingHabitChallenge | undefined> {
    const [updated] = await db
      .update(spendingHabitChallenges)
      .set(updates)
      .where(eq(spendingHabitChallenges.id, id))
      .returning();
    return updated || undefined;
  }

  async getSpendingHabitProgress(challengeId: string): Promise<SpendingHabitProgress[]> {
    return await db
      .select()
      .from(spendingHabitProgress)
      .where(eq(spendingHabitProgress.challengeId, challengeId))
      .orderBy(desc(spendingHabitProgress.date));
  }

  async createSpendingHabitProgress(progress: InsertSpendingHabitProgress): Promise<SpendingHabitProgress> {
    const [created] = await db
      .insert(spendingHabitProgress)
      .values(progress)
      .returning();
    return created;
  }

  // Savings Challenges™ operations
  async getAllSavingsChallenges(): Promise<SavingsChallenge[]> {
    return await db
      .select()
      .from(savingsChallenges)
      .orderBy(desc(savingsChallenges.createdAt));
  }

  async getActiveSavingsChallenges(): Promise<SavingsChallenge[]> {
    return await db
      .select()
      .from(savingsChallenges)
      .where(eq(savingsChallenges.isActive, true))
      .orderBy(savingsChallenges.difficulty, desc(savingsChallenges.basePoints));
  }

  async getSavingsChallenge(id: string): Promise<SavingsChallenge | undefined> {
    const [challenge] = await db
      .select()
      .from(savingsChallenges)
      .where(eq(savingsChallenges.id, id));
    return challenge || undefined;
  }

  async createSavingsChallenge(challenge: InsertSavingsChallenge): Promise<SavingsChallenge> {
    const [created] = await db
      .insert(savingsChallenges)
      .values(challenge)
      .returning();
    return created;
  }

  async updateSavingsChallenge(id: string, updates: Partial<SavingsChallenge>): Promise<SavingsChallenge | undefined> {
    const [updated] = await db
      .update(savingsChallenges)
      .set(updates)
      .where(eq(savingsChallenges.id, id))
      .returning();
    return updated || undefined;
  }

  async getUserSavingsChallenges(userId: string): Promise<UserSavingsChallenge[]> {
    return await db
      .select()
      .from(userSavingsChallenges)
      .where(eq(userSavingsChallenges.userId, userId))
      .orderBy(desc(userSavingsChallenges.createdAt));
  }

  async getActiveUserSavingsChallenges(userId: string): Promise<UserSavingsChallenge[]> {
    return await db
      .select()
      .from(userSavingsChallenges)
      .where(
        and(
          eq(userSavingsChallenges.userId, userId),
          eq(userSavingsChallenges.status, "active")
        )
      )
      .orderBy(desc(userSavingsChallenges.startDate));
  }

  async getUserSavingsChallenge(id: string): Promise<UserSavingsChallenge | undefined> {
    const [challenge] = await db
      .select()
      .from(userSavingsChallenges)
      .where(eq(userSavingsChallenges.id, id));
    return challenge || undefined;
  }

  async createUserSavingsChallenge(userChallenge: InsertUserSavingsChallenge): Promise<UserSavingsChallenge> {
    const [created] = await db
      .insert(userSavingsChallenges)
      .values(userChallenge)
      .returning();
    return created;
  }

  async updateUserSavingsChallenge(id: string, updates: Partial<UserSavingsChallenge>): Promise<UserSavingsChallenge | undefined> {
    const [updated] = await db
      .update(userSavingsChallenges)
      .set(updates)
      .where(eq(userSavingsChallenges.id, id))
      .returning();
    return updated || undefined;
  }

  async getUserMilestones(userId: string): Promise<SavingsMilestone[]> {
    return await db
      .select()
      .from(savingsMilestones)
      .where(eq(savingsMilestones.userId, userId))
      .orderBy(desc(savingsMilestones.createdAt));
  }

  async createMilestone(milestone: InsertSavingsMilestone): Promise<SavingsMilestone> {
    const [created] = await db
      .insert(savingsMilestones)
      .values(milestone)
      .returning();
    return created;
  }

  async updateMilestone(id: string, updates: Partial<SavingsMilestone>): Promise<SavingsMilestone | undefined> {
    const [updated] = await db
      .update(savingsMilestones)
      .set(updates)
      .where(eq(savingsMilestones.id, id))
      .returning();
    return updated || undefined;
  }

  // Organization operations (Business Plan)
  async getOrganization(id: string): Promise<Organization | undefined> {
    const [org] = await db
      .select()
      .from(organizations)
      .where(eq(organizations.id, id));
    return org || undefined;
  }

  async getOrganizationByOwnerId(ownerId: string): Promise<Organization | undefined> {
    const [org] = await db
      .select()
      .from(organizations)
      .where(eq(organizations.ownerId, ownerId));
    return org || undefined;
  }

  async createOrganization(insertOrg: InsertOrganization): Promise<Organization> {
    const [org] = await db.insert(organizations).values(insertOrg).returning();
    return org;
  }

  async updateOrganization(id: string, updates: Partial<Organization>): Promise<Organization | undefined> {
    const [org] = await db
      .update(organizations)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(organizations.id, id))
      .returning();
    return org || undefined;
  }

  async deleteOrganization(id: string): Promise<void> {
    await db.delete(organizations).where(eq(organizations.id, id));
  }

  /**
   * Atomically increment or decrement organization seats.
   * This prevents race conditions when multiple invites/removes happen simultaneously.
   * 
   * @param id - Organization ID
   * @param delta - Number to add (positive) or subtract (negative) from usedSeats
   * @returns Updated organization or undefined if validation fails
   * 
   * Validation:
   * - usedSeats never goes below 1 (owner always counts)
   * - usedSeats never exceeds maxSeats
   */
  async incrementOrganizationSeats(id: string, delta: number): Promise<Organization | undefined> {
    // Use atomic SQL operation with WHERE clause validation to prevent race conditions
    // This ensures concurrent seat changes are properly handled
    const [updated] = await db
      .update(organizations)
      .set({ 
        usedSeats: sql`GREATEST(1, LEAST(${organizations.maxSeats}, ${organizations.usedSeats} + ${delta}))`,
        updatedAt: new Date() 
      })
      .where(
        and(
          eq(organizations.id, id),
          // Ensure usedSeats stays within bounds after the operation
          sql`${organizations.usedSeats} + ${delta} >= 1`,
          sql`${organizations.usedSeats} + ${delta} <= ${organizations.maxSeats}`
        )
      )
      .returning();

    // If update failed, check why and provide clear error
    if (!updated) {
      const org = await this.getOrganization(id);
      if (!org) {
        return undefined;
      }
      
      const newUsedSeats = org.usedSeats + delta;
      if (newUsedSeats < 1) {
        throw new Error("Cannot reduce seats below 1 - organization must have at least the owner");
      }
      if (newUsedSeats > org.maxSeats) {
        throw new Error(`Cannot exceed maximum seats (${org.maxSeats})`);
      }
      throw new Error("Seat increment operation failed - concurrent modification detected");
    }

    return updated;
  }

  // Organization member operations
  async getOrganizationMembers(organizationId: string): Promise<OrganizationMember[]> {
    return await db
      .select()
      .from(organizationMembers)
      .where(eq(organizationMembers.organizationId, organizationId))
      .orderBy(desc(organizationMembers.createdAt));
  }

  async getOrganizationMember(id: string): Promise<OrganizationMember | undefined> {
    const [member] = await db
      .select()
      .from(organizationMembers)
      .where(eq(organizationMembers.id, id));
    return member || undefined;
  }

  async getOrganizationMemberByUserId(organizationId: string, userId: string): Promise<OrganizationMember | undefined> {
    const [member] = await db
      .select()
      .from(organizationMembers)
      .where(
        and(
          eq(organizationMembers.organizationId, organizationId),
          eq(organizationMembers.userId, userId)
        )
      );
    return member || undefined;
  }

  async createOrganizationMember(insertMember: InsertOrganizationMember): Promise<OrganizationMember> {
    const [member] = await db.insert(organizationMembers).values(insertMember).returning();
    return member;
  }

  async updateOrganizationMember(id: string, updates: Partial<OrganizationMember>): Promise<OrganizationMember | undefined> {
    const [member] = await db
      .update(organizationMembers)
      .set(updates)
      .where(eq(organizationMembers.id, id))
      .returning();
    return member || undefined;
  }

  async removeOrganizationMember(id: string): Promise<void> {
    await db.delete(organizationMembers).where(eq(organizationMembers.id, id));
  }

  // SMS Authentication operations
  async createPhoneVerification(verification: any): Promise<any> {
    const { phoneVerifications } = await import("@shared/schema");
    const { hashPhoneNumber } = await import("./sms-service");
    const encryptedData = {
      ...verification,
      phoneNumber: encrypt(verification.phoneNumber),
      phoneNumberHash: hashPhoneNumber(verification.phoneNumber),
    };
    const [record] = await db.insert(phoneVerifications).values(encryptedData).returning();
    return record;
  }

  async findPhoneVerification(phoneNumber: string, hashedCode: string): Promise<any> {
    const { phoneVerifications } = await import("@shared/schema");
    const { hashPhoneNumber } = await import("./sms-service");
    const phoneHash = hashPhoneNumber(phoneNumber);
    const [record] = await db
      .select()
      .from(phoneVerifications)
      .where(
        and(
          eq(phoneVerifications.phoneNumberHash, phoneHash),
          eq(phoneVerifications.verificationCode, hashedCode)
        )
      );
    
    if (record && record.phoneNumber) {
      return {
        ...record,
        phoneNumber: decrypt(record.phoneNumber),
      };
    }
    return record || undefined;
  }

  async markPhoneVerificationAsVerified(id: string): Promise<void> {
    const { phoneVerifications } = await import("@shared/schema");
    await db
      .update(phoneVerifications)
      .set({ verified: true })
      .where(eq(phoneVerifications.id, id));
  }

  async getRecentPhoneVerifications(phoneNumber: string, ipAddress: string, minutes: number): Promise<number> {
    const { phoneVerifications } = await import("@shared/schema");
    const { gt } = await import("drizzle-orm");
    const { hashPhoneNumber } = await import("./sms-service");
    const cutoffTime = new Date(Date.now() - minutes * 60 * 1000);
    
    // Use phoneNumberHash instead of encrypted phoneNumber for querying
    const phoneHash = hashPhoneNumber(phoneNumber);
    
    const records = await db
      .select()
      .from(phoneVerifications)
      .where(
        and(
          eq(phoneVerifications.phoneNumberHash, phoneHash),
          eq(phoneVerifications.ipAddress, ipAddress),
          gt(phoneVerifications.createdAt, cutoffTime)
        )
      );
    
    return records.length;
  }

  async getRecentPhoneVerificationsByPhone(phoneNumber: string, minutes: number): Promise<number> {
    const { phoneVerifications } = await import("@shared/schema");
    const { gt } = await import("drizzle-orm");
    const { hashPhoneNumber } = await import("./sms-service");
    const cutoffTime = new Date(Date.now() - minutes * 60 * 1000);
    
    const phoneHash = hashPhoneNumber(phoneNumber);
    
    const records = await db
      .select()
      .from(phoneVerifications)
      .where(
        and(
          eq(phoneVerifications.phoneNumberHash, phoneHash),
          gt(phoneVerifications.createdAt, cutoffTime)
        )
      );
    
    return records.length;
  }

  async getRecentPhoneVerificationsByIP(ipAddress: string, minutes: number): Promise<number> {
    const { phoneVerifications } = await import("@shared/schema");
    const { gt } = await import("drizzle-orm");
    const cutoffTime = new Date(Date.now() - minutes * 60 * 1000);
    
    const records = await db
      .select()
      .from(phoneVerifications)
      .where(
        and(
          eq(phoneVerifications.ipAddress, ipAddress),
          gt(phoneVerifications.createdAt, cutoffTime)
        )
      );
    
    return records.length;
  }

  async cleanupExpiredPhoneVerifications(): Promise<void> {
    const { phoneVerifications } = await import("@shared/schema");
    const { lt } = await import("drizzle-orm");
    const now = new Date();
    
    await db
      .delete(phoneVerifications)
      .where(lt(phoneVerifications.expiresAt, now));
  }

  async findUserByPhone(phoneNumber: string): Promise<User | undefined> {
    const { hashPhoneNumber } = await import("./sms-service");
    const phoneHash = hashPhoneNumber(phoneNumber);
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.phoneNumberHash, phoneHash));
    
    if (user && user.phoneNumber) {
      return {
        ...user,
        phoneNumber: decrypt(user.phoneNumber),
      };
    }
    return user || undefined;
  }

  async createUserWithPhone(data: any): Promise<User> {
    const { hashPhoneNumber } = await import("./sms-service");
    const encryptedData = {
      phoneNumber: encrypt(data.phoneNumber),
      phoneNumberHash: hashPhoneNumber(data.phoneNumber),
      phoneNumberVerified: data.phoneNumberVerified,
      phoneNumberVerifiedAt: data.phoneNumberVerifiedAt,
      authMethod: data.authMethod,
    };
    const [user] = await db
      .insert(users)
      .values(encryptedData)
      .returning();
    
    if (user && user.phoneNumber) {
      return {
        ...user,
        phoneNumber: decrypt(user.phoneNumber),
      };
    }
    return user;
  }

  async updateUserPhoneVerification(userId: string, updates: any): Promise<void> {
    const { hashPhoneNumber } = await import("./sms-service");
    const encryptedUpdates = { ...updates };
    if (updates.phoneNumber) {
      encryptedUpdates.phoneNumber = encrypt(updates.phoneNumber);
      encryptedUpdates.phoneNumberHash = hashPhoneNumber(updates.phoneNumber);
    }
    await db
      .update(users)
      .set({
        ...encryptedUpdates,
        updatedAt: new Date(),
      })
      .where(eq(users.id, userId));
  }

  // Search Analytics operations
  async trackSearch(insertAnalytics: InsertSearchAnalytics): Promise<SearchAnalytics> {
    const [analytics] = await db.insert(searchAnalytics).values(insertAnalytics).returning();
    return analytics;
  }

  async updateSearchClick(searchId: string, resultType: string, resultId: string): Promise<SearchAnalytics | undefined> {
    const [analytics] = await db
      .update(searchAnalytics)
      .set({
        resultClicked: true,
        clickedResultType: resultType,
        clickedResultId: resultId,
      })
      .where(eq(searchAnalytics.id, searchId))
      .returning();
    return analytics || undefined;
  }

  async getPopularSearches(limit: number = 10): Promise<Array<{ query: string; count: number }>> {
    const results = await db
      .select({
        query: searchAnalytics.searchQuery,
        count: sql<number>`count(*)::int`,
      })
      .from(searchAnalytics)
      .groupBy(searchAnalytics.searchQuery)
      .orderBy(desc(sql`count(*)`))
      .limit(limit);
    
    return results;
  }

  async getFailedSearches(limit: number = 10): Promise<Array<{ query: string; count: number }>> {
    const results = await db
      .select({
        query: searchAnalytics.searchQuery,
        count: sql<number>`count(*)::int`,
      })
      .from(searchAnalytics)
      .where(eq(searchAnalytics.resultsCount, 0))
      .groupBy(searchAnalytics.searchQuery)
      .orderBy(desc(sql`count(*)`))
      .limit(limit);
    
    return results;
  }

  // AI Insights operations
  async getConversationMessages(userId: string): Promise<ConversationMessage[]> {
    const messages = await db
      .select()
      .from(conversationMessages)
      .where(eq(conversationMessages.userId, userId))
      .orderBy(conversationMessages.createdAt);
    return messages;
  }

  async createConversationMessage(message: InsertConversationMessage): Promise<ConversationMessage> {
    const [created] = await db.insert(conversationMessages).values(message).returning();
    return created;
  }

  async getPredictiveAlerts(userId: string): Promise<PredictiveAlert[]> {
    const alerts = await db
      .select()
      .from(predictiveAlerts)
      .where(eq(predictiveAlerts.userId, userId))
      .orderBy(desc(predictiveAlerts.createdAt));
    return alerts;
  }

  async getActivePredictiveAlerts(userId: string): Promise<PredictiveAlert[]> {
    const alerts = await db
      .select()
      .from(predictiveAlerts)
      .where(
        and(
          eq(predictiveAlerts.userId, userId),
          eq(predictiveAlerts.status, 'active')
        )
      )
      .orderBy(desc(predictiveAlerts.createdAt));
    return alerts;
  }

  async createPredictiveAlert(alert: InsertPredictiveAlert): Promise<PredictiveAlert> {
    const [created] = await db.insert(predictiveAlerts).values(alert).returning();
    return created;
  }

  async updatePredictiveAlert(id: string, updates: Partial<PredictiveAlert>): Promise<PredictiveAlert | undefined> {
    const [updated] = await db
      .update(predictiveAlerts)
      .set(updates)
      .where(eq(predictiveAlerts.id, id))
      .returning();
    return updated || undefined;
  }

  async getSmartSuggestions(userId: string): Promise<SmartSuggestion[]> {
    const suggestions = await db
      .select()
      .from(smartSuggestions)
      .where(eq(smartSuggestions.userId, userId))
      .orderBy(desc(smartSuggestions.priority), desc(smartSuggestions.createdAt));
    return suggestions;
  }

  async getActiveSmartSuggestions(userId: string): Promise<SmartSuggestion[]> {
    const suggestions = await db
      .select()
      .from(smartSuggestions)
      .where(
        and(
          eq(smartSuggestions.userId, userId),
          eq(smartSuggestions.status, 'active')
        )
      )
      .orderBy(desc(smartSuggestions.priority), desc(smartSuggestions.createdAt));
    return suggestions;
  }

  async createSmartSuggestion(suggestion: InsertSmartSuggestion): Promise<SmartSuggestion> {
    const [created] = await db.insert(smartSuggestions).values(suggestion).returning();
    return created;
  }

  async updateSmartSuggestion(id: string, updates: Partial<SmartSuggestion>): Promise<SmartSuggestion | undefined> {
    const [updated] = await db
      .update(smartSuggestions)
      .set(updates)
      .where(eq(smartSuggestions.id, id))
      .returning();
    return updated || undefined;
  }

  async getInsightsHistory(userId: string): Promise<InsightHistory[]> {
    const history = await db
      .select()
      .from(insightsHistory)
      .where(eq(insightsHistory.userId, userId))
      .orderBy(desc(insightsHistory.createdAt));
    return history;
  }

  async createInsightHistory(insight: InsertInsightHistory): Promise<InsightHistory> {
    const [created] = await db.insert(insightsHistory).values(insight).returning();
    return created;
  }

  // Notification operations
  async getNotifications(userId: string): Promise<Notification[]> {
    const notifs = await db
      .select()
      .from(notifications)
      .where(eq(notifications.userId, userId))
      .orderBy(desc(notifications.createdAt));
    return notifs;
  }

  async getUnreadNotifications(userId: string): Promise<Notification[]> {
    const notifs = await db
      .select()
      .from(notifications)
      .where(
        and(
          eq(notifications.userId, userId),
          eq(notifications.isRead, false)
        )
      )
      .orderBy(desc(notifications.createdAt));
    return notifs;
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const [created] = await db.insert(notifications).values(notification).returning();
    return created;
  }

  async markNotificationAsRead(id: string, isRead: boolean): Promise<Notification | undefined> {
    const [updated] = await db
      .update(notifications)
      .set({ isRead })
      .where(eq(notifications.id, id))
      .returning();
    return updated || undefined;
  }

  async snoozeNotification(id: string, snoozedUntil: string): Promise<Notification | undefined> {
    const [updated] = await db
      .update(notifications)
      .set({ snoozedUntil: new Date(snoozedUntil) })
      .where(eq(notifications.id, id))
      .returning();
    return updated || undefined;
  }

  async dismissNotification(id: string): Promise<void> {
    await db
      .update(notifications)
      .set({ dismissedAt: new Date() })
      .where(eq(notifications.id, id));
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    await db
      .update(notifications)
      .set({ isRead: true })
      .where(eq(notifications.userId, userId));
  }

  async clearAllNotifications(userId: string): Promise<void> {
    await db
      .delete(notifications)
      .where(eq(notifications.userId, userId));
  }
}

export const storage = new DatabaseStorage();
