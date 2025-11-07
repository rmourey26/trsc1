import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, integer, decimal, boolean, jsonb, index } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Session storage table for Replit Auth
// Reference: blueprint:javascript_log_in_with_replit
export const sessions = pgTable(
  "sessions",
  {
    sid: varchar("sid").primaryKey(),
    sess: jsonb("sess").notNull(),
    expire: timestamp("expire").notNull(),
  },
  (table) => [index("IDX_session_expire").on(table.expire)],
);

// Users table - Updated for Replit Auth
// Reference: blueprint:javascript_log_in_with_replit
export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: varchar("email").unique(),
  firstName: varchar("first_name"),
  lastName: varchar("last_name"),
  profileImageUrl: varchar("profile_image_url"),
  // SaverFlow-specific fields
  subscriptionTier: text("subscription_tier").notNull().default("free_trial"), // free_trial, plus, pro, business
  subscriptionStatus: text("subscription_status").notNull().default("active"), // active, paused, cancelled
  trialEndsAt: timestamp("trial_ends_at"),
  subscriptionStartedAt: timestamp("subscription_started_at"),
  subscriptionPausedAt: timestamp("subscription_paused_at"),
  subscriptionCancelledAt: timestamp("subscription_cancelled_at"),
  billingCycle: text("billing_cycle"), // monthly, yearly
  paymentMethodLast4: text("payment_method_last4"), // last 4 digits of card
  paymentMethodBrand: text("payment_method_brand"), // visa, mastercard, amex
  // Stripe integration fields for prorated refunds
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  subscriptionPrice: decimal("subscription_price", { precision: 10, scale: 2 }), // Monthly price in dollars
  // Business plan fields
  organizationId: varchar("organization_id").references(() => organizations.id, { onDelete: "set null" }), // Links to organization for business plan users
  // AI Nudges System™ fields
  nudgePreferences: jsonb("nudge_preferences"), // {enabled: boolean, frequency: string}
  lastNudgeSent: timestamp("last_nudge_sent"),
  nudgeEngagementScore: integer("nudge_engagement_score").default(50).notNull(), // 0-100
  // SMS Authentication fields
  phoneNumber: text("phone_number"), // Encrypted phone number
  phoneNumberHash: text("phone_number_hash"), // SHA-256 hash for deterministic queries
  phoneNumberVerified: boolean("phone_number_verified").default(false).notNull(),
  phoneNumberVerifiedAt: timestamp("phone_number_verified_at"),
  authMethod: text("auth_method").default("oidc").notNull(), // oidc, sms, both
  // Onboarding & Tutorial fields
  onboardingCompleted: boolean("onboarding_completed").default(false).notNull(),
  onboardingCompletedAt: timestamp("onboarding_completed_at"),
  tutorialCompleted: boolean("tutorial_completed").default(false).notNull(),
  tutorialCompletedAt: timestamp("tutorial_completed_at"),
  onboardingProgress: jsonb("onboarding_progress"), // {currentStep: number, completedSteps: string[]}
  featureDiscoveryProgress: jsonb("feature_discovery_progress"), // {discoveredFeatures: string[], lastShownAt: timestamp}
  hasSampleData: boolean("has_sample_data").default(false).notNull(),
  // Personal Touches fields
  displayName: text("display_name"), // Custom display name
  customAvatarUrl: text("custom_avatar_url"), // Custom uploaded avatar URL
  favoriteEmoji: text("favorite_emoji"), // Favorite emoji/icon
  birthday: timestamp("birthday"), // Birthday for celebrations
  seasonalTheme: text("seasonal_theme"), // spring, summer, fall, winter, auto
  // Notification Preferences
  notificationPreferences: jsonb("notification_preferences"), // {alerts: bool, achievements: bool, insights: bool, system: bool}
  quietHoursStart: integer("quiet_hours_start").default(22), // 10pm (22:00)
  quietHoursEnd: integer("quiet_hours_end").default(7), // 7am
  notificationFrequency: text("notification_frequency").default("immediate"), // immediate, daily_digest, weekly
  emailNotificationsEnabled: boolean("email_notifications_enabled").default(false).notNull(),
  pushNotificationsEnabled: boolean("push_notifications_enabled").default(true).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_users_stripe_customer_id").on(table.stripeCustomerId),
  index("idx_users_phone_number_hash").on(table.phoneNumberHash),
  index("idx_users_organization_id").on(table.organizationId),
]);

