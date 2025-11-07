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
  waitlistEntries,
  type WaitlistEntry,
  type InsertWaitlistEntry,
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

  // Waitlist operations
  addWaitlistEntry(email: string, name?: string): Promise<WaitlistEntry>;
  getWaitlistEntryByEmail(email: string): Promise<WaitlistEntry | undefined>;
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

  // Waitlist operations
  async addWaitlistEntry(email: string, name?: string): Promise<WaitlistEntry> {
    const [entry] = await db
      .insert(waitlistEntries)
      .values({ email: email.toLowerCase().trim(), name })
      .returning();
    return entry;
  }

  async getWaitlistEntryByEmail(email: string): Promise<WaitlistEntry | undefined> {
    const [entry] = await db
      .select()
      .from(waitlistEntries)
      .where(eq(waitlistEntries.email, email.toLowerCase().trim()));
    return entry || undefined;
  }
}

export class MemStorage implements IStorage {
  private users: Map<string, User> = new Map();
  private accounts: Map<string, Account> = new Map();
  private transactions: Map<string, Transaction> = new Map();
  private savingsGoals: Map<string, SavingsGoal> = new Map();
  private aiSuggestions: Map<string, AiSuggestion> = new Map();
  private userStatsMap: Map<string, UserStats> = new Map();
  private achievements: Map<string, Achievement> = new Map();
  private microGoals: Map<string, MicroGoal> = new Map();
  private scenarios: Map<string, Scenario> = new Map();
  private nudges: Map<string, Nudge> = new Map();
  private paydayPredictions: Map<string, PaydayPrediction> = new Map();
  private shortageAlerts: Map<string, ShortageAlert> = new Map();
  private spendingPatterns: Map<string, SpendingPattern> = new Map();
  private categoryForecasts: Map<string, CategoryForecast> = new Map();
  private spendingHabitChallenges: Map<string, SpendingHabitChallenge> = new Map();
  private spendingHabitProgress: Map<string, SpendingHabitProgress> = new Map();
  private savingsChallenges: Map<string, SavingsChallenge> = new Map();
  private userSavingsChallenges: Map<string, UserSavingsChallenge> = new Map();
  private savingsMilestones: Map<string, SavingsMilestone> = new Map();
  private organizations: Map<string, Organization> = new Map();
  private organizationMembers: Map<string, OrganizationMember> = new Map();
  private conversationMessages: Map<string, ConversationMessage> = new Map();
  private predictiveAlerts: Map<string, PredictiveAlert> = new Map();
  private smartSuggestions: Map<string, SmartSuggestion> = new Map();
  private insightsHistory: Map<string, InsightHistory> = new Map();
  private notifications: Map<string, Notification> = new Map();
  private searchAnalytics: Map<string, SearchAnalytics> = new Map();
  private phoneVerifications: Map<string, any> = new Map();
  private waitlistEntriesMap: Map<string, WaitlistEntry> = new Map();
  
  private idCounter = 0;

  constructor() {
    this.seedSampleData();
  }

  private generateId(): string {
    return `mem-${++this.idCounter}`;
  }

  private seedSampleData() {
    const now = new Date();
    const devUserId = 'dev-user-1';
    
    // Create dev user
    const devUser: User = {
      id: devUserId,
      email: 'dev@saverflow.com',
      firstName: 'Dev',
      lastName: 'User',
      profileImageUrl: null,
      subscriptionTier: 'pro',
      subscriptionStatus: 'active',
      trialEndsAt: null,
      subscriptionStartedAt: now,
      subscriptionPausedAt: null,
      subscriptionCancelledAt: null,
      billingCycle: 'monthly',
      paymentMethodLast4: '4242',
      paymentMethodBrand: 'visa',
      stripeCustomerId: null,
      stripeSubscriptionId: null,
      currentPeriodStart: now,
      currentPeriodEnd: new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000),
      subscriptionPrice: '9.99',
      organizationId: null,
      nudgePreferences: { enabled: true, frequency: 'daily' },
      lastNudgeSent: null,
      nudgeEngagementScore: 75,
      phoneNumber: null,
      phoneNumberHash: null,
      phoneNumberVerified: false,
      phoneNumberVerifiedAt: null,
      authMethod: 'oidc',
      onboardingCompleted: true,
      onboardingCompletedAt: now,
      tutorialCompleted: true,
      tutorialCompletedAt: now,
      onboardingProgress: { currentStep: 5, completedSteps: ['welcome', 'connect', 'goals', 'insights', 'complete'] },
      featureDiscoveryProgress: { discoveredFeatures: [], lastShownAt: null },
      hasSampleData: true,
      displayName: 'Dev User',
      customAvatarUrl: null,
      favoriteEmoji: '🚀',
      birthday: null,
      seasonalTheme: 'auto',
      notificationPreferences: { alerts: true, achievements: true, insights: true, system: true },
      quietHoursStart: 22,
      quietHoursEnd: 7,
      notificationFrequency: 'immediate',
      emailNotificationsEnabled: true,
      pushNotificationsEnabled: true,
      createdAt: now,
      updatedAt: now,
    };
    this.users.set(devUserId, devUser);

    // Create user stats
    const userStats: UserStats = {
      id: this.generateId(),
      userId: devUserId,
      currentStreak: 7,
      longestStreak: 12,
      lastCheckIn: now,
      totalSugggestionsApproved: 15,
      totalGoalsCompleted: 3,
      totalPointsEarned: 2500,
      level: 5,
      flowScore: 78,
      flowScoreHistory: [],
      lastFlowScoreUpdate: now,
      hotStreakActive: true,
      hotStreakDays: 5,
      longestHotStreak: 8,
      lastSavingsAction: now,
      challengesEnabled: true,
      totalChallengesCompleted: 4,
      createdAt: now,
    };
    this.userStatsMap.set(devUserId, userStats);

