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
} from "@shared/schema";
import { db } from "./db";
import { eq, desc } from "drizzle-orm";

export interface IStorage {
  // User operations - Replit Auth
  getUser(id: string): Promise<User | undefined>;
  upsertUser(user: UpsertUser): Promise<User>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: string): Promise<void>;

  // Account operations
  getAccountsByUserId(userId: string): Promise<Account[]>;
  getAccount(id: string): Promise<Account | undefined>;
  createAccount(account: InsertAccount): Promise<Account>;
  disconnectAccount(id: string): Promise<Account | undefined>;
  deleteAccount(id: string): Promise<void>;

  // Transaction operations
  getTransactionsByUserId(userId: string): Promise<Transaction[]>;
  getTransactionsByAccountId(accountId: string): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;

  // Savings Goal operations
  getGoalsByUserId(userId: string): Promise<SavingsGoal[]>;
  getGoal(id: string): Promise<SavingsGoal | undefined>;
  createGoal(goal: InsertSavingsGoal): Promise<SavingsGoal>;
  updateGoal(id: string, currentAmount: string): Promise<SavingsGoal | undefined>;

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
}

export class DatabaseStorage implements IStorage {
  // User operations - Replit Auth
  async getUser(id: string): Promise<User | undefined> {
    const [user] = await db.select().from(users).where(eq(users.id, id));
    return user || undefined;
  }

  async upsertUser(userData: UpsertUser): Promise<User> {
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
    return user || undefined;
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const [user] = await db.insert(users).values(insertUser).returning();
    return user;
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const [user] = await db
      .update(users)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(users.id, id))
      .returning();
    return user || undefined;
  }

  async deleteUser(id: string): Promise<void> {
    await db.delete(users).where(eq(users.id, id));
  }

  // Account operations
  async getAccountsByUserId(userId: string): Promise<Account[]> {
    return await db.select().from(accounts).where(eq(accounts.userId, userId));
  }

  async getAccount(id: string): Promise<Account | undefined> {
    const [account] = await db.select().from(accounts).where(eq(accounts.id, id));
    return account || undefined;
  }

  async createAccount(insertAccount: InsertAccount): Promise<Account> {
    const [account] = await db.insert(accounts).values(insertAccount).returning();
    return account;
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

  async createTransaction(insertTransaction: InsertTransaction): Promise<Transaction> {
    const [transaction] = await db.insert(transactions).values(insertTransaction).returning();
    return transaction;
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
}

export const storage = new DatabaseStorage();