// Organizations table for Business Plan
export const organizations = pgTable("organizations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  // Owner is the admin who created and pays for the organization
  ownerId: varchar("owner_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  // Subscription details (billing happens at org level for business plan)
  subscriptionTier: text("subscription_tier").notNull().default("business"), // business
  subscriptionStatus: text("subscription_status").notNull().default("active"), // active, paused, cancelled
  billingCycle: text("billing_cycle").notNull(), // monthly, yearly
  // Stripe integration
  stripeCustomerId: text("stripe_customer_id"),
  stripeSubscriptionId: text("stripe_subscription_id"),
  currentPeriodStart: timestamp("current_period_start"),
  currentPeriodEnd: timestamp("current_period_end"),
  subscriptionPrice: decimal("subscription_price", { precision: 10, scale: 2 }), // Monthly price
  // Team limits
  maxSeats: integer("max_seats").notNull().default(3), // 1 admin + 2 team members for business plan
  usedSeats: integer("used_seats").notNull().default(1), // Start with 1 (the admin)
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

// Organization members table for Business Plan
export const organizationMembers = pgTable("organization_members", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  organizationId: varchar("organization_id").notNull().references(() => organizations.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: text("role").notNull(), // admin, member
  invitedByUserId: varchar("invited_by_user_id").references(() => users.id, { onDelete: "set null" }),
  invitedAt: timestamp("invited_at").defaultNow().notNull(),
  joinedAt: timestamp("joined_at"),
  status: text("status").notNull().default("active"), // active, invited, removed
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_organization_members_org_id").on(table.organizationId),
  index("idx_organization_members_user_id").on(table.userId),
  index("idx_organization_members_org_status").on(table.organizationId, table.status),
]);

// Bank accounts table (mocked for MVP)
export const accounts = pgTable("accounts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  accountName: text("account_name").notNull(),
  accountType: text("account_type").notNull(), // checking, savings, credit
  balance: decimal("balance", { precision: 12, scale: 2 }).notNull(),
  institution: text("institution").notNull(),
  lastFour: text("last_four").notNull(),
  isConnected: boolean("is_connected").default(true).notNull(),
  // CashPulse™ Sync fields
  lastSyncedAt: timestamp("last_synced_at").defaultNow().notNull(),
  syncStatus: text("sync_status").default("synced").notNull().$type<"synced" | "syncing" | "error" | "never">(), // synced, syncing, error, never
  syncLatencyMs: integer("sync_latency_ms"), // time taken for last sync
  syncErrorReason: text("sync_error_reason"), // error message if sync failed
  // Open Banking provider fields
  providerName: text("provider_name"), // plaid, mock, tink, finicity, etc.
  providerAccountId: text("provider_account_id"), // Account ID from the provider
  providerAccessToken: text("provider_access_token"), // Access token (AES-256-GCM encrypted at rest)
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_accounts_user_id").on(table.userId),
]);

// Transactions table
export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  accountId: varchar("account_id").notNull().references(() => accounts.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  description: text("description").notNull(),
  category: text("category").notNull(),
  type: text("type").notNull(), // income, expense
  date: timestamp("date").notNull(),
  // AutoCategorize+™ fields
  categoryConfidence: integer("category_confidence").default(100).notNull(), // 0-100
  categorySource: text("category_source").default("manual").notNull(), // auto, manual
  reviewStatus: text("review_status").default("approved").notNull(), // pending, approved, rejected
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_transactions_user_id").on(table.userId),
  index("idx_transactions_account_id").on(table.accountId),
  index("idx_transactions_date_desc").on(table.date.desc()),
  index("idx_transactions_user_date").on(table.userId, table.date.desc()),
]);

// Savings goals table
export const savingsGoals = pgTable("savings_goals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  targetAmount: decimal("target_amount", { precision: 12, scale: 2 }).notNull(),
  currentAmount: decimal("current_amount", { precision: 12, scale: 2 }).default("0").notNull(),
  deadline: timestamp("deadline"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_savings_goals_user_id").on(table.userId),
]);

// AI suggestions table
export const aiSuggestions = pgTable("ai_suggestions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  suggestion: text("suggestion").notNull(),
  amount: decimal("amount", { precision: 12, scale: 2 }).notNull(),
  goalId: varchar("goal_id").references(() => savingsGoals.id, { onDelete: "set null" }),
  status: text("status").notNull().default("pending"), // pending, approved, dismissed
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_ai_suggestions_user_id").on(table.userId),
]);

// User stats for gamification
export const userStats = pgTable("user_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  currentStreak: integer("current_streak").default(0).notNull(),
  longestStreak: integer("longest_streak").default(0).notNull(),
  lastCheckIn: timestamp("last_check_in"),
  totalSugggestionsApproved: integer("total_suggestions_approved").default(0).notNull(),
  totalGoalsCompleted: integer("total_goals_completed").default(0).notNull(),
  totalPointsEarned: integer("total_points_earned").default(0).notNull(),
  level: integer("level").default(1).notNull(),
  // FlowScore™ fields
  flowScore: integer("flow_score").default(0).notNull(), // 0-100 wellness score
  flowScoreHistory: jsonb("flow_score_history").default([]).notNull(), // [{timestamp, score}]
  lastFlowScoreUpdate: timestamp("last_flow_score_update"),
  // Savings Challenges™ hot streak tracking
  hotStreakActive: boolean("hot_streak_active").default(false).notNull(), // 3+ consecutive days of savings
  hotStreakDays: integer("hot_streak_days").default(0).notNull(), // current consecutive savings days
  longestHotStreak: integer("longest_hot_streak").default(0).notNull(), // record hot streak
  lastSavingsAction: timestamp("last_savings_action"), // last time user saved money
  challengesEnabled: boolean("challenges_enabled").default(true).notNull(), // opt-in for challenges
  totalChallengesCompleted: integer("total_challenges_completed").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_user_stats_user_id").on(table.userId),
]);

// Achievements table
export const achievements = pgTable("achievements", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  achievementType: text("achievement_type").notNull(), // first_goal, streak_7, suggestions_10, etc
  title: text("title").notNull(),
  description: text("description").notNull(),
  icon: text("icon").notNull(),
  pointsAwarded: integer("points_awarded").default(0).notNull(),
  unlockedAt: timestamp("unlocked_at").defaultNow().notNull(),
}, (table) => [
  index("idx_achievements_user_id").on(table.userId),
]);