    // Create accounts
    const account1: Account = {
      id: 'account-1',
      userId: devUserId,
      accountName: 'Main Checking',
      accountType: 'checking',
      balance: '3247.82',
      institution: 'Chase Bank',
      lastFour: '4321',
      isConnected: true,
      lastSyncedAt: now,
      syncStatus: 'synced',
      syncLatencyMs: 250,
      syncErrorReason: null,
      providerName: 'mock',
      providerAccountId: null,
      providerAccessToken: null,
      createdAt: now,
    };

    const account2: Account = {
      id: 'account-2',
      userId: devUserId,
      accountName: 'Savings Account',
      accountType: 'savings',
      balance: '8542.15',
      institution: 'Chase Bank',
      lastFour: '8765',
      isConnected: true,
      lastSyncedAt: now,
      syncStatus: 'synced',
      syncLatencyMs: 180,
      syncErrorReason: null,
      providerName: 'mock',
      providerAccountId: null,
      providerAccessToken: null,
      createdAt: now,
    };

    this.accounts.set(account1.id, account1);
    this.accounts.set(account2.id, account2);

    // Create sample transactions
    const categories = ['Food & Dining', 'Transportation', 'Shopping', 'Entertainment', 'Utilities', 'Healthcare', 'Income'];
    const descriptions = [
      'Starbucks Coffee', 'Uber Ride', 'Amazon Purchase', 'Netflix Subscription',
      'Electric Bill', 'Pharmacy', 'Salary Deposit', 'Grocery Store',
      'Gas Station', 'Restaurant Dinner', 'Movie Tickets', 'Water Bill'
    ];

    for (let i = 0; i < 20; i++) {
      const isIncome = i % 7 === 0;
      const transaction: Transaction = {
        id: `transaction-${i + 1}`,
        accountId: i % 2 === 0 ? account1.id : account2.id,
        userId: devUserId,
        amount: isIncome ? '2500.00' : (Math.random() * 150 + 10).toFixed(2),
        description: isIncome ? 'Salary Deposit' : descriptions[i % descriptions.length],
        category: isIncome ? 'Income' : categories[i % (categories.length - 1)],
        type: isIncome ? 'income' : 'expense',
        date: new Date(now.getTime() - i * 24 * 60 * 60 * 1000),
        categoryConfidence: 95,
        categorySource: 'auto',
        reviewStatus: 'approved',
        createdAt: now,
      };
      this.transactions.set(transaction.id, transaction);
    }

    // Create savings goals
    const goal1: SavingsGoal = {
      id: 'goal-1',
      userId: devUserId,
      name: 'Emergency Fund',
      targetAmount: '10000.00',
      currentAmount: '4250.00',
      deadline: new Date(now.getTime() + 180 * 24 * 60 * 60 * 1000),
      createdAt: now,
    };

    const goal2: SavingsGoal = {
      id: 'goal-2',
      userId: devUserId,
      name: 'Vacation to Hawaii',
      targetAmount: '5000.00',
      currentAmount: '1875.00',
      deadline: new Date(now.getTime() + 120 * 24 * 60 * 60 * 1000),
      createdAt: now,
    };

