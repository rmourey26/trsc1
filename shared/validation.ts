import { z } from "zod";

// Auth validation schemas
export const loginSchema = z.object({
  username: z.string().min(1, "Username is required"),
  password: z.string().min(1, "Password is required"),
});

export const suggestionUpdateSchema = z.object({
  status: z.enum(["pending", "approved", "dismissed"], {
    errorMap: () => ({ message: "Status must be pending, approved, or dismissed" }),
  }),
});

export const profileUpdateSchema = z.object({
  firstName: z.string().min(1, "First name is required").optional(),
  lastName: z.string().min(1, "Last name is required").optional(),
  fullName: z.string().min(1, "Full name is required").optional(),
  email: z.string().email("Invalid email address").optional(),
  currentPassword: z.string().min(1, "Current password is required").optional(),
  newPassword: z.string().min(6, "Password must be at least 6 characters").optional(),
  nudgePreferences: z.object({
    enabled: z.boolean(),
    frequency: z.enum(['daily', 'weekly', 'monthly']).optional(),
    types: z.object({
      savings: z.boolean(),
      spending: z.boolean(),
      goals: z.boolean(),
    }).optional(),
  }).optional(),
  notificationPreferences: z.object({
    // Settings page fields
    alerts: z.boolean().optional(),
    achievements: z.boolean().optional(),
    insights: z.boolean().optional(),
    system: z.boolean().optional(),
    // Onboarding flow fields
    email: z.boolean().optional(),
    push: z.boolean().optional(),
    sms: z.boolean().optional(),
    weeklyDigest: z.boolean().optional(),
  }).optional(),
}).refine(
  (data) => {
    if (data.newPassword && !data.currentPassword) {
      return false;
    }
    return true;
  },
  {
    message: "Current password is required to set a new password",
    path: ["currentPassword"],
  }
);

// Transaction review schema
export const transactionReviewSchema = z.object({
  reviewStatus: z.enum(['approved', 'rejected', 'pending'], {
    errorMap: () => ({ message: "Review status must be approved, rejected, or pending" }),
  }),
});

// Nudge status update schema
export const nudgeStatusUpdateSchema = z.object({
  status: z.enum(['active', 'dismissed', 'snoozed'], {
    errorMap: () => ({ message: "Status must be active, dismissed, or snoozed" }),
  }),
});

// Subscription schema
export const subscribeSchema = z.object({
  tier: z.enum(['plus', 'pro', 'business'], {
    errorMap: () => ({ message: "Tier must be plus, pro, or business" }),
  }),
  billingCycle: z.enum(['monthly', 'yearly'], {
    errorMap: () => ({ message: "Billing cycle must be monthly or yearly" }),
  }).optional().default('monthly'),
  organizationName: z.string().min(1, "Organization name is required for business tier").optional(),
}).refine(
  (data) => {
    if (data.tier === 'business' && !data.organizationName) {
      return false;
    }
    return true;
  },
  {
    message: "Organization name is required for Business Plan",
    path: ["organizationName"],
  }
);

// Goal contribute schema
export const goalContributeSchema = z.object({
  amount: z.number().positive("Amount must be positive").or(
    z.string().transform((val) => {
      const num = parseFloat(val);
      if (isNaN(num) || num <= 0) {
        throw new Error("Amount must be a positive number");
      }
      return num;
    })
  ),
});

// Weekly summary preferences schema
export const weeklySummaryPreferencesSchema = z.object({
  enabled: z.boolean(),
  deliveryTime: z.string().optional(),
  includeSpending: z.boolean().optional(),
  includeSavings: z.boolean().optional(),
  includeGoals: z.boolean().optional(),
  includeInsights: z.boolean().optional(),
});

// Payment method schema
export const paymentMethodSchema = z.object({
  last4: z.string().length(4, "Last 4 digits must be exactly 4 characters").regex(/^\d{4}$/, "Last 4 must be digits"),
  brand: z.string().min(1, "Card brand is required"),
});

// Challenge enroll schema
export const challengeEnrollSchema = z.object({
  targetAmount: z.number().positive("Target amount must be positive").or(
    z.string().transform((val) => {
      const num = parseFloat(val);
      if (isNaN(num) || num <= 0) {
        throw new Error("Target amount must be a positive number");
      }
      return num;
    })
  ).optional(),
});

// Challenge save schema
export const challengeSaveSchema = z.object({
  amount: z.number().positive("Amount must be positive").or(
    z.string().transform((val) => {
      const num = parseFloat(val);
      if (isNaN(num) || num <= 0) {
        throw new Error("Amount must be a positive number");
      }
      return num;
    })
  ),
});

// Account sync schema
export const accountSyncSchema = z.object({
  accountId: z.string().min(1, "Account ID is required"),
});

// Bank link schema  
export const bankLinkSchema = z.object({
  provider: z.string().min(1, "Provider is required"),
  code: z.string().min(1, "Code is required"),
  institutionId: z.string().optional(),
});

// Conversation message schema (SEC-1 fix: max length 1000 chars)
export const conversationMessageSchema = z.object({
  message: z.string().min(1, "Message is required").max(1000, "Message must be 1000 characters or less"),
});

// Alert schema
export const alertSchema = z.object({
  alertType: z.string().min(1, "Alert type is required"),
  title: z.string().min(1, "Title is required"),
  message: z.string().min(1, "Message is required"),
  severity: z.enum(['low', 'medium', 'high', 'critical'], {
    errorMap: () => ({ message: "Severity must be low, medium, high, or critical" }),
  }),
  recommendations: z.any(),
  actionRequired: z.boolean().optional(),
});

// Suggestion schema
export const suggestionSchema = z.object({
  suggestionType: z.string().min(1, "Suggestion type is required"),
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  potentialSavings: z.number().nonnegative("Potential savings cannot be negative").or(
    z.string().transform((val) => {
      const num = parseFloat(val);
      if (isNaN(num) || num < 0) {
        throw new Error("Potential savings must be a non-negative number");
      }
      return num;
    })
  ).optional(),
  actionUrl: z.string().url("Action URL must be valid").optional(),
});

// ID param schema (UUID validation)
export const idParamSchema = z.object({
  id: z.string().min(1, "ID is required"),
});

export type LoginInput = z.infer<typeof loginSchema>;
export type SuggestionUpdate = z.infer<typeof suggestionUpdateSchema>;
export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;
export type TransactionReview = z.infer<typeof transactionReviewSchema>;
export type NudgeStatusUpdate = z.infer<typeof nudgeStatusUpdateSchema>;
export type Subscribe = z.infer<typeof subscribeSchema>;
export type GoalContribute = z.infer<typeof goalContributeSchema>;
export type WeeklySummaryPreferences = z.infer<typeof weeklySummaryPreferencesSchema>;
export type PaymentMethod = z.infer<typeof paymentMethodSchema>;
export type ChallengeEnroll = z.infer<typeof challengeEnrollSchema>;
export type ChallengeSave = z.infer<typeof challengeSaveSchema>;
export type AccountSync = z.infer<typeof accountSyncSchema>;
export type BankLink = z.infer<typeof bankLinkSchema>;
export type ConversationMessage = z.infer<typeof conversationMessageSchema>;
export type Alert = z.infer<typeof alertSchema>;
export type Suggestion = z.infer<typeof suggestionSchema>;
export type IdParam = z.infer<typeof idParamSchema>;