// MicroGoal™ Automation table
export const microGoals = pgTable("micro_goals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  triggerType: text("trigger_type").notNull(), // daily_spend_under, no_spend_category, income_received
  triggerCondition: jsonb("trigger_condition").notNull(), // {category: 'food', threshold: 20}
  saveAmount: decimal("save_amount", { precision: 12, scale: 2 }).notNull(),
  recommendedContribution: decimal("recommended_contribution", { precision: 12, scale: 2 }), // AI-suggested amount
  progressHistory: jsonb("progress_history").default([]).notNull(), // [{date, amount}]
  isActive: boolean("is_active").default(true).notNull(),
  timesTriggered: integer("times_triggered").default(0).notNull(),
  totalSaved: decimal("total_saved", { precision: 12, scale: 2 }).default("0").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_micro_goals_user_id").on(table.userId),
]);

// Scenario Builder 2.0™ table
export const scenarios = pgTable("scenarios", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  changes: jsonb("changes").notNull(), // [{type: 'rent', amount: 1500, startDate: ...}]
  baselineBalance: decimal("baseline_balance", { precision: 12, scale: 2 }).notNull(),
  projectedBalance30: decimal("projected_balance_30", { precision: 12, scale: 2 }).notNull(),
  projectedBalance60: decimal("projected_balance_60", { precision: 12, scale: 2 }).notNull(),
  projectedBalance90: decimal("projected_balance_90", { precision: 12, scale: 2 }).notNull(),
  riskBand: text("risk_band"), // low, medium, high
  flowScoreImpact: integer("flow_score_impact"), // -20 to +20
  confidenceLevel: integer("confidence_level").default(75).notNull(), // 0-100
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_scenarios_user_id").on(table.userId),
]);

// AI Nudges System™ table
export const nudges = pgTable("nudges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  nudgeType: text("nudge_type").notNull(), // forecast_risk, score_drop, saving_opportunity, streak_reminder
  title: text("title").notNull(),
  message: text("message").notNull(),
  priority: text("priority").default("medium").notNull(), // low, medium, high, urgent
  payload: jsonb("payload"), // {goalId, amount, etc}
  status: text("status").default("pending").notNull(), // pending, sent, dismissed, acted
  sendAt: timestamp("send_at").notNull(),
  sentAt: timestamp("sent_at"),
  actedAt: timestamp("acted_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_nudges_user_id").on(table.userId),
  index("idx_nudges_user_status_sendat").on(table.userId, table.status, table.sendAt),
]);

// Payday predictions table
export const paydayPredictions = pgTable("payday_predictions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().unique().references(() => users.id, { onDelete: "cascade" }),
  paydayType: text("payday_type").notNull(), // weekly, biweekly, semimonthly, monthly
  nextPaydayDate: timestamp("next_payday_date").notNull(),
  confidence: integer("confidence").default(0).notNull(), // 0-100
  averageAmount: decimal("average_amount", { precision: 12, scale: 2 }).notNull(),
  lastDetectedAt: timestamp("last_detected_at").defaultNow().notNull(),
  paymentHistory: jsonb("payment_history").default([]).notNull(), // [{date, amount}]
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_payday_predictions_user_id").on(table.userId),
]);

// Shortage alerts table
export const shortageAlerts = pgTable("shortage_alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  alertDate: timestamp("alert_date").notNull(),
  projectedShortfall: decimal("projected_shortfall", { precision: 12, scale: 2 }).notNull(),
  confidence: integer("confidence").default(0).notNull(), // 0-100
  reason: text("reason").notNull(), // "Rent payment due on 3/15, projected balance: -$200"
  status: text("status").default("active").notNull(), // active, dismissed, resolved
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_shortage_alerts_user_id").on(table.userId),
]);

// Spending patterns table
export const spendingPatterns = pgTable("spending_patterns", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  category: text("category").notNull(),
  averageMonthly: decimal("average_monthly", { precision: 12, scale: 2 }).notNull(),
  trend: text("trend").notNull(), // increasing, stable, decreasing
  trendPercentage: decimal("trend_percentage", { precision: 5, scale: 2 }), // +15.5 or -8.2
  peakDay: text("peak_day"), // monday, tuesday, etc
  topMerchant: text("top_merchant"),
  topMerchantAmount: decimal("top_merchant_amount", { precision: 12, scale: 2 }),
  lastUpdated: timestamp("last_updated").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_spending_patterns_user_id").on(table.userId),
]);

// Category forecasts table
export const categoryForecasts = pgTable("category_forecasts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  category: text("category").notNull(),
  forecastMonth: text("forecast_month").notNull(), // "2025-03"
  predictedAmount: decimal("predicted_amount", { precision: 12, scale: 2 }).notNull(),
  confidence: integer("confidence").default(0).notNull(), // 0-100
  comparisonToAverage: decimal("comparison_to_average", { precision: 5, scale: 2 }), // +12.5 or -5.3
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_category_forecasts_user_id").on(table.userId),
  index("idx_category_forecasts_user_month").on(table.userId, table.forecastMonth),
]);