    const goal3: SavingsGoal = {
      id: 'goal-3',
      userId: devUserId,
      name: 'New Laptop',
      targetAmount: '2000.00',
      currentAmount: '850.00',
      deadline: new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000),
      createdAt: now,
    };

    this.savingsGoals.set(goal1.id, goal1);
    this.savingsGoals.set(goal2.id, goal2);
    this.savingsGoals.set(goal3.id, goal3);

    // Create AI suggestions
    const suggestion1: AiSuggestion = {
      id: 'suggestion-1',
      userId: devUserId,
      suggestion: 'You spent $85 less on dining this week. Save this extra amount!',
      amount: '85.00',
      goalId: goal1.id,
      status: 'pending',
      createdAt: now,
    };

    const suggestion2: AiSuggestion = {
      id: 'suggestion-2',
      userId: devUserId,
      suggestion: 'Your income arrives soon. Consider saving 10% for your vacation goal.',
      amount: '250.00',
      goalId: goal2.id,
      status: 'pending',
      createdAt: now,
    };

    this.aiSuggestions.set(suggestion1.id, suggestion1);
    this.aiSuggestions.set(suggestion2.id, suggestion2);

    console.log('[MemStorage] Sample data seeded successfully');
    console.log(`[MemStorage] Users: ${this.users.size}, Accounts: ${this.accounts.size}, Transactions: ${this.transactions.size}, Goals: ${this.savingsGoals.size}`);
  }

  // User operations
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getAllUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async upsertUser(user: UpsertUser): Promise<User> {
    const existingUser = user.email ? await this.getUserByEmail(user.email) : undefined;
    
    if (existingUser) {
      const updated = { ...existingUser, ...user, updatedAt: new Date() };
      this.users.set(existingUser.id, updated);
      return updated;
    }
    
    const newUser: User = {
      ...user,
      id: user.id || this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    } as User;
    this.users.set(newUser.id, newUser);
    return newUser;
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.email === email);
  }

  async getUserByStripeId(stripeCustomerId: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.stripeCustomerId === stripeCustomerId);
  }

  async createUser(user: InsertUser): Promise<User> {
    const newUser: User = {
      ...user,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    } as User;
    this.users.set(newUser.id, newUser);
    return newUser;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const user = this.users.get(id);
    if (!user) return undefined;
    const updated = { ...user, ...updates, updatedAt: new Date() };
    this.users.set(id, updated);
    return updated;
  }

  async deleteUser(id: string): Promise<void> {
    this.users.delete(id);
  }

  // Account operations
  async getAccountsByUserId(userId: string): Promise<Account[]> {
    return Array.from(this.accounts.values()).filter(a => a.userId === userId);
  }

  async getAccount(id: string): Promise<Account | undefined> {
    return this.accounts.get(id);
  }

  async createAccount(account: InsertAccount): Promise<Account> {
    const newAccount: Account = {
      ...account,
      id: this.generateId(),
      createdAt: new Date(),
    } as Account;
    this.accounts.set(newAccount.id, newAccount);
    return newAccount;
  }

  async updateAccount(id: string, updates: Partial<InsertAccount>): Promise<Account | undefined> {
    const account = this.accounts.get(id);
    if (!account) return undefined;
    const updated = { ...account, ...updates };
    this.accounts.set(id, updated);
    return updated;
  }

  async updateAccountSyncStatus(id: string, status: string, latencyMs?: number, errorReason?: string): Promise<Account | undefined> {
    const account = this.accounts.get(id);
    if (!account) return undefined;
    const updated = { 
      ...account, 
      syncStatus: status as any, 
      lastSyncedAt: new Date(),
      syncLatencyMs: latencyMs || null,
      syncErrorReason: errorReason || null,
    };
    this.accounts.set(id, updated);
    return updated;
  }

  async disconnectAccount(id: string): Promise<Account | undefined> {
    const account = this.accounts.get(id);
    if (!account) return undefined;
    const updated = { ...account, isConnected: false, syncStatus: 'never' as any };
    this.accounts.set(id, updated);
    return updated;
  }

  async deleteAccount(id: string): Promise<void> {
    this.accounts.delete(id);
  }

  // Transaction operations
  async getTransactionsByUserId(userId: string): Promise<Transaction[]> {
    return Array.from(this.transactions.values())
      .filter(t => t.userId === userId)
      .sort((a, b) => b.date.getTime() - a.date.getTime());
  }

  async getTransactionsByAccountId(accountId: string): Promise<Transaction[]> {
    return Array.from(this.transactions.values())
      .filter(t => t.accountId === accountId)
      .sort((a, b) => b.date.getTime() - a.date.getTime());
  }

  async getTransaction(id: string): Promise<Transaction | undefined> {
    return this.transactions.get(id);
  }

  async getUncategorizedTransactions(userId: string): Promise<Transaction[]> {
    return Array.from(this.transactions.values())
      .filter(t => t.userId === userId && t.reviewStatus === 'pending');
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const newTransaction: Transaction = {
      ...transaction,
      id: this.generateId(),
      createdAt: new Date(),
    } as Transaction;
    this.transactions.set(newTransaction.id, newTransaction);
    return newTransaction;
  }

  async updateTransaction(id: string, updates: Partial<InsertTransaction>): Promise<Transaction | undefined> {
    const transaction = this.transactions.get(id);
    if (!transaction) return undefined;
    const updated = { ...transaction, ...updates };
    this.transactions.set(id, updated);
    return updated;
  }

  async updateTransactionCategory(id: string, category: string, confidence: number, source: string): Promise<Transaction | undefined> {
    const transaction = this.transactions.get(id);
    if (!transaction) return undefined;
    const updated = { ...transaction, category, categoryConfidence: confidence, categorySource: source };
    this.transactions.set(id, updated);
    return updated;
  }

  async updateTransactionReviewStatus(id: string, reviewStatus: string): Promise<Transaction | undefined> {
    const transaction = this.transactions.get(id);
    if (!transaction) return undefined;
    const updated = { ...transaction, reviewStatus };
    this.transactions.set(id, updated);
    return updated;
  }

  async deleteTransaction(id: string): Promise<void> {
    this.transactions.delete(id);
  }

  // Savings Goal operations
  async getGoalsByUserId(userId: string): Promise<SavingsGoal[]> {
    return Array.from(this.savingsGoals.values()).filter(g => g.userId === userId);
  }

  async getGoal(id: string): Promise<SavingsGoal | undefined> {
    return this.savingsGoals.get(id);
  }

  async createGoal(goal: InsertSavingsGoal): Promise<SavingsGoal> {
    const newGoal: SavingsGoal = {
      ...goal,
      id: this.generateId(),
      createdAt: new Date(),
    } as SavingsGoal;
    this.savingsGoals.set(newGoal.id, newGoal);
    return newGoal;
  }

  async updateGoal(id: string, currentAmount: string): Promise<SavingsGoal | undefined> {
    const goal = this.savingsGoals.get(id);
    if (!goal) return undefined;
    const updated = { ...goal, currentAmount };
    this.savingsGoals.set(id, updated);
    return updated;
  }

  async updateGoalDetails(id: string, updates: Partial<InsertSavingsGoal>): Promise<SavingsGoal | undefined> {
    const goal = this.savingsGoals.get(id);
    if (!goal) return undefined;
    const updated = { ...goal, ...updates };
    this.savingsGoals.set(id, updated);
    return updated;
  }

  async contributeToGoal(id: string, amount: string): Promise<SavingsGoal | undefined> {
    const goal = this.savingsGoals.get(id);
    if (!goal) return undefined;
    const currentAmount = parseFloat(goal.currentAmount);
    const contribution = parseFloat(amount);
    const newAmount = (currentAmount + contribution).toFixed(2);
    const updated = { ...goal, currentAmount: newAmount };
    this.savingsGoals.set(id, updated);
    return updated;
  }

  async deleteGoal(id: string): Promise<void> {
    this.savingsGoals.delete(id);
  }

  // AI Suggestion operations
  async getSuggestionsByUserId(userId: string): Promise<AiSuggestion[]> {
    return Array.from(this.aiSuggestions.values()).filter(s => s.userId === userId);
  }

  async getSuggestion(id: string): Promise<AiSuggestion | undefined> {
    return this.aiSuggestions.get(id);
  }

  async createSuggestion(suggestion: InsertAiSuggestion): Promise<AiSuggestion> {
    const newSuggestion: AiSuggestion = {
      ...suggestion,
      id: this.generateId(),
      createdAt: new Date(),
    } as AiSuggestion;
    this.aiSuggestions.set(newSuggestion.id, newSuggestion);
    return newSuggestion;
  }

  async updateSuggestionStatus(id: string, status: string): Promise<AiSuggestion | undefined> {
    const suggestion = this.aiSuggestions.get(id);
    if (!suggestion) return undefined;
    const updated = { ...suggestion, status };
    this.aiSuggestions.set(id, updated);
    return updated;
  }

  // Gamification operations
  async getUserStats(userId: string): Promise<UserStats | undefined> {
    return this.userStatsMap.get(userId);
  }

  async createUserStats(stats: InsertUserStats): Promise<UserStats> {
    const newStats: UserStats = {
      ...stats,
      id: this.generateId(),
      createdAt: new Date(),
    } as UserStats;
    this.userStatsMap.set(stats.userId, newStats);
    return newStats;
  }

  async updateUserStats(userId: string, updates: Partial<UserStats>): Promise<UserStats | undefined> {
    const stats = this.userStatsMap.get(userId);
    if (!stats) return undefined;
    const updated = { ...stats, ...updates };
    this.userStatsMap.set(userId, updated);
    return updated;
  }

  async getAchievementsByUserId(userId: string): Promise<Achievement[]> {
    return Array.from(this.achievements.values()).filter(a => a.userId === userId);
  }

  async createAchievement(achievement: InsertAchievement): Promise<Achievement> {
    const newAchievement: Achievement = {
      ...achievement,
      id: this.generateId(),
      unlockedAt: new Date(),
    } as Achievement;
    this.achievements.set(newAchievement.id, newAchievement);
    return newAchievement;
  }

  // MicroGoal operations
  async getMicroGoalsByUserId(userId: string): Promise<MicroGoal[]> {
    return Array.from(this.microGoals.values()).filter(m => m.userId === userId);
  }

  async getMicroGoal(id: string): Promise<MicroGoal | undefined> {
    return this.microGoals.get(id);
  }

  async createMicroGoal(microGoal: InsertMicroGoal): Promise<MicroGoal> {
    const newMicroGoal: MicroGoal = {
      ...microGoal,
      id: this.generateId(),
      createdAt: new Date(),
    } as MicroGoal;
    this.microGoals.set(newMicroGoal.id, newMicroGoal);
    return newMicroGoal;
  }

  async updateMicroGoal(id: string, updates: Partial<MicroGoal>): Promise<MicroGoal | undefined> {
    const microGoal = this.microGoals.get(id);
    if (!microGoal) return undefined;
    const updated = { ...microGoal, ...updates };
    this.microGoals.set(id, updated);
    return updated;
  }

  async deleteMicroGoal(id: string): Promise<void> {
    this.microGoals.delete(id);
  }

  // Scenario operations
  async getScenariosByUserId(userId: string): Promise<Scenario[]> {
    return Array.from(this.scenarios.values()).filter(s => s.userId === userId);
  }

  async getScenario(id: string): Promise<Scenario | undefined> {
    return this.scenarios.get(id);
  }

  async createScenario(scenario: InsertScenario): Promise<Scenario> {
    const newScenario: Scenario = {
      ...scenario,
      id: this.generateId(),
      createdAt: new Date(),
    } as Scenario;
    this.scenarios.set(newScenario.id, newScenario);
    return newScenario;
  }

  async deleteScenario(id: string): Promise<void> {
    this.scenarios.delete(id);
  }

  // Nudge operations
  async getNudgesByUserId(userId: string): Promise<Nudge[]> {
    return Array.from(this.nudges.values()).filter(n => n.userId === userId);
  }

  async getPendingNudges(userId: string): Promise<Nudge[]> {
    return Array.from(this.nudges.values())
      .filter(n => n.userId === userId && n.status === 'pending');
  }

  async createNudge(nudge: InsertNudge): Promise<Nudge> {
    const newNudge: Nudge = {
      ...nudge,
      id: this.generateId(),
      createdAt: new Date(),
    } as Nudge;
    this.nudges.set(newNudge.id, newNudge);
    return newNudge;
  }

  async updateNudgeStatus(id: string, status: string): Promise<Nudge | undefined> {
    const nudge = this.nudges.get(id);
    if (!nudge) return undefined;
    const updated = { ...nudge, status };
    this.nudges.set(id, updated);
    return updated;
  }

  async markNudgeActed(id: string): Promise<Nudge | undefined> {
    const nudge = this.nudges.get(id);
    if (!nudge) return undefined;
    const updated = { ...nudge, status: 'acted', actedAt: new Date() };
    this.nudges.set(id, updated);
    return updated;
  }

  // Predictive Analytics operations
  async getPaydayPrediction(userId: string): Promise<PaydayPrediction | undefined> {
    return Array.from(this.paydayPredictions.values()).find(p => p.userId === userId);
  }

  async upsertPaydayPrediction(prediction: InsertPaydayPrediction): Promise<PaydayPrediction> {
    const existing = await this.getPaydayPrediction(prediction.userId);
    if (existing) {
      const updated = { ...existing, ...prediction, updatedAt: new Date() };
      this.paydayPredictions.set(existing.id, updated);
      return updated;
    }
    const newPrediction: PaydayPrediction = {
      ...prediction,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    } as PaydayPrediction;
    this.paydayPredictions.set(newPrediction.id, newPrediction);
    return newPrediction;
  }

  async getShortageAlerts(userId: string): Promise<ShortageAlert[]> {
    return Array.from(this.shortageAlerts.values()).filter(a => a.userId === userId);
  }

  async createShortageAlert(alert: InsertShortageAlert): Promise<ShortageAlert> {
    const newAlert: ShortageAlert = {
      ...alert,
      id: this.generateId(),
      createdAt: new Date(),
    } as ShortageAlert;
    this.shortageAlerts.set(newAlert.id, newAlert);
    return newAlert;
  }

  async updateShortageAlertStatus(id: string, status: string): Promise<ShortageAlert | undefined> {
    const alert = this.shortageAlerts.get(id);
    if (!alert) return undefined;
    const updated = { ...alert, status };
    this.shortageAlerts.set(id, updated);
    return updated;
  }

  async getSpendingPatterns(userId: string): Promise<SpendingPattern[]> {
    return Array.from(this.spendingPatterns.values()).filter(p => p.userId === userId);
  }

  async upsertSpendingPattern(pattern: InsertSpendingPattern): Promise<SpendingPattern> {
    const existing = Array.from(this.spendingPatterns.values())
      .find(p => p.userId === pattern.userId && p.category === pattern.category);
    if (existing) {
      const updated = { ...existing, ...pattern };
      this.spendingPatterns.set(existing.id, updated);
      return updated;
    }
    const newPattern: SpendingPattern = {
      ...pattern,
      id: this.generateId(),
      createdAt: new Date(),
    } as SpendingPattern;
    this.spendingPatterns.set(newPattern.id, newPattern);
    return newPattern;
  }

  async getCategoryForecasts(userId: string, month?: string): Promise<CategoryForecast[]> {
    const forecasts = Array.from(this.categoryForecasts.values()).filter(f => f.userId === userId);
    if (month) {
      return forecasts.filter(f => f.month === month);
    }
    return forecasts;
  }

  async upsertCategoryForecast(forecast: InsertCategoryForecast): Promise<CategoryForecast> {
    const existing = Array.from(this.categoryForecasts.values())
      .find(f => f.userId === forecast.userId && f.category === forecast.category && f.month === forecast.month);
    if (existing) {
      const updated = { ...existing, ...forecast };
      this.categoryForecasts.set(existing.id, updated);
      return updated;
    }
    const newForecast: CategoryForecast = {
      ...forecast,
      id: this.generateId(),
      createdAt: new Date(),
    } as CategoryForecast;
    this.categoryForecasts.set(newForecast.id, newForecast);
    return newForecast;
  }

  // Spending Habits operations
  async getSpendingHabitChallenges(userId: string): Promise<SpendingHabitChallenge[]> {
    return Array.from(this.spendingHabitChallenges.values()).filter(c => c.userId === userId);
  }

  async getActiveSpendingHabitChallenges(userId: string): Promise<SpendingHabitChallenge[]> {
    return Array.from(this.spendingHabitChallenges.values())
      .filter(c => c.userId === userId && c.status === 'active');
  }

  async getSpendingHabitChallenge(id: string): Promise<SpendingHabitChallenge | undefined> {
    return this.spendingHabitChallenges.get(id);
  }

  async createSpendingHabitChallenge(challenge: InsertSpendingHabitChallenge): Promise<SpendingHabitChallenge> {
    const newChallenge: SpendingHabitChallenge = {
      ...challenge,
      id: this.generateId(),
      createdAt: new Date(),
    } as SpendingHabitChallenge;
    this.spendingHabitChallenges.set(newChallenge.id, newChallenge);
    return newChallenge;
  }

  async updateSpendingHabitChallenge(id: string, updates: Partial<SpendingHabitChallenge>): Promise<SpendingHabitChallenge | undefined> {
    const challenge = this.spendingHabitChallenges.get(id);
    if (!challenge) return undefined;
    const updated = { ...challenge, ...updates };
    this.spendingHabitChallenges.set(id, updated);
    return updated;
  }

  async getSpendingHabitProgress(challengeId: string): Promise<SpendingHabitProgress[]> {
    return Array.from(this.spendingHabitProgress.values())
      .filter(p => p.challengeId === challengeId);
  }

  async createSpendingHabitProgress(progress: InsertSpendingHabitProgress): Promise<SpendingHabitProgress> {
    const newProgress: SpendingHabitProgress = {
      ...progress,
      id: this.generateId(),
      createdAt: new Date(),
    } as SpendingHabitProgress;
    this.spendingHabitProgress.set(newProgress.id, newProgress);
    return newProgress;
  }

  // Savings Challenges operations
  async getAllSavingsChallenges(): Promise<SavingsChallenge[]> {
    return Array.from(this.savingsChallenges.values());
  }

  async getActiveSavingsChallenges(): Promise<SavingsChallenge[]> {
    return Array.from(this.savingsChallenges.values())
      .filter(c => c.status === 'active');
  }

  async getSavingsChallenge(id: string): Promise<SavingsChallenge | undefined> {
    return this.savingsChallenges.get(id);
  }

  async createSavingsChallenge(challenge: InsertSavingsChallenge): Promise<SavingsChallenge> {
    const newChallenge: SavingsChallenge = {
      ...challenge,
      id: this.generateId(),
      createdAt: new Date(),
    } as SavingsChallenge;
    this.savingsChallenges.set(newChallenge.id, newChallenge);
    return newChallenge;
  }

  async updateSavingsChallenge(id: string, updates: Partial<SavingsChallenge>): Promise<SavingsChallenge | undefined> {
    const challenge = this.savingsChallenges.get(id);
    if (!challenge) return undefined;
    const updated = { ...challenge, ...updates };
    this.savingsChallenges.set(id, updated);
    return updated;
  }

  async getUserSavingsChallenges(userId: string): Promise<UserSavingsChallenge[]> {
    return Array.from(this.userSavingsChallenges.values())
      .filter(c => c.userId === userId);
  }

  async getActiveUserSavingsChallenges(userId: string): Promise<UserSavingsChallenge[]> {
    return Array.from(this.userSavingsChallenges.values())
      .filter(c => c.userId === userId && c.status === 'active');
  }

  async getUserSavingsChallenge(id: string): Promise<UserSavingsChallenge | undefined> {
    return this.userSavingsChallenges.get(id);
  }

  async createUserSavingsChallenge(userChallenge: InsertUserSavingsChallenge): Promise<UserSavingsChallenge> {
    const newUserChallenge: UserSavingsChallenge = {
      ...userChallenge,
      id: this.generateId(),
      createdAt: new Date(),
    } as UserSavingsChallenge;
    this.userSavingsChallenges.set(newUserChallenge.id, newUserChallenge);
    return newUserChallenge;
  }

  async updateUserSavingsChallenge(id: string, updates: Partial<UserSavingsChallenge>): Promise<UserSavingsChallenge | undefined> {
    const userChallenge = this.userSavingsChallenges.get(id);
    if (!userChallenge) return undefined;
    const updated = { ...userChallenge, ...updates };
    this.userSavingsChallenges.set(id, updated);
    return updated;
  }

  async getUserMilestones(userId: string): Promise<SavingsMilestone[]> {
    return Array.from(this.savingsMilestones.values())
      .filter(m => m.userId === userId);
  }

  async createMilestone(milestone: InsertSavingsMilestone): Promise<SavingsMilestone> {
    const newMilestone: SavingsMilestone = {
      ...milestone,
      id: this.generateId(),
      createdAt: new Date(),
    } as SavingsMilestone;
    this.savingsMilestones.set(newMilestone.id, newMilestone);
    return newMilestone;
  }

  async updateMilestone(id: string, updates: Partial<SavingsMilestone>): Promise<SavingsMilestone | undefined> {
    const milestone = this.savingsMilestones.get(id);
    if (!milestone) return undefined;
    const updated = { ...milestone, ...updates };
    this.savingsMilestones.set(id, updated);
    return updated;
  }

  // AI Insights operations
  async getConversationMessages(userId: string): Promise<ConversationMessage[]> {
    return Array.from(this.conversationMessages.values())
      .filter(m => m.userId === userId)
      .sort((a, b) => a.createdAt.getTime() - b.createdAt.getTime());
  }

  async createConversationMessage(message: InsertConversationMessage): Promise<ConversationMessage> {
    const newMessage: ConversationMessage = {
      ...message,
      id: this.generateId(),
      createdAt: new Date(),
    } as ConversationMessage;
    this.conversationMessages.set(newMessage.id, newMessage);
    return newMessage;
  }

  async getPredictiveAlerts(userId: string): Promise<PredictiveAlert[]> {
    return Array.from(this.predictiveAlerts.values())
      .filter(a => a.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getActivePredictiveAlerts(userId: string): Promise<PredictiveAlert[]> {
    return Array.from(this.predictiveAlerts.values())
      .filter(a => a.userId === userId && a.status === 'active')
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createPredictiveAlert(alert: InsertPredictiveAlert): Promise<PredictiveAlert> {
    const newAlert: PredictiveAlert = {
      ...alert,
      id: this.generateId(),
      createdAt: new Date(),
    } as PredictiveAlert;
    this.predictiveAlerts.set(newAlert.id, newAlert);
    return newAlert;
  }

  async updatePredictiveAlert(id: string, updates: Partial<PredictiveAlert>): Promise<PredictiveAlert | undefined> {
    const alert = this.predictiveAlerts.get(id);
    if (!alert) return undefined;
    const updated = { ...alert, ...updates };
    this.predictiveAlerts.set(id, updated);
    return updated;
  }

  async getSmartSuggestions(userId: string): Promise<SmartSuggestion[]> {
    return Array.from(this.smartSuggestions.values())
      .filter(s => s.userId === userId)
      .sort((a, b) => {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        const aPriority = priorityOrder[s.priority as keyof typeof priorityOrder] || 999;
        const bPriority = priorityOrder[s.priority as keyof typeof priorityOrder] || 999;
        if (aPriority !== bPriority) return aPriority - bPriority;
        return b.createdAt.getTime() - a.createdAt.getTime();
      });
  }

  async getActiveSmartSuggestions(userId: string): Promise<SmartSuggestion[]> {
    return Array.from(this.smartSuggestions.values())
      .filter(s => s.userId === userId && s.status === 'active')
      .sort((a, b) => {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        const aPriority = priorityOrder[s.priority as keyof typeof priorityOrder] || 999;
        const bPriority = priorityOrder[s.priority as keyof typeof priorityOrder] || 999;
        if (aPriority !== bPriority) return aPriority - bPriority;
        return b.createdAt.getTime() - a.createdAt.getTime();
      });
  }

  async createSmartSuggestion(suggestion: InsertSmartSuggestion): Promise<SmartSuggestion> {
    const newSuggestion: SmartSuggestion = {
      ...suggestion,
      id: this.generateId(),
      createdAt: new Date(),
    } as SmartSuggestion;
    this.smartSuggestions.set(newSuggestion.id, newSuggestion);
    return newSuggestion;
  }

  async updateSmartSuggestion(id: string, updates: Partial<SmartSuggestion>): Promise<SmartSuggestion | undefined> {
    const suggestion = this.smartSuggestions.get(id);
    if (!suggestion) return undefined;
    const updated = { ...suggestion, ...updates };
    this.smartSuggestions.set(id, updated);
    return updated;
  }

  async getInsightsHistory(userId: string): Promise<InsightHistory[]> {
    return Array.from(this.insightsHistory.values())
      .filter(i => i.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createInsightHistory(insight: InsertInsightHistory): Promise<InsightHistory> {
    const newInsight: InsightHistory = {
      ...insight,
      id: this.generateId(),
      createdAt: new Date(),
    } as InsightHistory;
    this.insightsHistory.set(newInsight.id, newInsight);
    return newInsight;
  }

  // Organization operations
  async getOrganization(id: string): Promise<Organization | undefined> {
    return this.organizations.get(id);
  }

  async getOrganizationByOwnerId(ownerId: string): Promise<Organization | undefined> {
    return Array.from(this.organizations.values()).find(o => o.ownerId === ownerId);
  }

  async createOrganization(org: InsertOrganization): Promise<Organization> {
    const newOrg: Organization = {
      ...org,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    } as Organization;
    this.organizations.set(newOrg.id, newOrg);
    return newOrg;
  }

  async updateOrganization(id: string, updates: Partial<Organization>): Promise<Organization | undefined> {
    const org = this.organizations.get(id);
    if (!org) return undefined;
    const updated = { ...org, ...updates, updatedAt: new Date() };
    this.organizations.set(id, updated);
    return updated;
  }

  async deleteOrganization(id: string): Promise<void> {
    this.organizations.delete(id);
  }

  async incrementOrganizationSeats(id: string, delta: number): Promise<Organization | undefined> {
    const org = this.organizations.get(id);
    if (!org) return undefined;
    const updated = { ...org, usedSeats: org.usedSeats + delta, updatedAt: new Date() };
    this.organizations.set(id, updated);
    return updated;
  }

  // Organization member operations
  async getOrganizationMembers(organizationId: string): Promise<OrganizationMember[]> {
    return Array.from(this.organizationMembers.values())
      .filter(m => m.organizationId === organizationId);
  }

  async getOrganizationMember(id: string): Promise<OrganizationMember | undefined> {
    return this.organizationMembers.get(id);
  }

  async getOrganizationMemberByUserId(organizationId: string, userId: string): Promise<OrganizationMember | undefined> {
    return Array.from(this.organizationMembers.values())
      .find(m => m.organizationId === organizationId && m.userId === userId);
  }

  async createOrganizationMember(member: InsertOrganizationMember): Promise<OrganizationMember> {
    const newMember: OrganizationMember = {
      ...member,
      id: this.generateId(),
      createdAt: new Date(),
    } as OrganizationMember;
    this.organizationMembers.set(newMember.id, newMember);
    return newMember;
  }

  async updateOrganizationMember(id: string, updates: Partial<OrganizationMember>): Promise<OrganizationMember | undefined> {
    const member = this.organizationMembers.get(id);
    if (!member) return undefined;
    const updated = { ...member, ...updates };
    this.organizationMembers.set(id, updated);
    return updated;
  }

  async removeOrganizationMember(id: string): Promise<void> {
    this.organizationMembers.delete(id);
  }

  // SMS Authentication operations
  async createPhoneVerification(verification: any): Promise<any> {
    const newVerification = {
      ...verification,
      id: this.generateId(),
      createdAt: new Date(),
    };
    this.phoneVerifications.set(newVerification.id, newVerification);
    return newVerification;
  }

  async findPhoneVerification(phoneNumber: string, hashedCode: string): Promise<any> {
    return Array.from(this.phoneVerifications.values())
      .find(v => v.phoneNumber === phoneNumber && v.hashedCode === hashedCode && !v.verified);
  }

  async markPhoneVerificationAsVerified(id: string): Promise<void> {
    const verification = this.phoneVerifications.get(id);
    if (verification) {
      verification.verified = true;
      verification.verifiedAt = new Date();
    }
  }

  async getRecentPhoneVerifications(phoneNumber: string, ipAddress: string, minutes: number): Promise<number> {
    const cutoff = new Date(Date.now() - minutes * 60 * 1000);
    return Array.from(this.phoneVerifications.values())
      .filter(v => v.phoneNumber === phoneNumber && v.ipAddress === ipAddress && v.createdAt > cutoff)
      .length;
  }

  async getRecentPhoneVerificationsByPhone(phoneNumber: string, minutes: number): Promise<number> {
    const cutoff = new Date(Date.now() - minutes * 60 * 1000);
    return Array.from(this.phoneVerifications.values())
      .filter(v => v.phoneNumber === phoneNumber && v.createdAt > cutoff)
      .length;
  }

  async getRecentPhoneVerificationsByIP(ipAddress: string, minutes: number): Promise<number> {
    const cutoff = new Date(Date.now() - minutes * 60 * 1000);
    return Array.from(this.phoneVerifications.values())
      .filter(v => v.ipAddress === ipAddress && v.createdAt > cutoff)
      .length;
  }

  async cleanupExpiredPhoneVerifications(): Promise<void> {
    const cutoff = new Date(Date.now() - 15 * 60 * 1000);
    Array.from(this.phoneVerifications.entries()).forEach(([id, v]) => {
      if (v.createdAt < cutoff) {
        this.phoneVerifications.delete(id);
      }
    });
  }

  async findUserByPhone(phoneNumber: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(u => u.phoneNumber === phoneNumber);
  }

  async createUserWithPhone(data: any): Promise<User> {
    const newUser: User = {
      ...data,
      id: this.generateId(),
      createdAt: new Date(),
      updatedAt: new Date(),
    };
    this.users.set(newUser.id, newUser);
    return newUser;
  }

  async updateUserPhoneVerification(userId: string, updates: any): Promise<void> {
    const user = this.users.get(userId);
    if (user) {
      Object.assign(user, updates, { updatedAt: new Date() });
    }
  }

  // Search Analytics operations
  async trackSearch(analytics: InsertSearchAnalytics): Promise<SearchAnalytics> {
    const newAnalytics: SearchAnalytics = {
      ...analytics,
      id: this.generateId(),
      createdAt: new Date(),
    } as SearchAnalytics;
    this.searchAnalytics.set(newAnalytics.id, newAnalytics);
    return newAnalytics;
  }

  async updateSearchClick(searchId: string, resultType: string, resultId: string): Promise<SearchAnalytics | undefined> {
    const analytics = this.searchAnalytics.get(searchId);
    if (!analytics) return undefined;
    const updated = { ...analytics, clickedResultType: resultType, clickedResultId: resultId };
    this.searchAnalytics.set(searchId, updated);
    return updated;
  }

  async getPopularSearches(limit = 10): Promise<Array<{ query: string; count: number }>> {
    const queryMap = new Map<string, number>();
    Array.from(this.searchAnalytics.values()).forEach(a => {
      const count = queryMap.get(a.query) || 0;
      queryMap.set(a.query, count + 1);
    });
    return Array.from(queryMap.entries())
      .map(([query, count]) => ({ query, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }

  async getFailedSearches(limit = 10): Promise<Array<{ query: string; count: number }>> {
    const queryMap = new Map<string, number>();
    Array.from(this.searchAnalytics.values())
      .filter(a => a.resultsCount === 0)
      .forEach(a => {
        const count = queryMap.get(a.query) || 0;
        queryMap.set(a.query, count + 1);
      });
    return Array.from(queryMap.entries())
      .map(([query, count]) => ({ query, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, limit);
  }

  // Notification operations
  async getNotifications(userId: string): Promise<Notification[]> {
    return Array.from(this.notifications.values())
      .filter(n => n.userId === userId)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getUnreadNotifications(userId: string): Promise<Notification[]> {
    return Array.from(this.notifications.values())
      .filter(n => n.userId === userId && !n.isRead)
      .sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async createNotification(notification: InsertNotification): Promise<Notification> {
    const newNotification: Notification = {
      ...notification,
      id: this.generateId(),
      createdAt: new Date(),
    } as Notification;
    this.notifications.set(newNotification.id, newNotification);
    return newNotification;
  }

  async markNotificationAsRead(id: string, isRead: boolean): Promise<Notification | undefined> {
    const notification = this.notifications.get(id);
    if (!notification) return undefined;
    const updated = { ...notification, isRead };
    this.notifications.set(id, updated);
    return updated;
  }

  async snoozeNotification(id: string, snoozedUntil: string): Promise<Notification | undefined> {
    const notification = this.notifications.get(id);
    if (!notification) return undefined;
    const updated = { ...notification, snoozedUntil: new Date(snoozedUntil) };
    this.notifications.set(id, updated);
    return updated;
  }

  async dismissNotification(id: string): Promise<void> {
    const notification = this.notifications.get(id);
    if (notification) {
      notification.dismissedAt = new Date();
    }
  }

  async markAllNotificationsAsRead(userId: string): Promise<void> {
    Array.from(this.notifications.values())
      .filter(n => n.userId === userId)
      .forEach(n => { n.isRead = true; });
  }

  async clearAllNotifications(userId: string): Promise<void> {
    const toDelete: string[] = [];
    this.notifications.forEach((n, id) => {
      if (n.userId === userId) toDelete.push(id);
    });
    toDelete.forEach(id => this.notifications.delete(id));
  }

  // Waitlist operations
  async addWaitlistEntry(email: string, name?: string): Promise<WaitlistEntry> {
    const normalizedEmail = email.toLowerCase().trim();
    const newEntry: WaitlistEntry = {
      id: ++this.idCounter,
      email: normalizedEmail,
      name: name || null,
      createdAt: new Date(),
    };
    this.waitlistEntriesMap.set(normalizedEmail, newEntry);
    return newEntry;
  }

  async getWaitlistEntryByEmail(email: string): Promise<WaitlistEntry | undefined> {
    const normalizedEmail = email.toLowerCase().trim();
    return this.waitlistEntriesMap.get(normalizedEmail);
  }
}

export const storage: IStorage = process.env.NODE_ENV === 'development' 
  ? new MemStorage() 
  : new DatabaseStorage();
