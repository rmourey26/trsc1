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

export type LoginInput = z.infer<typeof loginSchema>;
export type SuggestionUpdate = z.infer<typeof suggestionUpdateSchema>;
export type ProfileUpdate = z.infer<typeof profileUpdateSchema>;