// Spending Habits™ challenges table
export const spendingHabitChallenges = pgTable("spending_habit_challenges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  title: text("title").notNull(), // Human-readable challenge title
  description: text("description").notNull(), // Challenge description
  challengeType: text("challenge_type").notNull(), // reduce_category, no_spend_category, daily_limit
  targetCategory: text("target_category").notNull(), // Food & Dining, Shopping, etc
  challengeGoal: jsonb("challenge_goal").notNull(), // {type: 'reduce', percent: 25} or {type: 'no_spend', days: 7}
  durationDays: integer("duration_days").notNull(),
  startDate: timestamp("start_date").notNull(),
  endDate: timestamp("end_date").notNull(),
  status: text("status").default("active").notNull(), // active, completed, failed, abandoned
  baselineAmount: decimal("baseline_amount", { precision: 12, scale: 2 }), // amount before challenge
  currentAmount: decimal("current_amount", { precision: 12, scale: 2 }).default("0").notNull(),
  targetAmount: decimal("target_amount", { precision: 12, scale: 2 }), // goal amount
  savingsAchieved: decimal("savings_achieved", { precision: 12, scale: 2 }).default("0").notNull(),
  pointsAwarded: integer("points_awarded").default(0).notNull(),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_spending_habit_challenges_user_id").on(table.userId),
]);

// Spending Habits™ progress tracking
export const spendingHabitProgress = pgTable("spending_habit_progress", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  challengeId: varchar("challenge_id").notNull().references(() => spendingHabitChallenges.id, { onDelete: "cascade" }),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  date: timestamp("date").notNull(),
  dailySpend: decimal("daily_spend", { precision: 12, scale: 2 }).default("0").notNull(),
  isSuccess: boolean("is_success").default(true).notNull(), // did they meet daily goal?
  notes: text("notes"), // AI-generated encouragement or insight
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_spending_habit_progress_challenge_id").on(table.challengeId),
  index("idx_spending_habit_progress_user_id").on(table.userId),
]);

// Savings Challenges™ - Master challenge templates
export const savingsChallenges = pgTable("savings_challenges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  challengeType: text("challenge_type").notNull(), // daily_saver, weekly_goal, monthly_milestone, streak_bonus, amount_milestone
  title: text("title").notNull(),
  description: text("description").notNull(),
  difficulty: text("difficulty").notNull(), // easy, medium, hard
  targetAmount: decimal("target_amount", { precision: 12, scale: 2 }), // target amount (if applicable)
  durationDays: integer("duration_days"), // duration in days (if applicable)
  basePoints: integer("base_points").default(0).notNull(), // points awarded on completion
  requiresOptIn: boolean("requires_opt_in").default(true).notNull(), // must user opt-in?
  isActive: boolean("is_active").default(true).notNull(),
  requirements: jsonb("requirements").notNull(), // {minAmount: 10, frequency: 'daily', etc}
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

// User Savings Challenges - User participation in challenges
export const userSavingsChallenges = pgTable("user_savings_challenges", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  challengeId: varchar("challenge_id").notNull().references(() => savingsChallenges.id, { onDelete: "cascade" }),
  status: text("status").default("active").notNull(), // active, completed, failed, paused
  startDate: timestamp("start_date").defaultNow().notNull(),
  endDate: timestamp("end_date"),
  progress: integer("progress").default(0).notNull(), // completion percentage
  currentAmount: decimal("current_amount", { precision: 12, scale: 2 }).default("0").notNull(),
  targetAmount: decimal("target_amount", { precision: 12, scale: 2 }), // personalized target
  streakDays: integer("streak_days").default(0).notNull(), // consecutive days of meeting goal
  pointsEarned: integer("points_earned").default(0).notNull(),
  hotStreakActive: boolean("hot_streak_active").default(false).notNull(), // 3+ consecutive days
  lastActivityDate: timestamp("last_activity_date"),
  completedAt: timestamp("completed_at"),
  progressHistory: jsonb("progress_history").default([]).notNull(), // [{date, amount, success}]
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_user_savings_challenges_user_id").on(table.userId),
  index("idx_user_savings_challenges_challenge_id").on(table.challengeId),
]);

// Savings Milestones - Achievement milestones for savings
export const savingsMilestones = pgTable("savings_milestones", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  milestoneType: text("milestone_type").notNull(), // total_saved, streak_achieved, challenges_completed, hot_streak_record
  title: text("title").notNull(),
  description: text("description").notNull(),
  targetValue: integer("target_value").notNull(), // e.g., 1000 for $1000 saved, 30 for 30-day streak
  currentValue: integer("current_value").default(0).notNull(),
  isCompleted: boolean("is_completed").default(false).notNull(),
  pointsAwarded: integer("points_awarded").default(0).notNull(),
  completedAt: timestamp("completed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_savings_milestones_user_id").on(table.userId),
]);

// Relations
export const usersRelations = relations(users, ({ one, many }) => ({
  accounts: many(accounts),
  transactions: many(transactions),
  savingsGoals: many(savingsGoals),
  aiSuggestions: many(aiSuggestions),
  stats: one(userStats),
  achievements: many(achievements),
  microGoals: many(microGoals),
  scenarios: many(scenarios),
  nudges: many(nudges),
  paydayPrediction: one(paydayPredictions),
  shortageAlerts: many(shortageAlerts),
  spendingPatterns: many(spendingPatterns),
  categoryForecasts: many(categoryForecasts),
  spendingHabitChallenges: many(spendingHabitChallenges),
  spendingHabitProgress: many(spendingHabitProgress),
  userSavingsChallenges: many(userSavingsChallenges),
  savingsMilestones: many(savingsMilestones),
  notifications: many(notifications),
}));

