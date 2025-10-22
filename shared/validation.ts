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

export type LoginInput = z.infer<typeof loginSchema>;
export type SuggestionUpdate = z.infer<typeof suggestionUpdateSchema>;