export const accountsRelations = relations(accounts, ({ one, many }) => ({
  user: one(users, {
    fields: [accounts.userId],
    references: [users.id],
  }),
  transactions: many(transactions),
}));

export const transactionsRelations = relations(transactions, ({ one }) => ({
  account: one(accounts, {
    fields: [transactions.accountId],
    references: [accounts.id],
  }),
  user: one(users, {
    fields: [transactions.userId],
    references: [users.id],
  }),
}));

export const savingsGoalsRelations = relations(savingsGoals, ({ one, many }) => ({
  user: one(users, {
    fields: [savingsGoals.userId],
    references: [users.id],
  }),
  suggestions: many(aiSuggestions),
}));

export const aiSuggestionsRelations = relations(aiSuggestions, ({ one }) => ({
  user: one(users, {
    fields: [aiSuggestions.userId],
    references: [users.id],
  }),
  goal: one(savingsGoals, {
    fields: [aiSuggestions.goalId],
    references: [savingsGoals.id],
  }),
}));

export const userStatsRelations = relations(userStats, ({ one }) => ({
  user: one(users, {
    fields: [userStats.userId],
    references: [users.id],
  }),
}));

export const achievementsRelations = relations(achievements, ({ one }) => ({
  user: one(users, {
    fields: [achievements.userId],
    references: [users.id],
  }),
}));

export const microGoalsRelations = relations(microGoals, ({ one }) => ({
  user: one(users, {
    fields: [microGoals.userId],
    references: [users.id],
  }),
}));

export const scenariosRelations = relations(scenarios, ({ one }) => ({
  user: one(users, {
    fields: [scenarios.userId],
    references: [users.id],
  }),
}));

export const nudgesRelations = relations(nudges, ({ one }) => ({
  user: one(users, {
    fields: [nudges.userId],
    references: [users.id],
  }),
}));

export const paydayPredictionsRelations = relations(paydayPredictions, ({ one }) => ({
  user: one(users, {
    fields: [paydayPredictions.userId],
    references: [users.id],
  }),
}));

export const shortageAlertsRelations = relations(shortageAlerts, ({ one }) => ({
  user: one(users, {
    fields: [shortageAlerts.userId],
    references: [users.id],
  }),
}));

export const spendingPatternsRelations = relations(spendingPatterns, ({ one }) => ({
  user: one(users, {
    fields: [spendingPatterns.userId],
    references: [users.id],
  }),
}));

export const categoryForecastsRelations = relations(categoryForecasts, ({ one }) => ({
  user: one(users, {
    fields: [categoryForecasts.userId],
    references: [users.id],
  }),
}));

export const spendingHabitChallengesRelations = relations(spendingHabitChallenges, ({ one, many }) => ({
  user: one(users, {
    fields: [spendingHabitChallenges.userId],
    references: [users.id],
  }),
  progress: many(spendingHabitProgress),
}));

export const spendingHabitProgressRelations = relations(spendingHabitProgress, ({ one }) => ({
  user: one(users, {
    fields: [spendingHabitProgress.userId],
    references: [users.id],
  }),
  challenge: one(spendingHabitChallenges, {
    fields: [spendingHabitProgress.challengeId],
    references: [spendingHabitChallenges.id],
  }),
}));

export const savingsChallengesRelations = relations(savingsChallenges, ({ many }) => ({
  userChallenges: many(userSavingsChallenges),
}));

export const userSavingsChallengesRelations = relations(userSavingsChallenges, ({ one }) => ({
  user: one(users, {
    fields: [userSavingsChallenges.userId],
    references: [users.id],
  }),
  challenge: one(savingsChallenges, {
    fields: [userSavingsChallenges.challengeId],
    references: [savingsChallenges.id],
  }),
}));

export const savingsMilestonesRelations = relations(savingsMilestones, ({ one }) => ({
  user: one(users, {
    fields: [savingsMilestones.userId],
    references: [users.id],
  }),
}));

// Insert schemas
export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

// Upsert schema for Replit Auth
// Reference: blueprint:javascript_log_in_with_replit
export const upsertUserSchema = createInsertSchema(users).pick({
  id: true,
  email: true,
  firstName: true,
  lastName: true,
  profileImageUrl: true,
  trialEndsAt: true,
});

export const insertAccountSchema = createInsertSchema(accounts).omit({
  id: true,
  createdAt: true,
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  createdAt: true,
}).extend({
  date: z.coerce.date(),
});

export const insertSavingsGoalSchema = createInsertSchema(savingsGoals).omit({
  id: true,
  createdAt: true,
});

export const insertAiSuggestionSchema = createInsertSchema(aiSuggestions).omit({
  id: true,
  createdAt: true,
});

export const insertUserStatsSchema = createInsertSchema(userStats).omit({
  id: true,
  createdAt: true,
});

export const insertAchievementSchema = createInsertSchema(achievements).omit({
  id: true,
  unlockedAt: true,
});

export const insertMicroGoalSchema = createInsertSchema(microGoals).omit({
  id: true,
  createdAt: true,
  timesTriggered: true,
  totalSaved: true,
});

export const insertScenarioSchema = createInsertSchema(scenarios).omit({
  id: true,
  createdAt: true,
});

export const insertNudgeSchema = createInsertSchema(nudges).omit({
  id: true,
  createdAt: true,
  sentAt: true,
  actedAt: true,
});

export const insertPaydayPredictionSchema = createInsertSchema(paydayPredictions).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
  lastDetectedAt: true,
});

export const insertShortageAlertSchema = createInsertSchema(shortageAlerts).omit({
  id: true,
  createdAt: true,
});

export const insertSpendingPatternSchema = createInsertSchema(spendingPatterns).omit({
  id: true,
  createdAt: true,
  lastUpdated: true,
});

export const insertCategoryForecastSchema = createInsertSchema(categoryForecasts).omit({
  id: true,
  createdAt: true,
});

export const insertSpendingHabitChallengeSchema = createInsertSchema(spendingHabitChallenges).omit({
  id: true,
  createdAt: true,
  completedAt: true,
  pointsAwarded: true,
});

export const insertSpendingHabitProgressSchema = createInsertSchema(spendingHabitProgress).omit({
  id: true,
  createdAt: true,
});

export const insertSavingsChallengeSchema = createInsertSchema(savingsChallenges).omit({
  id: true,
  createdAt: true,
});

export const insertUserSavingsChallengeSchema = createInsertSchema(userSavingsChallenges).omit({
  id: true,
  createdAt: true,
  startDate: true,
  completedAt: true,
});

export const insertSavingsMilestoneSchema = createInsertSchema(savingsMilestones).omit({
  id: true,
  createdAt: true,
  completedAt: true,
});

// Search Analytics table - Track user searches for insights and improvements
export const searchAnalytics = pgTable("search_analytics", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id, { onDelete: "set null" }),
  searchQuery: text("search_query").notNull(),
  category: text("category"), // transactions, goals, insights, pages, all
  resultsCount: integer("results_count").notNull().default(0),
  resultClicked: boolean("result_clicked").default(false).notNull(),
  clickedResultType: text("clicked_result_type"), // transaction, goal, suggestion, page
  clickedResultId: text("clicked_result_id"), // ID of clicked result
  searchTimeMs: integer("search_time_ms"), // Time taken to execute search
  voiceSearch: boolean("voice_search").default(false).notNull(), // Was it a voice search?
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_search_analytics_user_id").on(table.userId),
  index("idx_search_analytics_query").on(table.searchQuery),
  index("idx_search_analytics_created_at").on(table.createdAt),
]);

export const searchAnalyticsRelations = relations(searchAnalytics, ({ one }) => ({
  user: one(users, {
    fields: [searchAnalytics.userId],
    references: [users.id],
  }),
}));

export const insertSearchAnalyticsSchema = createInsertSchema(searchAnalytics).omit({
  id: true,
  createdAt: true,
});

export type SearchAnalytics = typeof searchAnalytics.$inferSelect;
export type InsertSearchAnalytics = z.infer<typeof insertSearchAnalyticsSchema>;

// Types
export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;
export type UpsertUser = z.infer<typeof upsertUserSchema>;

export type Account = typeof accounts.$inferSelect;
export type InsertAccount = z.infer<typeof insertAccountSchema>;

export type Transaction = typeof transactions.$inferSelect;
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;

export type SavingsGoal = typeof savingsGoals.$inferSelect;
export type InsertSavingsGoal = z.infer<typeof insertSavingsGoalSchema>;

export type AiSuggestion = typeof aiSuggestions.$inferSelect;
export type InsertAiSuggestion = z.infer<typeof insertAiSuggestionSchema>;

export type UserStats = typeof userStats.$inferSelect;
export type InsertUserStats = z.infer<typeof insertUserStatsSchema>;

export type Achievement = typeof achievements.$inferSelect;
export type InsertAchievement = z.infer<typeof insertAchievementSchema>;

export type MicroGoal = typeof microGoals.$inferSelect;
export type InsertMicroGoal = z.infer<typeof insertMicroGoalSchema>;

export type Scenario = typeof scenarios.$inferSelect;
export type InsertScenario = z.infer<typeof insertScenarioSchema>;

export type Nudge = typeof nudges.$inferSelect;
export type InsertNudge = z.infer<typeof insertNudgeSchema>;

export type PaydayPrediction = typeof paydayPredictions.$inferSelect;
export type InsertPaydayPrediction = z.infer<typeof insertPaydayPredictionSchema>;

export type ShortageAlert = typeof shortageAlerts.$inferSelect;
export type InsertShortageAlert = z.infer<typeof insertShortageAlertSchema>;

export type SpendingPattern = typeof spendingPatterns.$inferSelect;
export type InsertSpendingPattern = z.infer<typeof insertSpendingPatternSchema>;

export type CategoryForecast = typeof categoryForecasts.$inferSelect;
export type InsertCategoryForecast = z.infer<typeof insertCategoryForecastSchema>;

export type SpendingHabitChallenge = typeof spendingHabitChallenges.$inferSelect;
export type InsertSpendingHabitChallenge = z.infer<typeof insertSpendingHabitChallengeSchema>;

export type SpendingHabitProgress = typeof spendingHabitProgress.$inferSelect;
export type InsertSpendingHabitProgress = z.infer<typeof insertSpendingHabitProgressSchema>;

export type SavingsChallenge = typeof savingsChallenges.$inferSelect;
export type InsertSavingsChallenge = z.infer<typeof insertSavingsChallengeSchema>;

export type UserSavingsChallenge = typeof userSavingsChallenges.$inferSelect;
export type InsertUserSavingsChallenge = z.infer<typeof insertUserSavingsChallengeSchema>;

export type SavingsMilestone = typeof savingsMilestones.$inferSelect;
export type InsertSavingsMilestone = z.infer<typeof insertSavingsMilestoneSchema>;

// Security & Compliance Tables

// Audit logs - Security event tracking for compliance
export const auditLogs = pgTable("audit_logs", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").references(() => users.id, { onDelete: "set null" }), // Null if system event
  eventType: text("event_type").notNull(), // login_success, login_failed, data_export, data_delete, etc.
  severity: text("severity").notNull(), // info, warning, error, critical
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  details: jsonb("details"), // Additional event context
  success: boolean("success").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_audit_logs_user_id").on(table.userId),
  index("idx_audit_logs_event_type").on(table.eventType),
  index("idx_audit_logs_created_at").on(table.createdAt),
]);

// Account lockouts - Track locked accounts
export const accountLockouts = pgTable("account_lockouts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  lockedUntil: timestamp("locked_until").notNull(),
  failedAttempts: integer("failed_attempts").notNull(),
  lastAttemptIp: text("last_attempt_ip"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
}, (table) => [
  index("idx_lockouts_email").on(table.email),
  index("idx_lockouts_locked_until").on(table.lockedUntil),
]);

// Failed login attempts - Track login attempt history
export const failedLoginAttempts = pgTable("failed_login_attempts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull(),
  ipAddress: text("ip_address").notNull(),
  userAgent: text("user_agent"),
  attemptedAt: timestamp("attempted_at").defaultNow().notNull(),
}, (table) => [
  index("idx_failed_attempts_email").on(table.email),
  index("idx_failed_attempts_attempted_at").on(table.attemptedAt),
]);

// Audit logs schema
export const insertAuditLogSchema = createInsertSchema(auditLogs).omit({
  id: true,
  createdAt: true,
});
export type AuditLog = typeof auditLogs.$inferSelect;
export type InsertAuditLog = z.infer<typeof insertAuditLogSchema>;

// Account lockouts schema
export const insertAccountLockoutSchema = createInsertSchema(accountLockouts).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});
export type AccountLockout = typeof accountLockouts.$inferSelect;
export type InsertAccountLockout = z.infer<typeof insertAccountLockoutSchema>;

// Failed login attempts schema
export const insertFailedLoginAttemptSchema = createInsertSchema(failedLoginAttempts).omit({
  id: true,
  attemptedAt: true,
});
export type FailedLoginAttempt = typeof failedLoginAttempts.$inferSelect;
export type InsertFailedLoginAttempt = z.infer<typeof insertFailedLoginAttemptSchema>;

// Phone verification - SMS authentication
export const phoneVerifications = pgTable("phone_verifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  phoneNumber: text("phone_number").notNull(), // Encrypted
  phoneNumberHash: text("phone_number_hash").notNull(), // SHA-256 hash for deterministic queries
  verificationCode: text("verification_code").notNull(), // Hashed
  expiresAt: timestamp("expires_at").notNull(),
  attempts: integer("attempts").notNull().default(0),
  verified: boolean("verified").notNull().default(false),
  ipAddress: text("ip_address"),
  userAgent: text("user_agent"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_phone_verifications_phone_hash").on(table.phoneNumberHash),
  index("idx_phone_verifications_expires_at").on(table.expiresAt),
]);

export const insertPhoneVerificationSchema = createInsertSchema(phoneVerifications).omit({
  id: true,
  createdAt: true,
});
export type PhoneVerification = typeof phoneVerifications.$inferSelect;
export type InsertPhoneVerification = z.infer<typeof insertPhoneVerificationSchema>;

// AI Conversation Messages - For conversation view feature
export const conversationMessages = pgTable("conversation_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  role: text("role").notNull().$type<"user" | "assistant">(), // user or assistant
  content: text("content").notNull(),
  context: jsonb("context"), // Financial context (balance, transactions, etc.)
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_conversation_messages_user_id").on(table.userId),
  index("idx_conversation_messages_created_at").on(table.createdAt),
]);

// Predictive Alerts - Enhanced alert system with recommendations
export const predictiveAlerts = pgTable("predictive_alerts", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  alertType: text("alert_type").notNull(), // shortage, unusual_spending, budget_exceeded, opportunity
  severity: text("severity").notNull().$type<"info" | "warning" | "critical">(), // info, warning, critical
  title: text("title").notNull(),
  message: text("message").notNull(),
  recommendations: jsonb("recommendations").notNull(), // [{action: string, description: string}]
  context: jsonb("context"), // Additional context data
  status: text("status").default("active").notNull().$type<"active" | "dismissed" | "snoozed" | "resolved">(), // active, dismissed, snoozed, resolved
  snoozedUntil: timestamp("snoozed_until"),
  dismissedAt: timestamp("dismissed_at"),
  resolvedAt: timestamp("resolved_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_predictive_alerts_user_id").on(table.userId),
  index("idx_predictive_alerts_status").on(table.status),
  index("idx_predictive_alerts_created_at").on(table.createdAt),
]);

// Smart Suggestions - Personalized tips based on behavior
export const smartSuggestions = pgTable("smart_suggestions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  suggestionType: text("suggestion_type").notNull(), // savings_opportunity, spending_reduction, goal_suggestion, habit_improvement
  title: text("title").notNull(),
  description: text("description").notNull(),
  actionLabel: text("action_label"), // "Set up auto-save", "Create goal", etc.
  actionPayload: jsonb("action_payload"), // Data needed for action
  priority: integer("priority").default(0).notNull(), // Higher = more important
  status: text("status").default("active").notNull().$type<"active" | "accepted" | "dismissed">(),
  feedback: text("feedback"), // User feedback on the suggestion
  acceptedAt: timestamp("accepted_at"),
  dismissedAt: timestamp("dismissed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_smart_suggestions_user_id").on(table.userId),
  index("idx_smart_suggestions_status").on(table.status),
  index("idx_smart_suggestions_priority").on(table.priority),
]);

// Insights History - Timeline of all insights for the user
export const insightsHistory = pgTable("insights_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  insightType: text("insight_type").notNull(), // alert, suggestion, conversation, analysis
  title: text("title").notNull(),
  content: text("content").notNull(),
  metadata: jsonb("metadata"), // Additional data about the insight
  referenceId: varchar("reference_id"), // Link to related alert/suggestion/etc.
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_insights_history_user_id").on(table.userId),
  index("idx_insights_history_type").on(table.insightType),
  index("idx_insights_history_created_at").on(table.createdAt),
]);

// Notifications - Context-aware notification system
export const notifications = pgTable("notifications", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  category: text("category").notNull().$type<"alert" | "achievement" | "insight" | "system">(), // alert, achievement, insight, system
  title: text("title").notNull(),
  message: text("message").notNull(),
  priority: text("priority").default("normal").notNull().$type<"urgent" | "high" | "normal" | "low">(), // urgent, high, normal, low
  isRead: boolean("is_read").default(false).notNull(),
  actionUrl: text("action_url"), // Deep link to relevant page
  actionLabel: text("action_label"), // Label for action button
  metadata: jsonb("metadata"), // Extra data (goalId, amount, etc.)
  snoozedUntil: timestamp("snoozed_until"),
  dismissedAt: timestamp("dismissed_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_notifications_user_id").on(table.userId),
  index("idx_notifications_category").on(table.category),
  index("idx_notifications_is_read").on(table.isRead),
  index("idx_notifications_created_at").on(table.createdAt),
]);

// Waitlist Entries table
export const waitlistEntries = pgTable("waitlist_entries", {
  id: integer("id").primaryKey().generatedAlwaysAsIdentity(),
  email: varchar("email", { length: 255 }).notNull().unique(),
  name: varchar("name", { length: 255 }),
  createdAt: timestamp("created_at").defaultNow().notNull(),
}, (table) => [
  index("idx_waitlist_email").on(table.email),
  index("idx_waitlist_created_at").on(table.createdAt),
]);

// Waitlist Entry schemas
export const insertWaitlistEntrySchema = createInsertSchema(waitlistEntries, {
  email: z.string().email("Valid email is required").transform(val => val.toLowerCase().trim()),
}).omit({
  id: true,
  createdAt: true,
});
export type WaitlistEntry = typeof waitlistEntries.$inferSelect;
export type InsertWaitlistEntry = z.infer<typeof insertWaitlistEntrySchema>;

// Conversation Messages schemas
export const insertConversationMessageSchema = createInsertSchema(conversationMessages).omit({
  id: true,
  createdAt: true,
});
export type ConversationMessage = typeof conversationMessages.$inferSelect;
export type InsertConversationMessage = z.infer<typeof insertConversationMessageSchema>;

// Predictive Alerts schemas
export const insertPredictiveAlertSchema = createInsertSchema(predictiveAlerts).omit({
  id: true,
  createdAt: true,
});
export type PredictiveAlert = typeof predictiveAlerts.$inferSelect;
export type InsertPredictiveAlert = z.infer<typeof insertPredictiveAlertSchema>;

// Smart Suggestions schemas
export const insertSmartSuggestionSchema = createInsertSchema(smartSuggestions).omit({
  id: true,
  createdAt: true,
});
export type SmartSuggestion = typeof smartSuggestions.$inferSelect;
export type InsertSmartSuggestion = z.infer<typeof insertSmartSuggestionSchema>;

// Insights History schemas
export const insertInsightsHistorySchema = createInsertSchema(insightsHistory).omit({
  id: true,
  createdAt: true,
});
export type InsightHistory = typeof insightsHistory.$inferSelect;
export type InsertInsightHistory = z.infer<typeof insertInsightsHistorySchema>;

// Notifications schemas
export const insertNotificationSchema = createInsertSchema(notifications).omit({
  id: true,
  createdAt: true,
});
export type Notification = typeof notifications.$inferSelect;
export type InsertNotification = z.infer<typeof insertNotificationSchema>;

export const notificationsRelations = relations(notifications, ({ one }) => ({
  user: one(users, {
    fields: [notifications.userId],
    references: [users.id],
  }),
}));

// Organization schemas
export const insertOrganizationSchema = createInsertSchema(organizations).omit({
  id: true,
  usedSeats: true,
  createdAt: true,
  updatedAt: true,
});
export type Organization = typeof organizations.$inferSelect;
export type InsertOrganization = z.infer<typeof insertOrganizationSchema>;

// Organization member schemas
export const insertOrganizationMemberSchema = createInsertSchema(organizationMembers).omit({
  id: true,
  createdAt: true,
});
export type OrganizationMember = typeof organizationMembers.$inferSelect;
export type InsertOrganizationMember = z.infer<typeof insertOrganizationMemberSchema>;
