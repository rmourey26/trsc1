// Reference: blueprint:javascript_log_in_with_replit
// Reference: blueprint:javascript_stripe
import express from 'express';
import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage, type IStorage } from "./storage";
import { setupAuth, isAuthenticated } from "./replitAuth";
import { requirePremiumAccess } from "./subscription-middleware";
import { requireOrganizationMember, type OrganizationRequest } from "./middleware/organization-auth";
import { insertAccountSchema, insertTransactionSchema, insertSavingsGoalSchema, insertMicroGoalSchema, insertWaitlistEntrySchema } from "@shared/schema";
import { 
  suggestionUpdateSchema, 
  profileUpdateSchema, 
  transactionReviewSchema,
  nudgeStatusUpdateSchema,
  subscribeSchema,
  goalContributeSchema,
  weeklySummaryPreferencesSchema,
  paymentMethodSchema,
  challengeEnrollSchema,
  challengeSaveSchema,
  accountSyncSchema,
  bankLinkSchema,
  conversationMessageSchema,
  alertSchema,
  suggestionSchema,
} from "@shared/validation";
import { z } from "zod";
import Stripe from "stripe";
import { calculateProratedRefund } from "./refund-calculator";

// Validation schemas for new features
const scenarioCreateSchema = z.object({
  name: z.string().min(1, "Scenario name is required"),
  changes: z.object({
    incomeChange: z.number(),
    expenseChange: z.number(),
  }),
});

// Organization validation schemas
const organizationCreateSchema = z.object({
  name: z.string().min(1, "Organization name is required"),
  billingCycle: z.enum(["monthly", "yearly"]),
});

const inviteMemberSchema = z.object({
  email: z.string().email("Valid email is required"),
});

const contactFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Valid email is required"),
  message: z.string().min(10, "Message must be at least 10 characters"),
});
import { ZodError } from "zod";
import OpenAI from "openai";
import { calculateFlowScore } from "./utils/flowscore";
import { hybridCategorize, batchCategorize } from "./utils/autocategorize";
import { calculateScenarioProjections, calculateFlowScoreImpact } from "./utils/scenario-builder";
import { simulateAccountSync, getSyncHealthStatus } from "./utils/cashpulse";
import { analyzeSavingsOpportunities } from "./utils/microgoals";
import { generateSmartNudges, shouldSendNudge } from "./utils/nudges";
import { calculateLevel, checkForLevelUp, getLevelUpMessage } from "./utils/level-progression";
import { exportUserData, deleteUserData, getUserDataSummary } from "./gdpr";
import { saveConsent } from "./consent";
import { sendVerificationSMS, generateVerificationCode, hashVerificationCode, validatePhoneNumber } from "./sms-service";
import { phoneVerifications } from "@shared/schema";
import { waitlistStorage } from "./lib/waitlist-storage";
import { createRateLimiter, enforceMinDelay, validateHoneypot, normalizeEmail } from "./lib/waitlist-utils";
import { logger } from "./lib/logger";

// Initialize OpenAI with Replit AI Integrations (optional - will be null if not configured)
const openai = process.env.AI_INTEGRATIONS_OPENAI_API_KEY 
  ? new OpenAI({
      apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
      baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    })
  : null;

// Initialize Stripe (optional - will be null if not configured)
const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, {
      apiVersion: "2025-09-30.clover",
    })
  : null;

/**
 * Helper function to award points and update user level
 * Returns level-up info if user leveled up
 */
async function awardPoints(
  userId: string,
  pointsToAdd: number,
  context?: string
): Promise<{ leveledUp: boolean; oldLevel: number; newLevel: number; message?: string } | null> {
  try {
    const stats = await storage.getUserStats(userId);
    if (!stats) return null;
    
    // Check if this will cause a level up
    const levelInfo = checkForLevelUp(stats.totalPointsEarned, pointsToAdd);
    
    // Calculate new level based on total points
    const newTotalPoints = stats.totalPointsEarned + pointsToAdd;
    const newLevelInfo = calculateLevel(newTotalPoints);
    
    // Update stats with new points and level
    await storage.updateUserStats(userId, {
      totalPointsEarned: newTotalPoints,
      level: newLevelInfo.level,
    });
    
    // Log for debugging
    if (levelInfo.leveledUp) {
      console.log(`[Level Up!] User ${userId} reached Level ${levelInfo.newLevel}! Context: ${context}, Old Level: ${levelInfo.oldLevel}, New Level: ${levelInfo.newLevel}, Points Added: ${pointsToAdd}, Total Points: ${newTotalPoints}`);
    }
    
    return {
      ...levelInfo,
      message: levelInfo.leveledUp ? getLevelUpMessage(levelInfo.newLevel)?.message : undefined,
    };
  } catch (error) {
    console.error(`[Award Points Error] ${error}`);
    return null;
  }
}

/**
 * Helper function to setup organization for Business Plan upgrade
 * Creates organization, organizationMember, and updates user
 * Implements comprehensive rollback if any step fails
 */
async function setupBusinessOrganization(
  userId: string,
  originalTier: string,
  organizationName: string,
  billingCycle: 'monthly' | 'yearly'
): Promise<{ success: boolean; organization?: any; error?: string }> {
  let createdOrgId: string | null = null;
  let createdMemberId: string | null = null;
  
  try {
    console.log(`[Setup Org] Creating organization for user ${userId}`);
    
    // Step 1: Create organization with current user as owner
    const organization = await storage.createOrganization({
      name: organizationName,
      ownerId: userId,
      subscriptionTier: "business",
      subscriptionStatus: "active",
      billingCycle: billingCycle,
      maxSeats: 3, // 1 admin + 2 team members for business plan
    });
    createdOrgId = organization.id;

    console.log(`[Setup Org] Created organization ${organization.id}`);

    // Step 2: Create organizationMember record with role='admin' for the owner
    const member = await storage.createOrganizationMember({
      organizationId: organization.id,
      userId: userId,
      role: "admin",
      status: "active",
      joinedAt: new Date(),
    });
    createdMemberId = member.id;

    console.log(`[Setup Org] Created admin member record for user ${userId}`);

    // Step 3: Update user's organizationId and subscriptionTier
    await storage.updateUser(userId, {
      organizationId: organization.id,
      subscriptionTier: "business",
    });

    console.log(`[Setup Org] Updated user ${userId} with organizationId ${organization.id}`);

    return { success: true, organization };
  } catch (error) {
    console.error(`[Setup Org Error] Operation failed, rolling back... ${error}`);
    
    // Comprehensive rollback: clean up any created resources
    try {
      if (createdMemberId) {
        await storage.removeOrganizationMember(createdMemberId);
        console.log(`[Setup Org Rollback] Deleted member record ${createdMemberId}`);
      }
      
      if (createdOrgId) {
        await storage.deleteOrganization(createdOrgId);
        console.log(`[Setup Org Rollback] Deleted organization ${createdOrgId}`);
      }
      
      // Ensure user is not associated with the failed organization
      await storage.updateUser(userId, {
        organizationId: null,
        subscriptionTier: originalTier,
      });
      console.log(`[Setup Org Rollback] Cleared user ${userId} organization association and restored original tier: ${originalTier}`);
    } catch (rollbackError) {
      console.error(`[Setup Org Rollback Error] Failed to rollback completely: ${rollbackError}`);
      // Continue - we'll return the original error
    }
    
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to setup organization' 
    };
  }
}

/**
 * Helper function to teardown organization during Business Plan downgrade
 * - Only clears organizationId for all members (preserves their subscriptionTier)
 * - Owner's tier is updated separately by the main subscribe function
 * - Deletes organizationMembers and organization
 */
async function teardownBusinessOrganization(
  organizationId: string
): Promise<{ success: boolean; error?: string }> {
  try {
    console.log(`[Teardown Org] Starting teardown for organization ${organizationId}`);
    
    const org = await storage.getOrganization(organizationId);
    if (!org) {
      console.log(`[Teardown Org] Organization ${organizationId} not found`);
      return { success: true }; // Already deleted
    }

    const members = await storage.getOrganizationMembers(org.id);
    console.log(`[Teardown Org] Found ${members.length} members to process`);

    // Clear organizationId and set subscriptionTier to 'free' for all members
    // This ensures consistent state after business plan downgrade
    for (const member of members) {
      try {
        const memberUser = await storage.getUser(member.userId);
        if (memberUser) {
          await storage.updateUser(memberUser.id, {
            organizationId: null,
            subscriptionTier: 'free_trial',
            subscriptionStatus: 'trial_ended',
          });
          console.log(`[Teardown Org] Cleared organizationId and set tier to 'free_trial' (trial ended) for member ${memberUser.id} (${memberUser.email})`);
        }
      } catch (error) {
        console.error(`[Teardown Org] Failed to update member ${member.userId}: ${error}`);
        // Continue with other members even if one fails
      }
    }

    // Delete all organizationMember records
    for (const member of members) {
      try {
        await storage.removeOrganizationMember(member.id);
        console.log(`[Teardown Org] Removed member record ${member.id}`);
      } catch (error) {
        console.error(`[Teardown Org] Failed to remove member record ${member.id}: ${error}`);
      }
    }

    // Delete the organization
    await storage.deleteOrganization(org.id);
    console.log(`[Teardown Org] Deleted organization ${org.id}`);

    return { success: true };
  } catch (error) {
    console.error(`[Teardown Org Error] ${error}`);
    return { 
      success: false, 
      error: error instanceof Error ? error.message : 'Failed to teardown organization' 
    };
  }
}

/**
 * Get Stripe price ID for a given tier and billing cycle
 */
function getStripePriceId(tier: string, billingCycle: 'monthly' | 'yearly'): string {
  const priceMap: Record<string, Record<string, string>> = {
    plus: {
      monthly: 'price_1QRL3WP8aQNewFCJDCrY6Rnj',
      yearly: 'price_1QRL4AP8aQNewFCJOdJfBRzO',
    },
    pro: {
      monthly: 'price_1QRL4yP8aQNewFCJKhAXPjhu',
      yearly: 'price_1QRL5HP8aQNewFCJp0WoEMSO',
    },
    business: {
      monthly: 'price_business_monthly',
      yearly: 'price_business_yearly',
    },
  };

  return priceMap[tier]?.[billingCycle] || priceMap[tier]?.monthly || 'price_1QRL3WP8aQNewFCJDCrY6Rnj';
}

/**
 * Get tier information from Stripe price ID
 * Returns tier display name and billing cycle for prorated rebate descriptions
 */
function getTierInfoFromPriceId(priceId: string): { tier: string; displayName: string; billingCycle: 'monthly' | 'yearly' } {
  const tierMap: Record<string, { tier: string; displayName: string; billingCycle: 'monthly' | 'yearly' }> = {
    'price_1QRL3WP8aQNewFCJDCrY6Rnj': { tier: 'plus', displayName: 'Personal', billingCycle: 'monthly' },
    'price_1QRL4AP8aQNewFCJOdJfBRzO': { tier: 'plus', displayName: 'Personal', billingCycle: 'yearly' },
    'price_1QRL4yP8aQNewFCJKhAXPjhu': { tier: 'pro', displayName: 'Premium', billingCycle: 'monthly' },
    'price_1QRL5HP8aQNewFCJp0WoEMSO': { tier: 'pro', displayName: 'Premium', billingCycle: 'yearly' },
    'price_business_monthly': { tier: 'business', displayName: 'Business', billingCycle: 'monthly' },
    'price_business_yearly': { tier: 'business', displayName: 'Business', billingCycle: 'yearly' },
  };
  
  return tierMap[priceId] || { tier: 'unknown', displayName: 'Subscription', billingCycle: 'monthly' };
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Setup Replit Auth
  await setupAuth(app);

  // ===== DEV MODE AUTH ENDPOINT =====
  // Returns dev user directly without session/cookie requirement
  if (process.env.NODE_ENV === 'development') {
    app.get('/api/dev/auth', async (_req, res) => {
      try {
        console.log('[DEV AUTH] Returning dev user for development mode');
        const devUser = await storage.getUser('dev-user-1');
        
        if (!devUser) {
          return res.status(500).json({ 
            error: 'Dev user not found in MemStorage. Server may not have initialized correctly.' 
          });
        }

        res.json({
          id: devUser.id,
          email: devUser.email,
          firstName: devUser.firstName,
          lastName: devUser.lastName,
          profileImageUrl: devUser.profileImageUrl,
          subscriptionTier: devUser.subscriptionTier,
          subscriptionStatus: devUser.subscriptionStatus,
          onboardingCompleted: devUser.onboardingCompleted,
          hasSampleData: devUser.hasSampleData,
        });
      } catch (error: any) {
        console.error('[DEV AUTH] Error:', error);
        res.status(500).json({ error: 'Failed to get dev user', details: error.message });
      }
    });
  }

  // ===== HEALTH CHECK =====
  app.get('/api/health', async (_req, res) => {
    try {
      const { checkIntegrations } = await import('./config');
      const integrations = checkIntegrations();
      
      // Always return 200 - health check passes even if optional integrations are missing
      // This allows the app to start and gracefully degrade functionality
      const health = {
        status: 'ok',
        environment: process.env.NODE_ENV || 'development',
        timestamp: new Date().toISOString(),
        integrations: {
          all_ready: integrations.ready,
          missing: integrations.missing,
          message: integrations.missing.length === 0 
            ? 'All integrations configured' 
            : `Optional integrations missing: ${integrations.missing.join(', ')}. App will run with reduced functionality.`,
        },
      };
      
      res.status(200).json(health);
    } catch (error) {
      // Even on error, return 200 with error details - don't fail health check
      res.status(200).json({
        status: 'degraded',
        environment: process.env.NODE_ENV || 'development',
        timestamp: new Date().toISOString(),
        message: 'Health check encountered an error but app is running',
        error: error instanceof Error ? error.message : 'Unknown error',
      });
    }
  });

  // ===== STRIPE WEBHOOK =====
  // Reference: blueprint:javascript_stripe
  app.post('/api/webhooks/stripe',
    express.raw({ type: 'application/json' }),
    async (req: Request, res: Response) => {
    if (!stripe) {
      console.error('[Stripe Webhook] Stripe not configured');
      return res.status(503).json({ error: 'Stripe not configured' });
    }

    const sig = req.headers['stripe-signature'];
    const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

    let event: Stripe.Event;

    try {
      // Verify webhook signature if secret is configured
      if (webhookSecret && sig) {
        event = stripe.webhooks.constructEvent(
          req.body,
          sig,
          webhookSecret
        );
      } else {
        // Development fallback: skip signature verification and parse raw buffer
        event = JSON.parse(req.body.toString('utf8')) as Stripe.Event;
      }
    } catch (err) {
      console.error(`[Stripe Webhook] Signature verification failed: ${err}`);
      return res.status(400).json({ error: 'Webhook signature verification failed' });
    }

    console.log(`[Stripe Webhook] Received event: ${event.type}`);

    try {
      switch (event.type) {
        case 'customer.subscription.deleted': {
          const subscription = event.data.object as Stripe.Subscription;
          
          // Find user by Stripe customer ID
          const customerId = typeof subscription.customer === 'string' 
            ? subscription.customer 
            : subscription.customer.id;
          
          const user = await storage.getUserByStripeId(customerId);
          
          if (!user) {
            console.log(`[Stripe Webhook] User not found for customer ${customerId}`);
            break;
          }

          console.log(`[Stripe Webhook] Processing subscription deletion for user ${user.id}, tier: ${user.subscriptionTier}`);

          // Get tier information for dynamic descriptions
          const priceId = subscription.items.data[0]?.price.id;
          const tierInfo = getTierInfoFromPriceId(priceId || '');
          const isBusinessPlan = tierInfo.tier === 'business';

          // ===== PRORATED REBATE FOR ALL TIERS (Personal, Premium, Business) =====
          try {
            const subscriptionStart = (subscription as any).current_period_start;
            const subscriptionEnd = (subscription as any).current_period_end;
            const cancelTime = Math.floor(Date.now() / 1000);
            
            // Calculate unused time in seconds
            const totalPeriod = subscriptionEnd - subscriptionStart;
            const usedTime = cancelTime - subscriptionStart;
            const unusedTime = subscriptionEnd - cancelTime;
            
            // Get subscription price (in cents)
            const priceAmount = subscription.items.data[0]?.price.unit_amount || 0;
            
            // Calculate prorated refund amount (in cents)
            const proratedAmount = Math.floor((unusedTime / totalPeriod) * priceAmount);
            
            // Calculate days for logging
            const daysRemaining = Math.ceil(unusedTime / (24 * 60 * 60));
            const daysUsed = Math.ceil(usedTime / (24 * 60 * 60));
            
            console.log(`[Stripe Webhook] Prorated calculation for ${tierInfo.displayName} (${tierInfo.billingCycle}): totalPeriod=${totalPeriod}, usedTime=${usedTime}, unusedTime=${unusedTime}, daysUsed=${daysUsed}, daysRemaining=${daysRemaining}, priceAmount=${priceAmount}, proratedAmount=${proratedAmount}, proratedAmountUSD=$${(proratedAmount / 100).toFixed(2)}`);
            
            // Only issue credit if there's unused time and valid amount
            if (proratedAmount > 0 && stripe) {
              const currency = subscription.currency || 'usd';
              
              // Create customer balance transaction (credit)
              // Negative amount = credit to customer balance
              const balanceTransaction = await stripe.customers.createBalanceTransaction(
                customerId,
                {
                  amount: -proratedAmount, // Negative = credit to customer
                  currency: currency,
                  description: `Prorated credit for unused ${tierInfo.displayName} subscription time (${daysRemaining} days remaining)`,
                  metadata: {
                    userId: user.id,
                    subscriptionTier: tierInfo.tier,
                    billingCycle: tierInfo.billingCycle,
                    ...(user.organizationId && { organizationId: user.organizationId }),
                    daysUsed: daysUsed.toString(),
                    daysRemaining: daysRemaining.toString(),
                    originalAmount: (priceAmount / 100).toFixed(2),
                    refundAmount: (proratedAmount / 100).toFixed(2),
                  },
                }
              );
              
              console.log(`[Stripe Webhook] Issued prorated credit of $${(proratedAmount / 100).toFixed(2)} to customer ${customerId} for ${tierInfo.displayName} plan`);
              console.log(`[Stripe Webhook] Customer balance transaction ID: ${balanceTransaction.id}`);
              
              // Get updated customer balance for logging
              try {
                const customer = await stripe.customers.retrieve(customerId);
                if ('balance' in customer) {
                  const balanceUSD = (customer.balance / 100).toFixed(2);
                  console.log(`[Stripe Webhook] Customer balance after credit: $${balanceUSD}`);
                }
              } catch (balanceError) {
                console.error(`[Stripe Webhook] Failed to retrieve customer balance: ${balanceError}`);
                // Continue - this is just for logging
              }
            } else if (proratedAmount <= 0) {
              console.log(`[Stripe Webhook] No prorated credit issued - amount is zero or negative (${proratedAmount})`);
            } else if (!stripe) {
              console.warn(`[Stripe Webhook] Cannot issue prorated credit - Stripe not configured`);
            }
          } catch (creditError) {
            console.error(`[Stripe Webhook] Failed to issue prorated credit for ${tierInfo.displayName} plan, continuing with cancellation: ${creditError}`);
            // Continue with cancellation even if credit fails - don't block the cancellation
          }

          // ===== BUSINESS PLAN SPECIFIC: ORG CLEANUP =====
          if (isBusinessPlan && user.organizationId) {
            console.log(`[Stripe Webhook] Business Plan cancellation detected for organization ${user.organizationId}`);
            
            const org = await storage.getOrganization(user.organizationId);
            
            if (org) {
              const members = await storage.getOrganizationMembers(org.id);
              console.log(`[Stripe Webhook] Terminating ${members.length} organization members`);

              // Terminate each member (handle errors gracefully - don't let one failure block others)
              const terminationResults = [];
              for (const member of members) {
                try {
                  const memberUser = await storage.getUser(member.userId);
                  if (memberUser) {
                    await storage.updateUser(memberUser.id, {
                      subscriptionTier: 'free_trial',
                      organizationId: null,
                      subscriptionStatus: 'trial_ended',
                      subscriptionCancelledAt: new Date(),
                      stripeSubscriptionId: null,
                      currentPeriodStart: null,
                      currentPeriodEnd: null,
                    });
                    console.log(`[Stripe Webhook] Terminated member ${memberUser.id} (${memberUser.email})`);
                    terminationResults.push({ userId: memberUser.id, success: true });
                  }
                } catch (error) {
                  console.error(`[Stripe Webhook] Failed to terminate member ${member.userId}: ${error}`);
                  terminationResults.push({ userId: member.userId, success: false, error });
                }
              }

              // Clean up all member records (handle errors gracefully)
              for (const member of members) {
                try {
                  await storage.removeOrganizationMember(member.id);
                  console.log(`[Stripe Webhook] Removed organization member record ${member.id}`);
                } catch (error) {
                  console.error(`[Stripe Webhook] Failed to remove member record ${member.id}: ${error}`);
                }
              }

              // Delete the organization
              try {
                await storage.deleteOrganization(org.id);
                console.log(`[Stripe Webhook] Deleted organization ${org.id}`);
              } catch (error) {
                console.error(`[Stripe Webhook] Failed to delete organization ${org.id}: ${error}`);
              }

              console.log(`[Stripe Webhook] Business Plan termination complete. Results: ${JSON.stringify(terminationResults)}`);
            } else {
              console.warn(`[Stripe Webhook] Organization ${user.organizationId} not found`);
            }
          }

          // ===== STANDARD CANCELLATION FOR ALL TIERS =====
          console.log(`[Stripe Webhook] Processing standard cancellation for user ${user.id} (${tierInfo.displayName} plan)`);
          
          await storage.updateUser(user.id, {
            subscriptionTier: 'free_trial',
            subscriptionStatus: 'trial_ended',
            subscriptionCancelledAt: new Date(),
            stripeSubscriptionId: null,
            currentPeriodStart: null,
            currentPeriodEnd: null,
          });
          
          console.log(`[Stripe Webhook] Subscription cancelled for user ${user.id}`);
          break;
        }

        case 'customer.subscription.updated': {
          // Handle subscription updates (e.g., plan changes, renewals)
          const subscription = event.data.object as Stripe.Subscription;
          const customerId = typeof subscription.customer === 'string'
            ? subscription.customer
            : subscription.customer.id;
          
          const user = await storage.getUserByStripeId(customerId);
          if (user) {
            console.log(`[Stripe Webhook] Subscription updated for user ${user.id}`);
            // You can add logic here to update subscription details if needed
          }
          break;
        }

        default:
          console.log(`[Stripe Webhook] Unhandled event type: ${event.type}`);
      }

      res.json({ received: true });
    } catch (error) {
      console.error(`[Stripe Webhook] Error processing webhook: ${error}`);
      res.status(500).json({ error: 'Webhook processing failed' });
    }
  });

  // ===== AUTH ROUTES =====
  // Login, logout, callback routes are handled by setupAuth
  // Reference: blueprint:javascript_log_in_with_replit
  
  app.get('/api/auth/user', isAuthenticated, async (req: any, res) => {
    try {
      // Try userId first (set during login), fallback to claims.sub
      const userId = req.user.userId || req.user.claims?.sub;
      
      if (!userId) {
        console.error(`[API] /api/auth/user - No userId found in session: hasUser=${!!req.user}, hasUserId=${!!req.user?.userId}, hasClaims=${!!req.user?.claims}, hasSub=${!!req.user?.claims?.sub}`);
        return res.status(401).json({ message: "No user ID in session" });
      }
      
      console.log(`[API] /api/auth/user - Fetching user: ${userId}`);
      const user = await storage.getUser(userId);
      
      if (!user) {
        console.error(`[API] /api/auth/user - User not found in database: ${userId}`);
        return res.status(404).json({ message: "User not found" });
      }
      
      res.json(user);
    } catch (error) {
      console.error(`Error fetching user: ${error}`);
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

      if (validatedData.firstName !== undefined) {
        updates.firstName = validatedData.firstName;
      }

      if (validatedData.lastName !== undefined) {
        updates.lastName = validatedData.lastName;
      }

      if (validatedData.email) {
        const existingEmail = await storage.getUserByEmail(validatedData.email);
        if (existingEmail && existingEmail.id !== user.id) {
          return res.status(400).json({ error: "Email already in use" });
        }
        updates.email = validatedData.email;
      }

      if (validatedData.nudgePreferences !== undefined) {
        updates.nudgePreferences = validatedData.nudgePreferences;
      }

      if (validatedData.notificationPreferences !== undefined) {
        updates.notificationPreferences = validatedData.notificationPreferences;
      }

      const updatedUser = await storage.updateUser(userId, updates);
      
      if (!updatedUser) {
        return res.status(500).json({ error: "Failed to update profile" });
      }

      res.json(updatedUser);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error(`Update profile error: ${error}`);
      res.status(500).json({ error: "Failed to update profile" });
    }
  });

  // ===== GDPR/CCPA COMPLIANCE ROUTES =====
  
  // GDPR Article 15: Right to Access - Get data summary
  app.get("/api/user/privacy/summary", isAuthenticated, getUserDataSummary);
  
  // GDPR Article 20: Right to Data Portability - Export all user data
  app.get("/api/user/export", isAuthenticated, exportUserData);
  
  // GDPR Article 17: Right to Erasure - Delete all user data
  app.delete("/api/user/account", isAuthenticated, deleteUserData);
  
  // Cookie Consent - Save user preferences (server-side enforcement)
  app.post("/api/consent", saveConsent);

  // ===== WAITLIST ENDPOINT =====
  
  // Waitlist - Public endpoint for email collection with rate limiting and bot protection
  const waitlistRateLimiter = createRateLimiter();
  
  app.post("/api/waitlist", waitlistRateLimiter, async (req: Request, res: Response) => {
    const startTime = Date.now();
    
    try {
      // Validate honeypot field (bot protection)
      const honeypot = req.body.honeypot || req.body._hp || req.body.website;
      if (!validateHoneypot(honeypot)) {
        logger.warn(`[Waitlist] Honeypot field filled, likely bot submission from IP: ${req.ip}`);
        // Return success to avoid revealing honeypot to bots
        return res.json({
          success: true,
          message: "Thank you for joining our waitlist!",
          "data-testid": "waitlist-success"
        });
      }

      // Validate request body with Zod schema
      const validatedData = insertWaitlistEntrySchema.parse(req.body);
      const { email, name } = validatedData;

      // Normalize email
      const normalizedEmail = normalizeEmail(email);

      logger.info(`[Waitlist] Processing submission for: ${normalizedEmail}`);

      // Check for duplicate
      const isDuplicate = await waitlistStorage.isDuplicate(normalizedEmail);
      if (isDuplicate) {
        logger.info(`[Waitlist] Duplicate email attempt: ${normalizedEmail}`);
        
        // Enforce minimum delay even for duplicates
        const elapsed = Date.now() - startTime;
        if (elapsed < 1000) {
          await enforceMinDelay(1000 - elapsed);
        }

        return res.status(409).json({
          success: false,
          message: "You're already on our waitlist! We'll notify you when we launch.",
          "data-testid": "waitlist-duplicate"
        });
      }

      // Add to waitlist with fallback storage
      await waitlistStorage.addEntry(normalizedEmail, name);

      logger.info(`[Waitlist] Successfully added: ${normalizedEmail}`);

      // Enforce minimum 1-second delay
      const elapsed = Date.now() - startTime;
      if (elapsed < 1000) {
        await enforceMinDelay(1000 - elapsed);
      }

      res.json({
        success: true,
        message: "Thank you for joining our waitlist! We'll notify you when we launch.",
        "data-testid": "waitlist-success"
      });
    } catch (error) {
      logger.error(`[Waitlist] Error: ${error}`);

      // Enforce minimum delay even for errors
      const elapsed = Date.now() - startTime;
      if (elapsed < 1000) {
        await enforceMinDelay(1000 - elapsed);
      }

      // Handle Zod validation errors
      if (error instanceof ZodError) {
        const firstError = error.errors[0];
        return res.status(400).json({
          success: false,
          message: firstError.message || "Invalid email address. Please enter a valid email.",
          "data-testid": "waitlist-error"
        });
      }

      // Handle duplicate errors from storage layer
      if ((error as Error).message === 'DUPLICATE_EMAIL') {
        return res.status(409).json({
          success: false,
          message: "You're already on our waitlist! We'll notify you when we launch.",
          "data-testid": "waitlist-duplicate"
        });
      }

      // Generic error response
      res.status(500).json({
        success: false,
        message: "Unable to process your request. Please try again later.",
        "data-testid": "waitlist-error"
      });
    }
  });

  // ===== CONTACT FORM ENDPOINT =====
  
  // Contact form - Public endpoint for contact form submissions
  const contactRateLimiter = createRateLimiter();
  
  app.post("/api/contact", contactRateLimiter, async (req: Request, res: Response) => {
    const startTime = Date.now();
    
    try {
      // Validate request body with Zod schema
      const validatedData = contactFormSchema.parse(req.body);
      const { name, email, message } = validatedData;

      logger.info(`[Contact Form] Received message from: ${email}`);

      // In a production environment, you would:
      // 1. Send an email notification to support@saverflow.com
      // 2. Store the message in a database for tracking
      // For now, we'll just log it and return success
      
      console.log(`[Contact Form] Name: ${name}, Email: ${email}, Message: ${message}`);

      // Enforce minimum 500ms delay to prevent rapid submissions
      const elapsed = Date.now() - startTime;
      if (elapsed < 500) {
        await enforceMinDelay(500 - elapsed);
      }

      res.json({
        success: true,
        message: "Thank you for contacting us! We'll respond within 24 hours.",
      });
    } catch (error) {
      logger.error(`[Contact Form] Error: ${error}`);

      // Enforce minimum delay even for errors
      const elapsed = Date.now() - startTime;
      if (elapsed < 500) {
        await enforceMinDelay(500 - elapsed);
      }

      // Handle Zod validation errors
      if (error instanceof ZodError) {
        const firstError = error.errors[0];
        return res.status(400).json({
          success: false,
          message: firstError.message || "Please fill out all required fields correctly.",
        });
      }

      // Generic error response
      res.status(500).json({
        success: false,
        message: "Unable to send your message. Please try again later.",
      });
    }
  });

  // ===== WEEKLY SUMMARY EMAIL PREFERENCES =====
  
  app.post("/api/user/weekly-summary/preferences", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      
      // Validate request body with Zod schema
      const validatedData = weeklySummaryPreferencesSchema.parse(req.body);
      const { enabled, deliveryTime, includeSpending, includeSavings, includeGoals, includeInsights } = validatedData;
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Store preferences in nudgePreferences for now (can be extended to separate field)
      const weeklySummaryPrefs = {
        ...(user.nudgePreferences as any || {}),
        weeklySummary: {
          enabled: enabled || false,
          deliveryTime: deliveryTime || "09:00",
          includeSpending: includeSpending !== undefined ? includeSpending : true,
          includeSavings: includeSavings !== undefined ? includeSavings : true,
          includeGoals: includeGoals !== undefined ? includeGoals : true,
          includeInsights: includeInsights !== undefined ? includeInsights : true,
        }
      };

      const updatedUser = await storage.updateUser(userId, {
        nudgePreferences: weeklySummaryPrefs,
      });

      console.log(`[Weekly Summary] Preferences updated for user ${userId}:`, weeklySummaryPrefs.weeklySummary);

      res.json({ 
        success: true,
        preferences: weeklySummaryPrefs.weeklySummary,
      });
    } catch (error) {
      console.error(`Save weekly summary preferences error: ${error}`);
      res.status(500).json({ error: "Failed to save preferences" });
    }
  });

  // ===== ONBOARDING ROUTES =====

  app.post("/api/onboarding/complete", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const updatedUser = await storage.updateUser(userId, {
        onboardingCompleted: true,
        onboardingCompletedAt: new Date(),
      });
      
      // Award points for completing onboarding
      const levelUpInfo = await awardPoints(userId, 100, "Onboarding completed");
      
      // Get updated stats
      const stats = await storage.getUserStats(userId);
      
      // Create achievement for completing onboarding
      const achievement = await storage.createAchievement({
        userId,
        achievementType: "onboarding_complete",
        title: "Quick Learner",
        description: "Completed SaverFlow onboarding",
        icon: "sparkles",
        pointsAwarded: 100,
      });
      
      res.json({ 
        user: updatedUser,
        pointsEarned: 100,
        level: stats?.level || 1,
        achievements: [achievement.achievementType],
        leveledUp: levelUpInfo?.leveledUp || false,
        levelUpMessage: levelUpInfo?.message,
      });
    } catch (error) {
      console.error(`Complete onboarding error: ${error}`);
      res.status(500).json({ error: "Failed to complete onboarding" });
    }
  });

  app.post("/api/onboarding/tutorial-complete", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const updatedUser = await storage.updateUser(userId, {
        tutorialCompleted: true,
        tutorialCompletedAt: new Date(),
      });
      
      // Award points for completing tutorial
      await awardPoints(userId, 25, "Tutorial completed");
      
      res.json({ user: updatedUser });
    } catch (error) {
      console.error(`Complete tutorial error: ${error}`);
      res.status(500).json({ error: "Failed to complete tutorial" });
    }
  });

  app.post("/api/onboarding/feature-discovered", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { featureId } = req.body;
      
      if (!featureId) {
        return res.status(400).json({ error: "Feature ID is required" });
      }
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      const currentProgress = user.featureDiscoveryProgress as { discoveredFeatures: string[]; lastShownAt?: string } | undefined;
      const discoveredFeatures = currentProgress?.discoveredFeatures || [];
      
      if (!discoveredFeatures.includes(featureId)) {
        discoveredFeatures.push(featureId);
      }
      
      const updatedUser = await storage.updateUser(userId, {
        featureDiscoveryProgress: {
          discoveredFeatures,
          lastShownAt: new Date().toISOString(),
        },
      });
      
      res.json({ user: updatedUser });
    } catch (error) {
      console.error(`Feature discovered error: ${error}`);
      res.status(500).json({ error: "Failed to update feature discovery" });
    }
  });

  app.post("/api/onboarding/sample-data", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      
      // Import the sample data generator
      const { generateSampleData } = await import("./onboarding/sample-data");
      
      const result = await generateSampleData(storage, {
        userId,
        monthsOfData: 3,
      });
      
      // Mark user as having sample data
      await storage.updateUser(userId, {
        hasSampleData: true,
      });
      
      res.json({
        success: true,
        message: "Sample data generated successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Generate sample data error: ${error}`);
      res.status(500).json({ error: "Failed to generate sample data" });
    }
  });

  app.delete("/api/onboarding/sample-data", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      
      // Import the sample data clearer
      const { clearSampleData } = await import("./onboarding/sample-data");
      
      const result = await clearSampleData(storage, userId);
      
      // Mark user as no longer having sample data
      await storage.updateUser(userId, {
        hasSampleData: false,
      });
      
      res.json({
        success: true,
        message: "Sample data cleared successfully",
        data: result,
      });
    } catch (error) {
      console.error(`Clear sample data error: ${error}`);
      res.status(500).json({ error: "Failed to clear sample data" });
    }
  });

  // ===== SUBSCRIPTION MANAGEMENT ROUTES =====

  app.post("/api/user/subscription/pause", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const updatedUser = await storage.updateUser(userId, {
        subscriptionStatus: "paused",
        subscriptionPausedAt: new Date(),
      });
      res.json({ user: updatedUser });
    } catch (error) {
      console.error(`Pause subscription error: ${error}`);
      res.status(500).json({ error: "Failed to pause subscription" });
    }
  });

  app.post("/api/user/subscription/resume", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const updatedUser = await storage.updateUser(userId, {
        subscriptionStatus: "active",
        subscriptionPausedAt: null,
      });
      res.json({ user: updatedUser });
    } catch (error) {
      console.error(`Resume subscription error: ${error}`);
      res.status(500).json({ error: "Failed to resume subscription" });
    }
  });

  // Get cancellation preview with prorated refund calculation
  app.get("/api/user/subscription/cancel-preview", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Check if user has an active paid subscription
      if (user.subscriptionTier === "free_trial" || user.subscriptionStatus !== "active") {
        return res.json({
          isEligibleForRefund: false,
          message: "No active paid subscription to cancel",
        });
      }

      // Get subscription details
      const subscriptionPrice = user.subscriptionPrice ? parseFloat(user.subscriptionPrice) : 4.99;
      const periodStart = user.currentPeriodStart;
      const periodEnd = user.currentPeriodEnd;

      // If no billing period data, cannot calculate refund
      if (!periodStart || !periodEnd) {
        return res.json({
          isEligibleForRefund: false,
          subscriptionPrice,
          tier: user.subscriptionTier,
          message: "Unable to calculate refund - billing period information not available",
        });
      }

      // Calculate prorated refund
      const refundDetails = calculateProratedRefund(
        subscriptionPrice,
        new Date(periodStart),
        new Date(periodEnd)
      );

      res.json({
        ...refundDetails,
        subscriptionPrice,
        tier: user.subscriptionTier,
        periodStart,
        periodEnd,
        currentDate: new Date(),
      });
    } catch (error) {
      console.error(`Cancel preview error: ${error}`);
      res.status(500).json({ error: "Failed to calculate cancellation preview" });
    }
  });

  app.post("/api/user/subscription/cancel", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      // Check if user has an active paid subscription
      if (user.subscriptionTier === "free_trial" || user.subscriptionStatus !== "active") {
        return res.status(400).json({ error: "No active paid subscription to cancel" });
      }

      let refundAmount = 0;
      let refundDetails = null;

      // Calculate prorated refund if billing period exists
      if (user.currentPeriodStart && user.currentPeriodEnd && user.subscriptionPrice) {
        const subscriptionPrice = parseFloat(user.subscriptionPrice);
        refundDetails = calculateProratedRefund(
          subscriptionPrice,
          new Date(user.currentPeriodStart),
          new Date(user.currentPeriodEnd)
        );
        refundAmount = refundDetails.refundAmount;
      }

      // Process Stripe refund if eligible
      if (refundAmount > 0 && user.stripeSubscriptionId && stripe) {
        try {
          // Cancel the Stripe subscription
          await stripe.subscriptions.cancel(user.stripeSubscriptionId);

          // Create a rebate/disbursement using customer balance credit
          // This is processed as a credit rather than a chargeback
          if (user.stripeCustomerId) {
            // Add credit to customer balance (negative amount = credit)
            await stripe.customers.createBalanceTransaction(
              user.stripeCustomerId,
              {
                amount: Math.round(refundAmount * 100) * -1, // Negative for credit
                currency: 'usd',
                description: `Prorated credit (rebate) for subscription cancellation - ${refundDetails?.daysRemaining} unused days`,
                metadata: {
                  userId: userId,
                  refundType: 'prorated_cancellation_rebate',
                  daysUsed: refundDetails?.daysUsed.toString() || '0',
                  daysRemaining: refundDetails?.daysRemaining.toString() || '0',
                  refundAmount: refundAmount.toFixed(2),
                },
              }
            );
            
            // Stripe will automatically disburse positive balance to original payment method
            // This processes as a rebate/disbursement, not a chargeback or direct refund
          }
        } catch (stripeError) {
          console.error(`Stripe cancellation/credit error: ${stripeError}`);
          // Continue with local cancellation even if Stripe fails
        }
      } else if (user.stripeSubscriptionId && stripe) {
        // No refund, but still cancel the Stripe subscription
        try {
          await stripe.subscriptions.cancel(user.stripeSubscriptionId);
        } catch (stripeError) {
          console.error(`Stripe cancellation error: ${stripeError}`);
        }
      } else if (user.stripeSubscriptionId && !stripe) {
        console.warn("Cannot process Stripe cancellation - Stripe not configured");
      }

      // Update user record
      // IMPORTANT: Set trialEndsAt to now to immediately shut off access
      // This is required because user received prorated refund for unused time
      const updatedUser = await storage.updateUser(userId, {
        subscriptionStatus: "cancelled",
        subscriptionCancelledAt: new Date(),
        subscriptionTier: "free_trial",
        trialEndsAt: new Date(), // Immediate access shutoff (trial already expired)
        stripeSubscriptionId: null,
        currentPeriodStart: null,
        currentPeriodEnd: null,
      });

      res.json({ 
        user: updatedUser,
        refund: refundDetails ? {
          amount: refundAmount,
          percentage: refundDetails.refundPercentage,
          daysRefunded: refundDetails.daysRemaining,
        } : null,
      });
    } catch (error) {
      console.error(`Cancel subscription error: ${error}`);
      res.status(500).json({ error: "Failed to cancel subscription" });
    }
  });

  app.post("/api/user/subscription/payment-method", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      
      // Validate request body with Zod schema
      const validatedData = paymentMethodSchema.parse(req.body);
      const { last4, brand } = validatedData;

      const updatedUser = await storage.updateUser(userId, {
        paymentMethodLast4: last4,
        paymentMethodBrand: brand,
      });
      res.json({ user: updatedUser });
    } catch (error) {
      console.error(`Update payment method error: ${error}`);
      res.status(500).json({ error: "Failed to update payment method" });
    }
  });

  // POST /api/subscribe - Create or update subscription with prorated billing
  // Handles upgrades to Business Plan (creates org) and downgrades from Business Plan (deletes org)
  app.post("/api/subscribe", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      
      // Validate request body with Zod schema
      const validatedData = subscribeSchema.parse(req.body);
      const { tier, billingCycle, organizationName } = validatedData;
      
      console.log(`[Subscribe] User ${userId} subscribing to ${tier} (${billingCycle || 'monthly'})`);

      // Get current user
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      const currentTier = user.subscriptionTier;
      const isUpgradingToBusiness = tier === "business" && currentTier !== "business";
      const isDowngradingFromBusiness = currentTier === "business" && tier !== "business";

      console.log(`[Subscribe] Current tier: ${currentTier}, New tier: ${tier}`);
      console.log(`[Subscribe] Upgrading to business: ${isUpgradingToBusiness}, Downgrading from business: ${isDowngradingFromBusiness}`);

      // Check if Stripe is configured (required for all paid tiers)
      if (!stripe) {
        console.error('[Subscribe] Stripe not configured');
        return res.status(503).json({ error: 'Stripe integration not configured. Please contact support.' });
      }

      let stripeSubscription: Stripe.Subscription | null = null;
      let stripeCustomer: Stripe.Customer | null = null;

      // Handle Stripe subscription for all tiers (no free tier)
      if (stripe) {
        try {
          // Get or create Stripe customer
          if (user.stripeCustomerId) {
            stripeCustomer = await stripe.customers.retrieve(user.stripeCustomerId) as Stripe.Customer;
          } else {
            stripeCustomer = await stripe.customers.create({
              email: user.email || undefined,
              metadata: {
                userId: userId,
                tier: tier,
              },
            });
            
            // Update user with Stripe customer ID
            await storage.updateUser(userId, {
              stripeCustomerId: stripeCustomer.id,
            });
            
            console.log(`[Subscribe] Created Stripe customer ${stripeCustomer.id}`);
          }

          const priceId = getStripePriceId(tier, billingCycle || 'monthly');

          // Check if user has existing subscription
          if (user.stripeSubscriptionId) {
            console.log(`[Subscribe] Updating existing subscription ${user.stripeSubscriptionId}`);
            
            // Update existing subscription with proration
            stripeSubscription = await stripe.subscriptions.update(
              user.stripeSubscriptionId,
              {
                items: [{
                  id: (await stripe.subscriptions.retrieve(user.stripeSubscriptionId)).items.data[0].id,
                  price: priceId,
                }],
                proration_behavior: 'always_invoice', // Immediate prorated billing
                metadata: {
                  userId: userId,
                  tier: tier,
                  upgradeType: isUpgradingToBusiness ? 'to_business' : isDowngradingFromBusiness ? 'from_business' : 'tier_change',
                },
              }
            );
            
            console.log(`[Subscribe] Updated Stripe subscription with proration`);
          } else {
            console.log(`[Subscribe] Creating new subscription`);
            
            // Create new subscription
            stripeSubscription = await stripe.subscriptions.create({
              customer: stripeCustomer.id,
              items: [{ price: priceId }],
              metadata: {
                userId: userId,
                tier: tier,
              },
            });
            
            console.log(`[Subscribe] Created Stripe subscription ${stripeSubscription.id}`);
          }
        } catch (stripeError) {
          console.error(`[Subscribe] Stripe error: ${stripeError}`);
          return res.status(500).json({ 
            error: 'Failed to process subscription with Stripe',
            details: stripeError instanceof Error ? stripeError.message : 'Unknown Stripe error'
          });
        }
      }

      // Handle Business Plan upgrade: create organization
      let organization = null;
      if (isUpgradingToBusiness) {
        console.log(`[Subscribe] Upgrading to Business Plan - creating organization`);
        
        const orgSetup = await setupBusinessOrganization(userId, user.subscriptionTier, organizationName || 'My Organization', billingCycle || 'monthly');
        
        if (!orgSetup.success) {
          // Rollback Stripe subscription if org setup fails
          if (stripeSubscription && stripe) {
            try {
              await stripe.subscriptions.cancel(stripeSubscription.id);
              console.log(`[Subscribe] Rolled back Stripe subscription ${stripeSubscription.id}`);
            } catch (rollbackError) {
              console.error(`[Subscribe] Failed to rollback Stripe subscription: ${rollbackError}`);
            }
          }
          
          return res.status(500).json({ 
            error: 'Failed to create organization',
            details: orgSetup.error
          });
        }
        
        organization = orgSetup.organization;
        console.log(`[Subscribe] Created organization ${organization.id}`);
      }

      // Handle Business Plan downgrade: delete organization
      if (isDowngradingFromBusiness && user.organizationId) {
        console.log(`[Subscribe] Downgrading from Business Plan - deleting organization ${user.organizationId}`);
        
        const orgTeardown = await teardownBusinessOrganization(user.organizationId);
        
        if (!orgTeardown.success) {
          console.error(`[Subscribe] Failed to teardown organization: ${orgTeardown.error}`);
          // Don't fail the request - log and continue
          // Organization cleanup can be done manually if needed
        } else {
          console.log(`[Subscribe] Successfully tore down organization ${user.organizationId}`);
        }
      }

      // Update user with subscription details
      const now = new Date();
      const periodEnd = stripeSubscription 
        ? new Date((stripeSubscription as any).current_period_end * 1000)
        : new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 days from now

      const userUpdates: any = {
        subscriptionTier: tier,
        subscriptionStatus: "active",
        billingCycle: billingCycle || 'monthly',
        subscriptionStartedAt: user.subscriptionStartedAt || now,
        subscriptionCancelledAt: null,
        subscriptionPausedAt: null,
      };

      if (stripeSubscription && stripe) {
        userUpdates.stripeSubscriptionId = stripeSubscription.id;
        userUpdates.currentPeriodStart = new Date((stripeSubscription as any).current_period_start * 1000);
        userUpdates.currentPeriodEnd = periodEnd;
        
        // Store subscription price for refund calculations
        const priceAmount = stripeSubscription.items.data[0]?.price.unit_amount;
        if (priceAmount) {
          userUpdates.subscriptionPrice = (priceAmount / 100).toString();
        }
      }

      // If downgrading from business, ensure organizationId is cleared
      if (isDowngradingFromBusiness) {
        userUpdates.organizationId = null;
      }

      const updatedUser = await storage.updateUser(userId, userUpdates);

      console.log(`[Subscribe] Successfully updated user ${userId} to tier ${tier}`);

      res.json({ 
        user: updatedUser,
        organization: organization || undefined,
        subscription: stripeSubscription ? {
          id: stripeSubscription.id,
          status: stripeSubscription.status,
          currentPeriodEnd: periodEnd,
        } : undefined,
      });
    } catch (error) {
      console.error(`[Subscribe] Subscription error: ${error}`);
      res.status(500).json({ 
        error: "Failed to update subscription",
        details: error instanceof Error ? error.message : 'Unknown error'
      });
    }
  });

  // ===== ORGANIZATION ROUTES (BUSINESS PLAN) =====

  // 1. POST /api/organizations - Create new organization (business plan signup)
  app.post("/api/organizations", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = organizationCreateSchema.parse(req.body);

      // Check if user already belongs to an organization
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      if (user.organizationId) {
        return res.status(400).json({ error: "User already belongs to an organization" });
      }

      // Create organization with current user as owner
      const organization = await storage.createOrganization({
        name: validatedData.name,
        ownerId: userId,
        subscriptionTier: "business",
        subscriptionStatus: "active",
        billingCycle: validatedData.billingCycle,
        maxSeats: 3, // 1 admin + 2 team members for business plan
        // usedSeats defaults to 1 in the schema
      });

      // Update user's organizationId and subscriptionTier
      await storage.updateUser(userId, {
        organizationId: organization.id,
        subscriptionTier: "business",
      });

      // Create organizationMember record with role='admin' for the owner
      await storage.createOrganizationMember({
        organizationId: organization.id,
        userId: userId,
        role: "admin",
        status: "active",
        joinedAt: new Date(),
      });

      res.json(organization);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error(`Create organization error: ${error}`);
      res.status(500).json({ error: "Failed to create organization" });
    }
  });

  // 2. GET /api/organizations/me - Get current user's organization
  app.get("/api/organizations/me", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);

      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }

      if (!user.organizationId) {
        return res.status(404).json({ error: "User does not belong to an organization" });
      }

      const organization = await storage.getOrganization(user.organizationId);
      if (!organization) {
        return res.status(404).json({ error: "Organization not found" });
      }

      res.json(organization);
    } catch (error) {
      console.error(`Get organization error: ${error}`);
      res.status(500).json({ error: "Failed to fetch organization" });
    }
  });

  // 3. POST /api/organizations/:id/members/invite - Invite team member (admin only)
  // Invitation Flow:
  // 1. Admin invites user by email -> status='invited'
  // 2. User accepts invitation -> POST /api/organizations/:id/members/:memberId/accept -> status='active', joinedAt=now
  app.post("/api/organizations/:id/members/invite", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { id: organizationId } = req.params;
      const validatedData = inviteMemberSchema.parse(req.body);

      // Get current user to verify their organization
      const currentUser = await storage.getUser(userId);
      if (!currentUser) {
        return res.status(404).json({ error: "User not found" });
      }

      // SECURITY: Validate that the organization ID in the URL matches the user's organization
      if (currentUser.organizationId !== organizationId) {
        return res.status(403).json({ error: "You can only invite members to your own organization" });
      }

      // Check if organization exists
      const organization = await storage.getOrganization(organizationId);
      if (!organization) {
        return res.status(404).json({ error: "Organization not found" });
      }

      // Check if user is admin of the organization
      const currentUserMember = await storage.getOrganizationMemberByUserId(organizationId, userId);
      if (!currentUserMember || currentUserMember.role !== "admin") {
        return res.status(403).json({ error: "Only admins can invite team members" });
      }

      // Check if organization has available seats
      if (organization.usedSeats >= organization.maxSeats) {
        return res.status(400).json({ error: "No available seats. Maximum team size reached." });
      }

      // Check if user with this email already exists
      let invitedUser = await storage.getUserByEmail(validatedData.email);
      
      // Create user if doesn't exist
      if (!invitedUser) {
        invitedUser = await storage.createUser({
          email: validatedData.email,
          subscriptionTier: "business",
          subscriptionStatus: "active",
        });
      } else {
        // Check if user is already a member
        const existingMember = await storage.getOrganizationMemberByUserId(organizationId, invitedUser.id);
        if (existingMember) {
          return res.status(400).json({ error: "User is already a member of this organization" });
        }
      }

      // Create organizationMember with status='invited' (user must accept to become 'active')
      const member = await storage.createOrganizationMember({
        organizationId,
        userId: invitedUser.id,
        role: "member",
        status: "invited",
        invitedByUserId: userId,
      });

      // Atomically increment organization.usedSeats
      // This prevents race conditions when multiple invites happen simultaneously
      await storage.incrementOrganizationSeats(organizationId, 1);

      // Update invited user's organizationId
      await storage.updateUser(invitedUser.id, {
        organizationId,
      });

      res.json(member);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error(`Invite member error: ${error}`);
      res.status(500).json({ error: "Failed to invite team member" });
    }
  });

  // 4. DELETE /api/organizations/:id/members/:memberId - Remove team member (admin only)
  app.delete("/api/organizations/:id/members/:memberId", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { id: organizationId, memberId } = req.params;

      // Get current user to verify their organization
      const currentUser = await storage.getUser(userId);
      if (!currentUser) {
        return res.status(404).json({ error: "User not found" });
      }

      // SECURITY: Validate that the organization ID in the URL matches the user's organization
      if (currentUser.organizationId !== organizationId) {
        return res.status(403).json({ error: "You can only remove members from your own organization" });
      }

      // Check if organization exists
      const organization = await storage.getOrganization(organizationId);
      if (!organization) {
        return res.status(404).json({ error: "Organization not found" });
      }

      // Check if user is admin of the organization
      const currentUserMember = await storage.getOrganizationMemberByUserId(organizationId, userId);
      if (!currentUserMember || currentUserMember.role !== "admin") {
        return res.status(403).json({ error: "Only admins can remove team members" });
      }

      // Get the member to be removed
      const memberToRemove = await storage.getOrganizationMember(memberId);
      if (!memberToRemove) {
        return res.status(404).json({ error: "Member not found" });
      }

      // SECURITY: Explicit check that member belongs to the user's organization
      if (memberToRemove.organizationId !== organizationId) {
        return res.status(403).json({ error: "Member does not belong to your organization" });
      }

      // Check member is not the owner
      if (memberToRemove.userId === organization.ownerId) {
        return res.status(400).json({ error: "Cannot remove the organization owner" });
      }

      // Delete organizationMember
      await storage.removeOrganizationMember(memberId);

      // Atomically decrement organization.usedSeats
      // This prevents race conditions when multiple removals happen simultaneously
      await storage.incrementOrganizationSeats(organizationId, -1);

      // Update removed user's organizationId to null
      await storage.updateUser(memberToRemove.userId, {
        organizationId: null,
      });

      res.json({ success: true });
    } catch (error) {
      console.error(`Remove member error: ${error}`);
      res.status(500).json({ error: "Failed to remove team member" });
    }
  });

  // 5. POST /api/organizations/:id/members/:memberId/accept - Accept team invitation
  // This route allows an invited user to accept their invitation and become an active member
  app.post("/api/organizations/:id/members/:memberId/accept", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { id: organizationId, memberId } = req.params;

      // Get the member record
      const member = await storage.getOrganizationMember(memberId);
      if (!member) {
        return res.status(404).json({ error: "Invitation not found" });
      }

      // SECURITY: Verify the user matches the memberId (can only accept own invitation)
      if (member.userId !== userId) {
        return res.status(403).json({ error: "You can only accept your own invitation" });
      }

      // SECURITY: Verify the organization ID matches
      if (member.organizationId !== organizationId) {
        return res.status(403).json({ error: "Invitation does not belong to this organization" });
      }

      // Verify the invitation is in 'invited' status
      if (member.status !== "invited") {
        return res.status(400).json({ error: `Cannot accept invitation with status: ${member.status}` });
      }

      // Accept the invitation: set status='active' and joinedAt=now
      const updatedMember = await storage.updateOrganizationMember(memberId, {
        status: "active",
        joinedAt: new Date(),
      });

      res.json(updatedMember);
    } catch (error) {
      console.error(`Accept invitation error: ${error}`);
      res.status(500).json({ error: "Failed to accept invitation" });
    }
  });

  // 6. GET /api/organizations/:id/members - List all organization members
  app.get("/api/organizations/:id/members", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { id: organizationId } = req.params;

      // Get current user to verify their organization
      const currentUser = await storage.getUser(userId);
      if (!currentUser) {
        return res.status(404).json({ error: "User not found" });
      }

      // SECURITY: Validate that the organization ID in the URL matches the user's organization
      if (currentUser.organizationId !== organizationId) {
        return res.status(403).json({ error: "You can only view members of your own organization" });
      }

      // Check if organization exists
      const organization = await storage.getOrganization(organizationId);
      if (!organization) {
        return res.status(404).json({ error: "Organization not found" });
      }

      // Check if user is a member of the organization
      const currentUserMember = await storage.getOrganizationMemberByUserId(organizationId, userId);
      if (!currentUserMember) {
        return res.status(403).json({ error: "You are not a member of this organization" });
      }

      // Get all organization members
      const members = await storage.getOrganizationMembers(organizationId);

      // Fetch user details for each member
      const membersWithUserDetails = await Promise.all(
        members.map(async (member) => {
          const user = await storage.getUser(member.userId);
          return {
            ...member,
            user: user ? {
              id: user.id,
              email: user.email,
              firstName: user.firstName,
              lastName: user.lastName,
            } : null,
          };
        })
      );

      res.json(membersWithUserDetails);
    } catch (error) {
      console.error(`Get members error: ${error}`);
      res.status(500).json({ error: "Failed to fetch organization members" });
    }
  });

  // 7. GET /api/organizations/:id/analytics - Aggregate financial data across organization members
  app.get("/api/organizations/:id/analytics", isAuthenticated, requireOrganizationMember, async (req: any, res: Response) => {
    try {
      // SECURITY: Use only the verified organization from middleware, never req.params
      const organization = req.organization!;

      // Get all active members of the organization
      const allMembers = await storage.getOrganizationMembers(organization.id);
      const activeMembers = allMembers.filter(member => member.status === "active");

      // Initialize aggregated data
      let totalAccounts = 0;
      let totalTransactions = 0;
      let totalSpending = 0;
      let totalIncome = 0;
      let totalSavings = 0;
      let totalFlowScore = 0;
      let membersWithFlowScore = 0;

      // Aggregate data for each active member
      for (const member of activeMembers) {
        // Get member's accounts
        const accounts = await storage.getAccountsByUserId(member.userId);
        totalAccounts += accounts.length;

        // Get member's transactions
        const transactions = await storage.getTransactionsByUserId(member.userId);
        totalTransactions += transactions.length;

        // Aggregate income and spending
        for (const transaction of transactions) {
          const amount = parseFloat(transaction.amount);
          if (amount > 0) {
            totalIncome += amount;
          } else {
            totalSpending += Math.abs(amount);
          }
        }

        // Get member's savings goals
        const goals = await storage.getGoalsByUserId(member.userId);
        for (const goal of goals) {
          totalSavings += parseFloat(goal.currentAmount);
        }

        // Get member's stats for FlowScore
        const stats = await storage.getUserStats(member.userId);
        if (stats && stats.flowScore) {
          totalFlowScore += stats.flowScore;
          membersWithFlowScore++;
        }
      }

      // Calculate averages
      const averageFlowScore = membersWithFlowScore > 0 
        ? Math.round(totalFlowScore / membersWithFlowScore) 
        : 0;

      const netCashFlow = totalIncome - totalSpending;

      // Return aggregated analytics
      const analytics = {
        organizationId: organization.id,
        organizationName: organization.name,
        memberCount: activeMembers.length,
        totalAccounts,
        totalTransactions,
        totalSpending: Math.round(totalSpending * 100) / 100,
        totalIncome: Math.round(totalIncome * 100) / 100,
        netCashFlow: Math.round(netCashFlow * 100) / 100,
        totalSavings: Math.round(totalSavings * 100) / 100,
        averageFlowScore,
        aggregatedAt: new Date(),
      };

      res.json(analytics);
    } catch (error) {
      console.error(`Get organization analytics error: ${error}`);
      res.status(500).json({ error: "Failed to fetch organization analytics" });
    }
  });

  // ===== ACCOUNT ROUTES =====

  app.get("/api/accounts", isAuthenticated, async (req: any, res: Response) => {
    try {
      const accounts = await storage.getAccountsByUserId(req.user.claims.sub);
      res.json(accounts);
    } catch (error) {
      console.error(`Get accounts error: ${error}`);
      res.status(500).json({ error: "Failed to fetch accounts" });
    }
  });

  app.post("/api/accounts", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertAccountSchema.parse({
        ...req.body,
        userId,
      });

      const account = await storage.createAccount(validatedData);
      
      // Initialize user stats if this is their first account (completing onboarding)
      const existingStats = await storage.getUserStats(userId);
      if (!existingStats) {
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
      }
      
      res.json(account);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error(`Create account error: ${error}`);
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
      console.error(`Disconnect account error: ${error}`);
      res.status(500).json({ error: "Failed to disconnect account" });
    }
  });

  app.patch("/api/accounts/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const { id } = req.params;
      
      // Verify account belongs to user
      const account = await storage.getAccount(id);
      if (!account || account.userId !== req.user.claims.sub) {
        return res.status(404).json({ error: "Account not found" });
      }

      const updates = req.body;
      
      // Validate and format balance if present
      if (updates.balance !== undefined) {
        const balanceNum = parseFloat(updates.balance);
        if (isNaN(balanceNum) || balanceNum < 0) {
          return res.status(400).json({ error: "Invalid balance value" });
        }
        updates.balance = balanceNum.toFixed(2);
      }
      
      const updated = await storage.updateAccount(id, updates);
      res.json(updated);
    } catch (error) {
      console.error(`Update account error: ${error}`);
      res.status(500).json({ error: "Failed to update account" });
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
      console.error(`Delete account error: ${error}`);
      res.status(500).json({ error: "Failed to delete account" });
    }
  });

  // ===== TRANSACTION ROUTES =====

  app.get("/api/transactions", isAuthenticated, async (req: any, res: Response) => {
    try {
      let transactions = await storage.getTransactionsByUserId(req.user.claims.sub);
      
      // Apply search and filters from query parameters
      const { search, category, type, startDate, endDate } = req.query;
      
      if (search && typeof search === 'string') {
        const searchLower = search.toLowerCase();
        transactions = transactions.filter(t => 
          t.description.toLowerCase().includes(searchLower)
        );
      }
      
      if (category && typeof category === 'string') {
        transactions = transactions.filter(t => t.category === category);
      }
      
      if (type && typeof type === 'string') {
        transactions = transactions.filter(t => t.type === type);
      }
      
      if (startDate && typeof startDate === 'string') {
        const start = new Date(startDate);
        transactions = transactions.filter(t => new Date(t.date) >= start);
      }
      
      if (endDate && typeof endDate === 'string') {
        const end = new Date(endDate);
        transactions = transactions.filter(t => new Date(t.date) <= end);
      }
      
      res.json(transactions);
    } catch (error) {
      console.error(`Get transactions error: ${error}`);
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
      console.error(`Create transaction error: ${error}`);
      res.status(500).json({ error: "Failed to create transaction" });
    }
  });

  app.patch("/api/transactions/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;

      // Verify transaction belongs to user
      const transactions = await storage.getTransactionsByUserId(userId);
      const transaction = transactions.find(t => t.id === id);
      if (!transaction) {
        return res.status(404).json({ error: "Transaction not found" });
      }

      const updates = req.body;
      
      // Convert date string to Date object if present
      if (updates.date && typeof updates.date === 'string') {
        updates.date = new Date(updates.date);
      }
      
      const updated = await storage.updateTransaction(id, updates);
      res.json(updated);
    } catch (error) {
      console.error(`Update transaction error: ${error}`);
      res.status(500).json({ error: "Failed to update transaction" });
    }
  });

  app.delete("/api/transactions/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;

      // Verify transaction belongs to user
      const transactions = await storage.getTransactionsByUserId(userId);
      const transaction = transactions.find(t => t.id === id);
      if (!transaction) {
        return res.status(404).json({ error: "Transaction not found" });
      }

      await storage.deleteTransaction(id);
      res.json({ success: true });
    } catch (error) {
      console.error(`Delete transaction error: ${error}`);
      res.status(500).json({ error: "Failed to delete transaction" });
    }
  });

  app.get("/api/transactions/export", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const transactions = await storage.getTransactionsByUserId(userId);
      
      // Convert to CSV format
      const headers = ['Date', 'Description', 'Category', 'Type', 'Amount'];
      const rows = transactions.map(t => [
        new Date(t.date).toLocaleDateString(),
        t.description,
        t.category,
        t.type,
        t.amount
      ]);
      
      const csv = [
        headers.join(','),
        ...rows.map(row => row.join(','))
      ].join('\n');
      
      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename="transactions-${new Date().toISOString().split('T')[0]}.csv"`);
      res.send(csv);
    } catch (error) {
      console.error(`Export transactions error: ${error}`);
      res.status(500).json({ error: "Failed to export transactions" });
    }
  });

  // ===== SAVINGS GOAL ROUTES =====

  app.get("/api/goals", isAuthenticated, async (req: any, res: Response) => {
    try {
      const goals = await storage.getGoalsByUserId(req.user.claims.sub);
      res.json(goals);
    } catch (error) {
      console.error(`Get goals error: ${error}`);
      res.status(500).json({ error: "Failed to fetch goals" });
    }
  });

  app.post("/api/goals", isAuthenticated, async (req: any, res: Response) => {
    try {
      const bodyData = { ...req.body, userId: req.user.claims.sub };
      
      // Convert deadline string to Date object if present
      if (bodyData.deadline && typeof bodyData.deadline === 'string') {
        bodyData.deadline = new Date(bodyData.deadline);
      }
      
      const validatedData = insertSavingsGoalSchema.parse(bodyData);

      const goal = await storage.createGoal(validatedData);
      res.json(goal);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error(`Create goal error: ${error}`);
      res.status(500).json({ error: "Failed to create goal" });
    }
  });

  app.patch("/api/goals/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;

      // Verify goal belongs to user
      const goal = await storage.getGoal(id);
      if (!goal || goal.userId !== userId) {
        return res.status(404).json({ error: "Goal not found" });
      }

      const updates = req.body;
      
      // Convert deadline string to Date object if present
      if (updates.deadline && typeof updates.deadline === 'string') {
        updates.deadline = new Date(updates.deadline);
      }
      
      const updated = await storage.updateGoalDetails(id, updates);
      res.json(updated);
    } catch (error) {
      console.error(`Update goal error: ${error}`);
      res.status(500).json({ error: "Failed to update goal" });
    }
  });

  app.post("/api/goals/:id/contribute", isAuthenticated, async (req: any, res: Response) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      
      // Validate request body with Zod schema
      const validatedData = goalContributeSchema.parse(req.body);
      const amount = validatedData.amount.toString();

      // Verify goal belongs to user
      const goal = await storage.getGoal(id);
      if (!goal || goal.userId !== userId) {
        return res.status(404).json({ error: "Goal not found" });
      }

      const updated = await storage.contributeToGoal(id, amount);
      
      // Award points for contributing to goal
      await awardPoints(userId, 10, 'goal_contribution');

      res.json(updated);
    } catch (error) {
      console.error(`Contribute to goal error: ${error}`);
      res.status(500).json({ error: "Failed to contribute to goal" });
    }
  });

  app.delete("/api/goals/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;

      // Verify goal belongs to user
      const goal = await storage.getGoal(id);
      if (!goal || goal.userId !== userId) {
        return res.status(404).json({ error: "Goal not found" });
      }

      await storage.deleteGoal(id);
      res.json({ success: true });
    } catch (error) {
      console.error(`Delete goal error: ${error}`);
      res.status(500).json({ error: "Failed to delete goal" });
    }
  });

  // ===== AI SUGGESTION ROUTES =====

  app.get("/api/suggestions", isAuthenticated, requirePremiumAccess, async (req: any, res: Response) => {
    try {
      const suggestions = await storage.getSuggestionsByUserId(req.user.claims.sub);
      res.json(suggestions);
    } catch (error) {
      console.error(`Get suggestions error: ${error}`);
      res.status(500).json({ error: "Failed to fetch suggestions" });
    }
  });

  app.post("/api/suggestions/generate", isAuthenticated, requirePremiumAccess, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      
      // Check if OpenAI is configured
      if (!openai) {
        return res.status(503).json({ 
          error: "AI suggestion generation not available - OpenAI integration not configured" 
        });
      }
      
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
      console.error(`Generate suggestions error: ${error}`);
      res.status(500).json({ error: "Failed to generate suggestions" });
    }
  });

  app.patch("/api/suggestions/:id", isAuthenticated, requirePremiumAccess, async (req: any, res: Response) => {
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
          const totalPoints = pointsEarned + achievementPoints;
          console.log(`[GAMIFICATION DEBUG] Suggestion approved: currentPoints=${stats.totalPointsEarned}, suggestionPoints=${pointsEarned}, achievementPoints=${achievementPoints}, totalPointsToAward=${totalPoints}`);
          
          await storage.updateUserStats(userId, {
            totalSugggestionsApproved: newTotal,
          });
          
          // Award points and check for level up
          await awardPoints(userId, totalPoints, 'suggestion_approved');
        }
      }

      res.json(updated);
    } catch (error) {
      if (error instanceof ZodError) {
        return res.status(400).json({ error: error.errors[0].message });
      }
      console.error(`Update suggestion error: ${error}`);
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
      console.error(`Forecast error: ${error}`);
      res.status(500).json({ error: "Failed to generate forecast" });
    }
  });

  // ===== FLOWSCORE™ ROUTE =====

  app.get("/api/flowscore", isAuthenticated, requirePremiumAccess, async (req: any, res: Response) => {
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
      console.error(`FlowScore error: ${error}`);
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
      console.error(`Get stats error: ${error}`);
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

        // Update stats with streak info
        await storage.updateUserStats(userId, {
          currentStreak: newStreak,
          longestStreak: newLongestStreak,
          lastCheckIn: now,
        });
        
        // Award points and check for level up
        const totalPointsToAward = pointsForCheckIn + streakAchievementPoints;
        const levelInfo = await awardPoints(userId, totalPointsToAward, 'daily_checkin');
        
        // Get updated stats after points award
        const updatedStats = await storage.getUserStats(userId);

        res.json({ 
          stats: updatedStats, 
          pointsEarned: pointsForCheckIn,
          levelUp: levelInfo?.leveledUp ? {
            oldLevel: levelInfo.oldLevel,
            newLevel: levelInfo.newLevel,
            message: levelInfo.message,
          } : null,
          isNewDay: true 
        });
      } else {
        res.json({ stats, pointsEarned: 0, isNewDay: false });
      }
    } catch (error) {
      console.error(`Check-in error: ${error}`);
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
      console.error(`Get achievements error: ${error}`);
      res.status(500).json({ error: "Failed to get achievements" });
    }
  });

  // Leaderboard opt-in/out
  app.post("/api/gamification/leaderboard/opt-in", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { optedIn } = req.body;
      
      // In a real implementation, this would update a user preference
      // For now, we'll just return success
      res.json({ success: true, optedIn });
    } catch (error) {
      console.error(`Leaderboard opt-in error: ${error}`);
      res.status(500).json({ error: "Failed to update leaderboard preference" });
    }
  });

  // ===== AUTOCATEGORIZE+™ ROUTES =====

  // Get uncategorized transactions
  app.get("/api/transactions/uncategorized", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const transactions = await storage.getUncategorizedTransactions(userId);
      res.json(transactions);
    } catch (error) {
      console.error(`Get uncategorized transactions error: ${error}`);
      res.status(500).json({ error: "Failed to fetch uncategorized transactions" });
    }
  });

  // Auto-categorize a transaction
  app.post("/api/transactions/:id/categorize", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      // Direct lookup instead of loading all transactions
      const transaction = await storage.getTransaction(id);
      
      if (!transaction || transaction.userId !== userId) {
        return res.status(404).json({ error: "Transaction not found" });
      }
      
      const result = await hybridCategorize(transaction);
      const updated = await storage.updateTransactionCategory(
        id,
        result.category,
        result.confidence,
        result.source
      );
      
      res.json(updated);
    } catch (error) {
      console.error(`Categorize transaction error: ${error}`);
      res.status(500).json({ error: "Failed to categorize transaction" });
    }
  });

  // Update transaction review status
  app.patch("/api/transactions/:id/review", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const { reviewStatus } = transactionReviewSchema.parse(req.body);
      
      // Direct lookup instead of loading all transactions
      const transaction = await storage.getTransaction(id);
      
      if (!transaction || transaction.userId !== userId) {
        return res.status(404).json({ error: "Transaction not found" });
      }
      
      const updated = await storage.updateTransactionReviewStatus(id, reviewStatus);
      res.json(updated);
    } catch (error) {
      console.error(`Update review status error: ${error}`);
      res.status(500).json({ error: "Failed to update review status" });
    }
  });

  // ===== SCENARIO BUILDER 2.0™ ROUTES =====

  // Get user scenarios
  app.get("/api/scenarios", isAuthenticated, requirePremiumAccess, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const scenarios = await storage.getScenariosByUserId(userId);
      res.json(scenarios);
    } catch (error) {
      console.error(`Get scenarios error: ${error}`);
      res.status(500).json({ error: "Failed to fetch scenarios" });
    }
  });

  // Create a new scenario
  app.post("/api/scenarios", isAuthenticated, requirePremiumAccess, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = scenarioCreateSchema.parse(req.body);
      const { name, changes } = validatedData;
      
      // Get current financial data
      const accounts = await storage.getAccountsByUserId(userId);
      const transactions = await storage.getTransactionsByUserId(userId);
      
      const baselineBalance = accounts.reduce((sum, acc) => sum + parseFloat(acc.balance), 0);
      
      // Calculate income and expenses
      const last30Days = transactions.filter(t => {
        const daysAgo = (Date.now() - new Date(t.date).getTime()) / (1000 * 60 * 60 * 24);
        return daysAgo <= 30;
      });
      
      const monthlyIncome = last30Days
        .filter(t => t.type === "income")
        .reduce((sum, t) => sum + parseFloat(t.amount), 0);
      
      const monthlyExpenses = last30Days
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);
      
      // Transform changes object to array format expected by calculateScenarioProjections
      const changesArray = [];
      if (changes.incomeChange && changes.incomeChange !== 0) {
        changesArray.push({
          type: "income_change" as const,
          amount: changes.incomeChange,
          description: `Income change: ${changes.incomeChange > 0 ? '+' : ''}${changes.incomeChange}`
        });
      }
      if (changes.expenseChange && changes.expenseChange !== 0) {
        changesArray.push({
          type: "expense_change" as const,
          amount: changes.expenseChange,
          description: `Expense change: ${changes.expenseChange > 0 ? '+' : ''}${changes.expenseChange}`
        });
      }
      
      // Calculate projections
      const projections = calculateScenarioProjections(
        baselineBalance,
        monthlyIncome,
        monthlyExpenses,
        changesArray
      );
      
      // Calculate FlowScore impact
      const flowScoreImpact = await calculateFlowScoreImpact(
        baselineBalance,
        projections.projectedBalance90,
        transactions
      );
      
      const scenario = await storage.createScenario({
        userId,
        name,
        changes,
        baselineBalance: String(baselineBalance),
        projectedBalance30: String(projections.projectedBalance30),
        projectedBalance60: String(projections.projectedBalance60),
        projectedBalance90: String(projections.projectedBalance90),
        riskBand: projections.riskBand,
        flowScoreImpact,
        confidenceLevel: projections.confidenceLevel,
      });
      
      res.json(scenario);
    } catch (error) {
      console.error(`Create scenario error: ${error}`);
      res.status(500).json({ error: "Failed to create scenario" });
    }
  });

  // Delete a scenario
  app.delete("/api/scenarios/:id", isAuthenticated, requirePremiumAccess, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const scenario = await storage.getScenario(id);
      if (!scenario || scenario.userId !== userId) {
        return res.status(404).json({ error: "Scenario not found" });
      }
      
      await storage.deleteScenario(id);
      res.json({ success: true });
    } catch (error) {
      console.error(`Delete scenario error: ${error}`);
      res.status(500).json({ error: "Failed to delete scenario" });
    }
  });

  // ===== CASHPULSE™ SYNC ROUTES =====

  // Manual sync account
  app.post("/api/accounts/:id/sync", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const account = await storage.getAccount(id);
      if (!account || account.userId !== userId) {
        return res.status(404).json({ error: "Account not found" });
      }
      
      // Update to syncing status
      await storage.updateAccountSyncStatus(id, "syncing");
      
      // Simulate sync
      const syncResult = await simulateAccountSync(account);
      
      if (syncResult.success) {
        const updated = await storage.updateAccountSyncStatus(
          id,
          "synced",
          syncResult.latencyMs
        );
        res.json({ success: true, account: updated, latency: syncResult.latencyMs });
      } else {
        const updated = await storage.updateAccountSyncStatus(
          id,
          "error",
          syncResult.latencyMs,
          syncResult.errorReason
        );
        res.json({ success: false, account: updated, error: syncResult.errorReason });
      }
    } catch (error) {
      console.error(`Sync account error: ${error}`);
      res.status(500).json({ error: "Failed to sync account" });
    }
  });

  // Get sync health status
  app.get("/api/accounts/:id/sync-health", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const account = await storage.getAccount(id);
      if (!account || account.userId !== userId) {
        return res.status(404).json({ error: "Account not found" });
      }
      
      const health = getSyncHealthStatus(account);
      res.json(health);
    } catch (error) {
      console.error(`Get sync health error: ${error}`);
      res.status(500).json({ error: "Failed to get sync health" });
    }
  });

  // ===== MICROGOAL™ AUTOMATION ROUTES =====

  // Get user micro goals
  app.get("/api/micro-goals", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const microGoals = await storage.getMicroGoalsByUserId(userId);
      res.json(microGoals);
    } catch (error) {
      console.error(`Get micro goals error: ${error}`);
      res.status(500).json({ error: "Failed to fetch micro goals" });
    }
  });

  // Get auto-generated recommendations
  app.get("/api/micro-goals/recommendations", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const transactions = await storage.getTransactionsByUserId(userId);
      const recommendations = analyzeSavingsOpportunities(transactions);
      res.json(recommendations);
    } catch (error) {
      console.error(`Get recommendations error: ${error}`);
      res.status(500).json({ error: "Failed to generate recommendations" });
    }
  });

  // Create micro goal
  app.post("/api/micro-goals", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const validatedData = insertMicroGoalSchema.parse({ ...req.body, userId });
      const { name, triggerType, triggerCondition, saveAmount } = validatedData;
      
      const microGoal = await storage.createMicroGoal({
        userId,
        name,
        triggerType,
        triggerCondition,
        saveAmount,
      });
      
      res.json(microGoal);
    } catch (error) {
      console.error(`Create micro goal error: ${error}`);
      res.status(500).json({ error: "Failed to create micro goal" });
    }
  });

  // Toggle micro goal active status
  app.patch("/api/micro-goals/:id/toggle", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const microGoal = await storage.getMicroGoal(id);
      if (!microGoal || microGoal.userId !== userId) {
        return res.status(404).json({ error: "Micro goal not found" });
      }
      
      const updated = await storage.updateMicroGoal(id, {
        isActive: !microGoal.isActive
      });
      
      res.json(updated);
    } catch (error) {
      console.error(`Toggle micro goal error: ${error}`);
      res.status(500).json({ error: "Failed to toggle micro goal" });
    }
  });

  // Delete micro goal
  app.delete("/api/micro-goals/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const microGoal = await storage.getMicroGoal(id);
      if (!microGoal || microGoal.userId !== userId) {
        return res.status(404).json({ error: "Micro goal not found" });
      }
      
      await storage.deleteMicroGoal(id);
      res.json({ success: true });
    } catch (error) {
      console.error(`Delete micro goal error: ${error}`);
      res.status(500).json({ error: "Failed to delete micro goal" });
    }
  });

  // ===== AI NUDGES SYSTEM™ ROUTES =====

  // Get user nudges
  app.get("/api/nudges", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const nudges = await storage.getNudgesByUserId(userId);
      res.json(nudges);
    } catch (error) {
      console.error(`Get nudges error: ${error}`);
      res.status(500).json({ error: "Failed to fetch nudges" });
    }
  });

  // Get pending nudges
  app.get("/api/nudges/pending", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const pendingNudges = await storage.getPendingNudges(userId);
      res.json(pendingNudges);
    } catch (error) {
      console.error(`Get pending nudges error: ${error}`);
      res.status(500).json({ error: "Failed to fetch pending nudges" });
    }
  });

  // Generate smart nudges for user
  app.post("/api/nudges/generate", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      
      const user = await storage.getUser(userId);
      const userStats = await storage.getUserStats(userId);
      const transactions = await storage.getTransactionsByUserId(userId);
      const goals = await storage.getGoalsByUserId(userId);
      const accounts = await storage.getAccountsByUserId(userId);
      
      const currentBalance = accounts.reduce((sum, acc) => sum + parseFloat(acc.balance), 0);
      
      // Check if we should send nudges based on preferences
      if (user && !shouldSendNudge(user.lastNudgeSent, "daily")) {
        return res.json({ generated: 0, message: "Too soon to send new nudges" });
      }
      
      const nudgeTemplates = generateSmartNudges({
        userId,
        userStats,
        recentTransactions: transactions.slice(0, 30),
        goals,
        currentBalance,
      });
      
      const createdNudges = [];
      for (const template of nudgeTemplates) {
        const nudge = await storage.createNudge({
          userId,
          ...template,
        });
        createdNudges.push(nudge);
      }
      
      // Update last nudge sent timestamp
      await storage.updateUser(userId, {
        lastNudgeSent: new Date(),
      });
      
      res.json({ generated: createdNudges.length, nudges: createdNudges });
    } catch (error) {
      console.error(`Generate nudges error: ${error}`);
      res.status(500).json({ error: "Failed to generate nudges" });
    }
  });

  // Mark nudge as acted upon
  app.patch("/api/nudges/:id/act", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      const nudges = await storage.getNudgesByUserId(userId);
      const nudge = nudges.find(n => n.id === id);
      
      if (!nudge || nudge.userId !== userId) {
        return res.status(404).json({ error: "Nudge not found" });
      }
      
      const updated = await storage.markNudgeActed(id);
      res.json(updated);
    } catch (error) {
      console.error(`Mark nudge acted error: ${error}`);
      res.status(500).json({ error: "Failed to mark nudge as acted" });
    }
  });

  // Update nudge status
  app.patch("/api/nudges/:id/status", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      const { status } = nudgeStatusUpdateSchema.parse(req.body);
      
      const nudges = await storage.getNudgesByUserId(userId);
      const nudge = nudges.find(n => n.id === id);
      
      if (!nudge || nudge.userId !== userId) {
        return res.status(404).json({ error: "Nudge not found" });
      }
      
      const updated = await storage.updateNudgeStatus(id, status);
      res.json(updated);
    } catch (error) {
      console.error("Update nudge status error:", error);
      res.status(500).json({ error: "Failed to update nudge status" });
    }
  });

  // ===== PREDICTIVE ANALYTICS ROUTES =====

  // Get payday prediction
  app.get("/api/analytics/payday", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const prediction = await storage.getPaydayPrediction(userId);
      res.json(prediction || null);
    } catch (error) {
      console.error("Get payday prediction error:", error);
      res.status(500).json({ error: "Failed to get payday prediction" });
    }
  });

  // Analyze and update payday prediction
  app.post("/api/analytics/payday", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { detectPaydayPattern } = await import("./ai-analytics");
      
      const transactions = await storage.getTransactionsByUserId(userId);
      const incomeTransactions = transactions.filter(t => t.type === "income");
      
      const analysis = await detectPaydayPattern(incomeTransactions);
      
      if (!analysis) {
        return res.json({ message: "Not enough data to detect payday pattern" });
      }
      
      const prediction = await storage.upsertPaydayPrediction({
        userId,
        paydayType: analysis.paydayType,
        nextPaydayDate: analysis.nextPaydayDate,
        confidence: analysis.confidence,
        averageAmount: analysis.averageAmount.toString(),
        paymentHistory: analysis.paymentHistory,
      });
      
      res.json(prediction);
    } catch (error) {
      console.error("Analyze payday error:", error);
      res.status(500).json({ error: "Failed to analyze payday pattern" });
    }
  });

  // Get shortage alerts
  app.get("/api/analytics/shortages", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const alerts = await storage.getShortageAlerts(userId);
      res.json(alerts);
    } catch (error) {
      console.error("Get shortage alerts error:", error);
      res.status(500).json({ error: "Failed to get shortage alerts" });
    }
  });

  // Analyze and create shortage alerts
  app.post("/api/analytics/shortages", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { predictShortages } = await import("./ai-analytics");
      
      const accounts = await storage.getAccountsByUserId(userId);
      const transactions = await storage.getTransactionsByUserId(userId);
      
      const currentBalance = accounts.reduce(
        (sum, acc) => sum + parseFloat(acc.balance.toString()),
        0
      );
      
      // Find recurring expenses (simplified - looks for similar amounts/descriptions)
      const recurringExpenses: Array<{ amount: number; dueDate: Date; description: string }> = [];
      const expenseGroups = new Map<string, { amounts: number[]; dates: Date[] }>();
      
      transactions
        .filter(t => t.type === "expense")
        .forEach(t => {
          const key = t.description.substring(0, 20);
          if (!expenseGroups.has(key)) {
            expenseGroups.set(key, { amounts: [], dates: [] });
          }
          expenseGroups.get(key)!.amounts.push(Math.abs(parseFloat(t.amount.toString())));
          expenseGroups.get(key)!.dates.push(new Date(t.date));
        });
      
      // Identify recurring (appears multiple times)
      expenseGroups.forEach((data, key) => {
        if (data.amounts.length >= 2) {
          const avgAmount = data.amounts.reduce((a, b) => a + b, 0) / data.amounts.length;
          const nextDate = new Date();
          nextDate.setDate(nextDate.getDate() + 30);
          recurringExpenses.push({
            amount: avgAmount,
            dueDate: nextDate,
            description: key,
          });
        }
      });
      
      const shortages = await predictShortages(currentBalance, transactions, recurringExpenses);
      
      // Clear old alerts and create new ones
      const oldAlerts = await storage.getShortageAlerts(userId);
      for (const alert of oldAlerts) {
        await storage.updateShortageAlertStatus(alert.id, "dismissed");
      }
      
      const created = [];
      for (const shortage of shortages) {
        const alert = await storage.createShortageAlert({
          userId,
          alertDate: shortage.alertDate,
          projectedShortfall: shortage.projectedShortfall.toString(),
          confidence: shortage.confidence,
          reason: shortage.reason,
        });
        created.push(alert);
      }
      
      res.json({ created: created.length, alerts: created });
    } catch (error) {
      console.error("Analyze shortages error:", error);
      res.status(500).json({ error: "Failed to analyze shortages" });
    }
  });

  // Get spending patterns
  app.get("/api/analytics/spending-patterns", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const patterns = await storage.getSpendingPatterns(userId);
      res.json(patterns);
    } catch (error) {
      console.error("Get spending patterns error:", error);
      res.status(500).json({ error: "Failed to get spending patterns" });
    }
  });

  // Analyze and update spending patterns
  app.post("/api/analytics/spending-patterns", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { analyzeSpendingPatterns } = await import("./ai-analytics");
      
      const transactions = await storage.getTransactionsByUserId(userId);
      const patterns = await analyzeSpendingPatterns(transactions);
      
      const created = [];
      for (const pattern of patterns) {
        const result = await storage.upsertSpendingPattern({
          userId,
          category: pattern.category,
          averageMonthly: pattern.averageMonthly.toString(),
          trend: pattern.trend,
          trendPercentage: pattern.trendPercentage.toString(),
          peakDay: pattern.peakDay,
          topMerchant: pattern.topMerchant,
          topMerchantAmount: pattern.topMerchantAmount.toString(),
        });
        created.push(result);
      }
      
      res.json({ created: created.length, patterns: created });
    } catch (error) {
      console.error("Analyze spending patterns error:", error);
      res.status(500).json({ error: "Failed to analyze spending patterns" });
    }
  });

  // Get category forecasts
  app.get("/api/analytics/category-forecasts", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const month = req.query.month as string | undefined;
      const forecasts = await storage.getCategoryForecasts(userId, month);
      res.json(forecasts);
    } catch (error) {
      console.error("Get category forecasts error:", error);
      res.status(500).json({ error: "Failed to get category forecasts" });
    }
  });

  // Analyze and update category forecasts
  app.post("/api/analytics/category-forecasts", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { forecastCategorySpending } = await import("./ai-analytics");
      
      const transactions = await storage.getTransactionsByUserId(userId);
      const forecasts = await forecastCategorySpending(transactions);
      
      const created = [];
      for (const forecast of forecasts) {
        const result = await storage.upsertCategoryForecast({
          userId,
          category: forecast.category,
          forecastMonth: forecast.forecastMonth,
          predictedAmount: forecast.predictedAmount.toString(),
          confidence: forecast.confidence,
          comparisonToAverage: forecast.comparisonToAverage.toString(),
        });
        created.push(result);
      }
      
      res.json({ created: created.length, forecasts: created });
    } catch (error) {
      console.error("Analyze category forecasts error:", error);
      res.status(500).json({ error: "Failed to analyze category forecasts" });
    }
  });

  // Get AI-powered spending insights
  app.get("/api/analytics/insights", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { generateSpendingInsights, analyzeSpendingPatterns } = await import("./ai-analytics");
      
      const transactions = await storage.getTransactionsByUserId(userId);
      const patterns = await analyzeSpendingPatterns(transactions);
      const paydayPrediction = await storage.getPaydayPrediction(userId);
      
      const payday = paydayPrediction ? {
        paydayType: paydayPrediction.paydayType as any,
        nextPaydayDate: new Date(paydayPrediction.nextPaydayDate),
        confidence: paydayPrediction.confidence,
        averageAmount: parseFloat(paydayPrediction.averageAmount.toString()),
        paymentHistory: paydayPrediction.paymentHistory as any,
      } : null;
      
      const insights = await generateSpendingInsights(patterns, payday);
      res.json({ insights });
    } catch (error) {
      console.error("Get insights error:", error);
      res.status(500).json({ error: "Failed to generate insights" });
    }
  });

  // Spending Habits™ routes
  app.get("/api/habits/challenges", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const challenges = await storage.getSpendingHabitChallenges(userId);
      res.json(challenges);
    } catch (error) {
      console.error(`Get challenges error: ${error}`);
      res.status(500).json({ error: "Failed to get challenges" });
    }
  });

  app.get("/api/habits/challenges/active", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const challenges = await storage.getActiveSpendingHabitChallenges(userId);
      res.json(challenges);
    } catch (error) {
      console.error("Get active challenges error:", error);
      res.status(500).json({ error: "Failed to get active challenges" });
    }
  });

  app.post("/api/habits/recommendations", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { generateHabitChallenges } = await import("./ai-habits");
      
      const transactions = await storage.getTransactionsByUserId(userId);
      const patterns = await storage.getSpendingPatterns(userId);
      
      const recommendations = await generateHabitChallenges(transactions, patterns);
      res.json(recommendations);
    } catch (error) {
      console.error("Generate recommendations error:", error);
      res.status(500).json({ error: "Failed to generate recommendations" });
    }
  });

  app.post("/api/habits/challenges", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const challengeData = req.body;
      
      const challenge = await storage.createSpendingHabitChallenge({
        userId,
        ...challengeData,
      });
      
      res.json(challenge);
    } catch (error) {
      console.error("Create challenge error:", error);
      res.status(500).json({ error: "Failed to create challenge" });
    }
  });

  app.get("/api/habits/challenges/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const { id } = req.params;
      const challenge = await storage.getSpendingHabitChallenge(id);
      
      if (!challenge) {
        return res.status(404).json({ error: "Challenge not found" });
      }
      
      res.json(challenge);
    } catch (error) {
      console.error("Get challenge error:", error);
      res.status(500).json({ error: "Failed to get challenge" });
    }
  });

  app.patch("/api/habits/challenges/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const { id } = req.params;
      const userId = req.user.claims.sub;
      const updates = req.body;
      
      // If completing a challenge, calculate rewards
      if (updates.status === "completed") {
        const challenge = await storage.getSpendingHabitChallenge(id);
        if (!challenge) {
          return res.status(404).json({ error: "Challenge not found" });
        }
        
        const { calculateChallengeReward } = await import("./ai-habits");
        const reward = calculateChallengeReward(
          challenge.challengeType as any,
          parseFloat(challenge.targetAmount?.toString() || "0"),
          parseFloat(challenge.currentAmount.toString()),
          challenge.durationDays
        );
        
        updates.pointsAwarded = reward.pointsEarned;
        updates.savingsAchieved = reward.savingsAchieved.toString();
        updates.completedAt = new Date();
        
        // Award points to user
        await awardPoints(userId, reward.pointsEarned, 'habit_challenge_progress');
        
        // Check for habit achievements
        const userChallenges = await storage.getSpendingHabitChallenges(userId);
        const completedCount = userChallenges.filter(c => c.status === "completed").length + 1;
        
        if (completedCount === 1) {
          await storage.createAchievement({
            userId,
            achievementType: "first_habit_challenge",
            title: "Habit Hero",
            description: "Completed your first spending habit challenge",
            icon: "target",
            pointsAwarded: 150,
          });
          // Award achievement bonus points
          await awardPoints(userId, 150, 'first_habit_achievement');
        } else if (completedCount === 5) {
          await storage.createAchievement({
            userId,
            achievementType: "habit_master",
            title: "Habit Master",
            description: "Completed 5 spending habit challenges",
            icon: "award",
            pointsAwarded: 500,
          });
          // Award achievement bonus points
          await awardPoints(userId, 500, 'habit_master_achievement');
        }
      }
      
      const updated = await storage.updateSpendingHabitChallenge(id, updates);
      res.json(updated);
    } catch (error) {
      console.error("Update challenge error:", error);
      res.status(500).json({ error: "Failed to update challenge" });
    }
  });

  app.get("/api/habits/challenges/:id/progress", isAuthenticated, async (req: any, res: Response) => {
    try {
      const { id } = req.params;
      const progress = await storage.getSpendingHabitProgress(id);
      res.json(progress);
    } catch (error) {
      console.error("Get progress error:", error);
      res.status(500).json({ error: "Failed to get progress" });
    }
  });

  // Savings Challenges™ routes
  
  // Helper function to check and expire old challenges
  async function checkExpiredChallenges(userId: string) {
    try {
      const userChallenges = await storage.getUserSavingsChallenges(userId);
      const now = new Date();
      
      for (const challenge of userChallenges) {
        if (challenge.status === "active" && challenge.endDate && new Date(challenge.endDate) < now) {
          await storage.updateUserSavingsChallenge(challenge.id, {
            status: "failed",
          });
        }
      }
    } catch (error) {
      console.error("Check expired challenges error:", error);
    }
  }

  // Get all available challenges
  app.get("/api/savings-challenges", isAuthenticated, async (req: any, res: Response) => {
    try {
      const challenges = await storage.getActiveSavingsChallenges();
      res.json(challenges);
    } catch (error) {
      console.error(`Get challenges error: ${error}`);
      res.status(500).json({ error: "Failed to get challenges" });
    }
  });

  // Get user's enrolled challenges
  app.get("/api/savings-challenges/mine", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      await checkExpiredChallenges(userId);
      const challenges = await storage.getUserSavingsChallenges(userId);
      res.json(challenges);
    } catch (error) {
      console.error("Get user challenges error:", error);
      res.status(500).json({ error: "Failed to get user challenges" });
    }
  });

  // Get user's active challenges
  app.get("/api/savings-challenges/active", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      await checkExpiredChallenges(userId);
      const challenges = await storage.getActiveUserSavingsChallenges(userId);
      res.json(challenges);
    } catch (error) {
      console.error("Get active challenges error:", error);
      res.status(500).json({ error: "Failed to get active challenges" });
    }
  });

  // Enroll in a challenge
  app.post("/api/savings-challenges/:challengeId/enroll", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { challengeId } = req.params;
      
      // Validate request body with Zod schema
      const validatedData = challengeEnrollSchema.parse(req.body);
      const targetAmount = validatedData.targetAmount;

      const challenge = await storage.getSavingsChallenge(challengeId);
      if (!challenge) {
        return res.status(404).json({ error: "Challenge not found" });
      }

      const userChallenge = await storage.createUserSavingsChallenge({
        userId,
        challengeId,
        status: "active",
        currentAmount: "0",
        targetAmount: targetAmount?.toString() || challenge.targetAmount || "0",
        endDate: new Date(Date.now() + (challenge.durationDays || 30) * 24 * 60 * 60 * 1000),
      });

      res.json(userChallenge);
    } catch (error) {
      console.error(`Enroll challenge error: ${error}`);
      res.status(500).json({ error: "Failed to enroll in challenge" });
    }
  });

  // Update challenge progress (daily save)
  app.post("/api/savings-challenges/:id/save", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { id } = req.params;
      
      // Validate request body with Zod schema
      const validatedData = challengeSaveSchema.parse(req.body);
      const amount = validatedData.amount;

      const userChallenge = await storage.getUserSavingsChallenge(id);
      if (!userChallenge || userChallenge.userId !== userId) {
        return res.status(404).json({ error: "Challenge not found" });
      }

      const currentAmount = parseFloat(userChallenge.currentAmount.toString());
      const newAmount = currentAmount + amount;

      const stats = await storage.getUserStats(userId);
      const today = new Date().toISOString().split("T")[0];
      const lastSave = userChallenge.lastActivityDate ? new Date(userChallenge.lastActivityDate).toISOString().split("T")[0] : null;
      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split("T")[0];

      // Hot streak logic
      let hotStreakActive = stats?.hotStreakActive || false;
      let hotStreakDays = stats?.hotStreakDays || 0;
      let hotStreakMultiplier = 1;

      if (lastSave === yesterday) {
        // Continuing streak
        hotStreakDays += 1;
        if (hotStreakDays >= 3) {
          hotStreakActive = true;
          hotStreakMultiplier = 2;
        }
      } else if (lastSave === today) {
        // Already saved today
        hotStreakMultiplier = hotStreakActive ? 2 : 1;
      } else {
        // Streak broken
        hotStreakDays = 1;
        hotStreakActive = false;
        hotStreakMultiplier = 1;
      }

      const challenge = await storage.getSavingsChallenge(userChallenge.challengeId);
      const basePoints = challenge?.basePoints || 10;
      const pointsEarned = Math.round(basePoints * hotStreakMultiplier);

      // Calculate progress percentage based on challenge type
      let progressPercentage = 0;
      const targetAmount = parseFloat(userChallenge.targetAmount?.toString() || "0");
      
      if (challenge?.challengeType === "streak_bonus" || challenge?.challengeType === "consistency") {
        // Streak-based: progress is streakDays / durationDays
        if (challenge.durationDays && challenge.durationDays > 0) {
          progressPercentage = Math.min(Math.round((hotStreakDays / challenge.durationDays) * 100), 100);
        }
      } else {
        // Amount-based: progress is currentAmount / targetAmount
        if (targetAmount > 0) {
          progressPercentage = Math.min(Math.round((newAmount / targetAmount) * 100), 100);
        }
      }

      // Update progress history
      const currentHistory = (userChallenge.progressHistory as any[]) || [];
      const newHistoryEntry = {
        date: new Date().toISOString(),
        amount: amount,
        totalAmount: newAmount,
        pointsEarned,
        streakDay: hotStreakDays,
        hotStreak: hotStreakActive,
      };
      const updatedHistory = [...currentHistory, newHistoryEntry];

      // Update user challenge
      await storage.updateUserSavingsChallenge(id, {
        currentAmount: newAmount.toString(),
        lastActivityDate: new Date(),
        streakDays: hotStreakDays,
        hotStreakActive,
        pointsEarned: userChallenge.pointsEarned + pointsEarned,
        progress: progressPercentage,
        progressHistory: updatedHistory as any,
      });

      // Update user stats
      if (stats) {
        const updates: any = {
          hotStreakActive,
          hotStreakDays,
        };

        if (hotStreakDays > (stats.longestHotStreak || 0)) {
          updates.longestHotStreak = hotStreakDays;
        }

        await storage.updateUserStats(userId, updates);
        await awardPoints(userId, pointsEarned, 'savings_challenge_save');
      }

      // Check for challenge completion based on challenge type
      let isCompleted = false;
      
      if (userChallenge.status === "active") {
        // First check if challenge has expired
        if (userChallenge.endDate && new Date(userChallenge.endDate) < new Date()) {
          await storage.updateUserSavingsChallenge(id, {
            status: "failed",
          });
          return res.status(400).json({ error: "Challenge has expired" });
        }

        // Different completion logic based on challenge type
        if (challenge?.challengeType === "streak_bonus" || challenge?.challengeType === "consistency") {
          // Streak-based challenges: complete when streak days reaches duration
          if (!challenge.durationDays || challenge.durationDays <= 0) {
            console.error(`Streak challenge ${challenge.id} has invalid durationDays, cannot complete`);
            // Don't mark as completed if misconfigured
          } else if (hotStreakDays >= challenge.durationDays) {
            isCompleted = true;
          }
        } else {
          // Amount-based challenges: complete when target amount is reached
          if (targetAmount > 0 && newAmount >= targetAmount) {
            isCompleted = true;
          }
        }

        if (isCompleted) {
          await storage.updateUserSavingsChallenge(id, {
            status: "completed",
            completedAt: new Date(),
            progress: 100,
          });

          const completionBonus = challenge?.basePoints || 50;

          await storage.createMilestone({
            userId,
            milestoneType: "challenges_completed",
            title: "Challenge Complete",
            description: `Completed ${challenge?.title || "challenge"}${targetAmount > 0 ? ` - saved $${targetAmount.toFixed(2)}` : ""}`,
            targetValue: 1,
            currentValue: 1,
            isCompleted: true,
            pointsAwarded: completionBonus,
          });

          // Award bonus points and increment goals completed
          if (stats) {
            await storage.updateUserStats(userId, {
              totalGoalsCompleted: (stats.totalGoalsCompleted || 0) + 1,
            });
            await awardPoints(userId, completionBonus, 'savings_challenge_complete');
          }

          // Check for milestone achievements
          const userChallenges = await storage.getUserSavingsChallenges(userId);
          const completedCount = userChallenges.filter(c => c.status === "completed").length;

          let achievementPoints = 0;

          if (completedCount === 1) {
            await storage.createAchievement({
              userId,
              achievementType: "first_savings_challenge",
              title: "Savings Champion",
              description: "Completed your first savings challenge",
              icon: "trophy",
              pointsAwarded: 200,
            });
            achievementPoints = 200;
          } else if (completedCount === 3) {
            await storage.createAchievement({
              userId,
              achievementType: "savings_novice",
              title: "Savings Novice",
              description: "Completed 3 savings challenges",
              icon: "target",
              pointsAwarded: 300,
            });
            achievementPoints = 300;
          } else if (completedCount === 5) {
            await storage.createAchievement({
              userId,
              achievementType: "savings_expert",
              title: "Savings Expert",
              description: "Completed 5 savings challenges",
              icon: "zap",
              pointsAwarded: 500,
            });
            achievementPoints = 500;
          } else if (completedCount === 10) {
            await storage.createAchievement({
              userId,
              achievementType: "savings_master",
              title: "Savings Master",
              description: "Completed 10 savings challenges",
              icon: "award",
              pointsAwarded: 1000,
            });
            achievementPoints = 1000;
          }

          if (achievementPoints > 0) {
            await awardPoints(userId, achievementPoints, 'savings_challenge_achievement');
          }
        }
      }

      const updated = await storage.getUserSavingsChallenge(id);
      res.json({
        challenge: updated,
        pointsEarned,
        hotStreakActive,
        hotStreakDays,
        hotStreakMultiplier,
      });
    } catch (error) {
      console.error("Save progress error:", error);
      res.status(500).json({ error: "Failed to update progress" });
    }
  });

  // Get user's milestones
  app.get("/api/savings-challenges/milestones", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const milestones = await storage.getUserMilestones(userId);
      res.json(milestones);
    } catch (error) {
      console.error("Get milestones error:", error);
      res.status(500).json({ error: "Failed to get milestones" });
    }
  });

  // Enable/disable challenges for user
  app.patch("/api/user/challenge-preferences", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const { challengesEnabled } = req.body;

      const updated = await storage.updateUserStats(userId, {
        challengesEnabled,
      });

      res.json(updated);
    } catch (error) {
      console.error("Update preferences error:", error);
      res.status(500).json({ error: "Failed to update preferences" });
    }
  });

  // Seed initial challenges (admin/setup route)
  app.post("/api/savings-challenges/seed", async (req: any, res: Response) => {
    try {
      const initialChallenges = [
        {
          title: "Daily Saver",
          description: "Save a little every day to build a consistent habit",
          challengeType: "daily_saver",
          difficulty: "easy",
          durationDays: 7,
          targetAmount: "35",
          basePoints: 10,
          requirements: {
            description: "Save $5 every day for 7 days",
            icon: "calendar",
          },
          isActive: true,
        },
        {
          title: "Weekly Goal",
          description: "Reach your weekly savings target",
          challengeType: "weekly_goal",
          difficulty: "medium",
          durationDays: 7,
          targetAmount: "50",
          basePoints: 25,
          requirements: {
            description: "Save $50 by the end of the week",
            icon: "target",
          },
          isActive: true,
        },
        {
          title: "Monthly Milestone",
          description: "Complete a month of consistent saving",
          challengeType: "monthly_milestone",
          difficulty: "hard",
          durationDays: 30,
          targetAmount: "200",
          basePoints: 100,
          requirements: {
            description: "Save $200 over 30 days",
            icon: "trophy",
          },
          isActive: true,
        },
        {
          title: "Hot Streak Starter",
          description: "Build a 3-day saving streak",
          challengeType: "streak_bonus",
          difficulty: "easy",
          durationDays: 3,
          targetAmount: null,
          basePoints: 15,
          requirements: {
            description: "Save any amount for 3 consecutive days",
            icon: "flame",
          },
          isActive: true,
        },
        {
          title: "Hundred Club",
          description: "Save your first $100",
          challengeType: "amount_milestone",
          difficulty: "medium",
          durationDays: 14,
          targetAmount: "100",
          basePoints: 50,
          requirements: {
            description: "Reach $100 in savings",
            icon: "coins",
          },
          isActive: true,
        },
        {
          title: "Consistency Master",
          description: "Save at least once every day for 14 days",
          challengeType: "consistency",
          difficulty: "hard",
          durationDays: 14,
          targetAmount: null,
          basePoints: 75,
          requirements: {
            description: "Make at least one save every day for 14 days",
            icon: "check-circle",
          },
          isActive: true,
        },
      ];

      const created = [];
      for (const challenge of initialChallenges) {
        try {
          const existing = await storage.getAllSavingsChallenges();
          const alreadyExists = existing.some(c => c.title === challenge.title);
          if (!alreadyExists) {
            const newChallenge = await storage.createSavingsChallenge(challenge);
            created.push(newChallenge);
          }
        } catch (err) {
          console.error(`Error creating challenge ${challenge.title}:`, err);
        }
      }

      res.json({ message: `Seeded ${created.length} challenges`, challenges: created });
    } catch (error) {
      console.error("Seed challenges error:", error);
      res.status(500).json({ error: "Failed to seed challenges" });
    }
  });

  // ===== BANKING INTEGRATION ROUTES =====
  // Agnostic open banking system supporting multiple providers
  
  const { bankingService } = await import('./banking/index');
  
  // Get available providers
  app.get("/api/banking/providers", async (req: Request, res: Response) => {
    try {
      const providers = bankingService.getAvailableProviders();
      res.json({ providers });
    } catch (error) {
      console.error("Get providers error:", error);
      res.status(500).json({ error: "Failed to fetch providers" });
    }
  });
  
  // Get institutions from a provider
  app.get("/api/banking/institutions", async (req: Request, res: Response) => {
    try {
      const provider = (req.query.provider as string) || 'mock';
      const search = req.query.search as string;
      
      const institutions = search
        ? await bankingService.searchInstitutions(provider, search)
        : await bankingService.getInstitutions(provider);
      
      res.json({ institutions });
    } catch (error) {
      console.error("Get institutions error:", error);
      res.status(500).json({ error: "Failed to fetch institutions" });
    }
  });
  
  // Get OAuth URL for linking a bank (mock auth flow)
  app.get("/api/banking/mock/auth", async (req: Request, res: Response) => {
    try {
      const redirectUri = req.query.redirect_uri as string;
      const state = req.query.state as string;
      
      // In mock, we'll simulate user selecting an institution
      const institutionId = req.query.institution_id as string || 'chase';
      const userId = req.query.user_id as string || 'demo_user';
      
      // Simulate OAuth code
      const code = `${userId}:${institutionId}`;
      
      // Redirect back with code
      const redirectUrl = new URL(redirectUri);
      redirectUrl.searchParams.set('code', code);
      if (state) redirectUrl.searchParams.set('state', state);
      
      res.redirect(redirectUrl.toString());
    } catch (error) {
      console.error("Mock auth error:", error);
      res.status(500).json({ error: "Mock auth failed" });
    }
  });
  
  // Exchange auth code for access token
  app.post("/api/banking/link", isAuthenticated, async (req: any, res: Response) => {
    try {
      // Validate request body with Zod schema
      const validatedData = bankLinkSchema.parse(req.body);
      const { provider, code, institutionId } = validatedData;
      
      const userId = req.user.claims.sub;
      
      // Exchange code for token
      const tokenResponse = await bankingService.exchangeToken(provider, code);
      
      // Fetch accounts from provider
      const accounts = await bankingService.getAccounts(provider, tokenResponse.accessToken);
      
      // Store accounts in database with provider credentials
      const createdAccounts = [];
      for (const account of accounts) {
        const created = await storage.createAccount({
          userId,
          accountName: account.name,
          accountType: account.type,
          balance: account.balance,
          institution: account.institution,
          lastFour: account.lastFour,
          isConnected: true,
          // Store provider credentials for future syncing
          providerName: provider,
          providerAccountId: account.id,
          providerAccessToken: tokenResponse.accessToken,
        });
        createdAccounts.push(created);
      }
      
      // Award points for linking account
      const stats = await storage.getUserStats(userId);
      if (stats) {
        await storage.updateUserStats(userId, {
          totalPointsEarned: stats.totalPointsEarned + 50,
        });
      }
      
      // Return simplified response without exposing access token to client
      res.json({ 
        success: true,
        accounts: createdAccounts.map(acc => ({
          id: acc.id,
          accountName: acc.accountName,
          accountType: acc.accountType,
          balance: acc.balance,
          institution: acc.institution,
        })),
        message: `Successfully linked ${accounts.length} accounts`,
      });
    } catch (error) {
      console.error(`Link account error: ${error}`);
      res.status(500).json({ error: "Failed to link bank account" });
    }
  });
  
  // Sync transactions from provider
  app.post("/api/banking/sync", isAuthenticated, requirePremiumAccess, async (req: any, res: Response) => {
    try {
      // Validate request body with Zod schema
      const validatedData = accountSyncSchema.parse(req.body);
      const { accountId } = validatedData;
      
      const userId = req.user.claims.sub;
      
      // Get account with provider credentials
      const account = await storage.getAccount(accountId);
      if (!account || account.userId !== userId) {
        return res.status(404).json({ error: "Account not found" });
      }
      
      // Verify account has provider credentials
      if (!account.providerName || !account.providerAccessToken || !account.providerAccountId) {
        return res.status(400).json({ 
          error: "Account not linked to provider. Please reconnect your account." 
        });
      }
      
      // Debug logging to verify stored credentials are being used
      console.log(`[Sync] Account: ${account.id}, Provider: ${account.providerName}, ProviderAccountId: ${account.providerAccountId}`);
      
      // Fetch transactions from provider using stored credentials
      const transactions = await bankingService.getTransactions(
        account.providerName,
        account.providerAccessToken,
        account.providerAccountId,
        { count: 30 }
      );
      
      // Store transactions in database
      let newCount = 0;
      for (const tx of transactions) {
        try {
          await storage.createTransaction({
            userId,
            accountId,
            date: tx.date,
            description: tx.description,
            amount: tx.amount,
            type: tx.type,
            category: tx.category || 'uncategorized',
          });
          newCount++;
        } catch (err) {
          // Transaction might already exist, skip
          console.log(`Skipping duplicate transaction: ${tx.id}`);
        }
      }
      
      // Update sync status
      await storage.updateAccountSyncStatus(accountId, 'synced');
      
      // Trigger background analytics if new transactions were imported
      if (newCount > 0) {
        console.log(`[Sync] Triggering background analytics for user ${userId} (${newCount} new transactions)`);
        const { triggerBackgroundAnalytics } = await import('./background-analytics');
        triggerBackgroundAnalytics(userId, storage);
      }
      
      res.json({
        success: true,
        synced: newCount,
        total: transactions.length,
        message: `Synced ${newCount} new transactions`,
      });
    } catch (error) {
      console.error("Sync transactions error:", error);
      res.status(500).json({ error: "Failed to sync transactions" });
    }
  });
  
  // Create Plaid Link token (Plaid-specific endpoint)
  app.post("/api/banking/plaid/link-token", isAuthenticated, async (req: any, res: Response) => {
    try {
      // Enhanced session validation
      if (!req.user || !req.user.claims || !req.user.claims.sub) {
        console.error("[Plaid] Session validation failed - invalid user session");
        return res.status(401).json({ 
          error: "Session invalid or expired",
          message: "Your session has expired. Please sign in again to connect your bank account."
        });
      }
      
      // Validate session is still active
      if (!req.session || !req.isAuthenticated()) {
        console.error("[Plaid] Session validation failed - user not authenticated");
        return res.status(401).json({ 
          error: "Authentication required",
          message: "Please sign in again to connect your bank account."
        });
      }
      
      console.log("[Plaid] Creating link token for user:", req.user.claims.sub);
      const userId = req.user.claims.sub;
      const { redirectUri } = req.body;
      
      // Get Plaid provider
      const { providerRegistry } = await import('./banking/index');
      console.log("[Plaid] Available providers:", providerRegistry.getProviderNames());
      
      const plaidProvider = providerRegistry.getProvider('plaid') as any;
      
      if (!plaidProvider) {
        console.error("[Plaid] Plaid provider not found in registry");
        return res.status(400).json({ error: "Plaid provider not available - please check PLAID_CLIENT_ID and PLAID_SECRET environment variables" });
      }
      
      if (!plaidProvider.createLinkToken) {
        console.error("[Plaid] Plaid provider exists but createLinkToken method not found");
        return res.status(400).json({ error: "Plaid provider not properly configured" });
      }
      
      console.log("[Plaid] Calling createLinkToken...");
      const linkToken = await plaidProvider.createLinkToken(userId, redirectUri);
      console.log("[Plaid] Link token created successfully");
      
      res.json({ linkToken });
    } catch (error) {
      console.error("[Plaid] Create link token error:", error);
      console.error(`[Plaid] Error details: message=${error instanceof Error ? error.message : String(error)}, name=${error instanceof Error ? error.name : 'unknown'}`);
      res.status(500).json({ 
        error: "Failed to create link token",
        details: error instanceof Error ? error.message : String(error)
      });
    }
  });
  
  // Demo endpoint: Show how provider abstraction works
  app.get("/api/banking/demo", async (req: Request, res: Response) => {
    try {
      const provider = (req.query.provider as string) || 'mock';
      
      // This demonstrates the agnostic architecture:
      // Same code works regardless of provider (mock, plaid, tink, etc.)
      
      // Step 1: Exchange code for token (simulated)
      const mockCode = 'demo_user:chase';
      const tokenResponse = await bankingService.exchangeToken(provider, mockCode);
      
      // Step 2: Fetch accounts
      const accounts = await bankingService.getAccounts(provider, tokenResponse.accessToken);
      
      // Step 3: Fetch transactions for first account
      const transactions = accounts.length > 0
        ? await bankingService.getTransactions(
            provider,
            tokenResponse.accessToken,
            accounts[0].id,
            { count: 5 }
          )
        : [];
      
      res.json({
        demo: true,
        provider,
        message: `This data came from the '${provider}' provider through our agnostic banking system`,
        data: {
          tokenReceived: !!tokenResponse.accessToken,
          accountsFound: accounts.length,
          sampleAccount: accounts[0] || null,
          sampleTransactions: transactions,
        },
        howItWorks: {
          step1: "BankingService routes request to correct provider via ProviderRegistry",
          step2: "Provider adapter transforms provider-specific data to canonical format",
          step3: "Your app receives consistent data regardless of which provider is used",
          benefit: "Add new providers (Plaid, Tink, etc.) without changing your application code",
        },
      });
    } catch (error) {
      console.error("Demo error:", error);
      res.status(500).json({ error: "Demo failed" });
    }
  });

  // SMS Authentication Endpoints
  
  const phoneRequestSchema = z.object({
    phoneNumber: z.string().refine(validatePhoneNumber, {
      message: "Phone number must be in E.164 format (e.g., +14155552671)"
    }),
  });

  const codeVerificationSchema = z.object({
    phoneNumber: z.string(),
    code: z.string().length(6, "Code must be 6 digits"),
  });

  // Request SMS verification code
  app.post("/api/auth/request-code", async (req: Request, res: Response) => {
    try {
      const validation = phoneRequestSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ 
          error: "Invalid phone number format",
          details: validation.error.errors 
        });
      }

      const { phoneNumber } = validation.data;
      
      // SEC-2 fix: Reject request if IP cannot be determined (prevent spoofing)
      const ipAddress = req.ip || req.connection.remoteAddress;
      if (!ipAddress) {
        return res.status(400).json({ 
          error: "Unable to determine request origin. Please try again." 
        });
      }
      
      const userAgent = req.headers['user-agent'] || 'unknown';

      // Rate limiting: Enforce per-phone throttling (prevents IP rotation attacks)
      const phoneAttempts = await storage.getRecentPhoneVerificationsByPhone(phoneNumber, 10);
      if (phoneAttempts >= 3) {
        console.log(`[SMS] Rate limit exceeded for phone ${phoneNumber}`);
        return res.status(429).json({ 
          error: "Too many requests for this phone number. Please try again in 10 minutes." 
        });
      }

      // Rate limiting: Separate IP-based rate limiting (prevents single IP from spamming multiple phones)
      const ipAttempts = await storage.getRecentPhoneVerificationsByIP(ipAddress, 10);
      if (ipAttempts >= 5) {
        console.log(`[SMS] Rate limit exceeded for IP ${ipAddress}`);
        return res.status(429).json({ 
          error: "Too many requests from this IP address. Please try again in 10 minutes." 
        });
      }

      // Clean up old verifications
      await storage.cleanupExpiredPhoneVerifications();

      // Generate and send code
      const code = generateVerificationCode();
      const hashedCode = hashVerificationCode(code);
      const expiresAt = new Date(Date.now() + 5 * 60 * 1000); // 5 minutes

      // Store verification record
      await storage.createPhoneVerification({
        phoneNumber,
        verificationCode: hashedCode,
        expiresAt,
        attempts: 0,
        verified: false,
        ipAddress,
        userAgent,
      });

      // Send SMS
      const sent = await sendVerificationSMS(phoneNumber, code);
      
      if (!sent) {
        return res.status(500).json({ 
          error: "Failed to send verification code. Please try again." 
        });
      }

      console.log(`[SMS] Verification code sent to ${phoneNumber}`);
      res.json({ 
        success: true,
        message: "Verification code sent",
        expiresIn: 300 // seconds
      });

    } catch (error) {
      console.error("[SMS] Request code error:", error);
      res.status(500).json({ error: "Failed to send verification code" });
    }
  });

  // Verify SMS code and create session
  app.post("/api/auth/verify-code", async (req: Request, res: Response) => {
    try {
      const validation = codeVerificationSchema.safeParse(req.body);
      
      if (!validation.success) {
        return res.status(400).json({ 
          error: "Invalid request",
          details: validation.error.errors 
        });
      }

      const { phoneNumber, code } = validation.data;
      const hashedCode = hashVerificationCode(code);

      // Find valid, unexpired verification
      const verification = await storage.findPhoneVerification(phoneNumber, hashedCode);
      
      if (!verification) {
        console.log(`[SMS] Invalid or expired code for ${phoneNumber}`);
        return res.status(401).json({ 
          error: "Invalid or expired verification code" 
        });
      }

      // Check if already verified
      if (verification.verified) {
        return res.status(400).json({ 
          error: "This code has already been used" 
        });
      }

      // Check expiration
      if (new Date() > new Date(verification.expiresAt)) {
        return res.status(401).json({ 
          error: "Verification code has expired" 
        });
      }

      // Check attempts (max 3)
      if (verification.attempts >= 3) {
        return res.status(429).json({ 
          error: "Too many failed attempts. Request a new code." 
        });
      }

      // Mark as verified
      await storage.markPhoneVerificationAsVerified(verification.id);

      // Find or create user with this phone number
      let user = await storage.findUserByPhone(phoneNumber);
      
      if (!user) {
        // Create new user with SMS auth
        user = await storage.createUserWithPhone({
          phoneNumber,
          authMethod: "sms",
          phoneNumberVerified: true,
          phoneNumberVerifiedAt: new Date(),
        });
        console.log(`[SMS] Created new user with phone ${phoneNumber}: ${user.id}`);
      } else {
        // Update existing user
        await storage.updateUserPhoneVerification(user.id, {
          phoneNumberVerified: true,
          phoneNumberVerifiedAt: new Date(),
          authMethod: user.authMethod === 'oidc' ? 'both' : 'sms',
        });
        console.log(`[SMS] Updated user ${user.id} with verified phone`);
      }

      // Create session
      (req as any).session.passport = {
        user: {
          userId: user.id,
          claims: {
            sub: user.id,
            email: user.email,
            phone_number: phoneNumber,
            phone_verified: true,
            first_name: user.firstName,
            last_name: user.lastName,
          }
        }
      };

      await new Promise((resolve, reject) => {
        (req as any).session.save((err: any) => {
          if (err) reject(err);
          else resolve(true);
        });
      });

      console.log(`[SMS] User ${user.id} authenticated via SMS`);
      
      res.json({
        success: true,
        user: {
          id: user.id,
          phoneNumber: user.phoneNumber,
          phoneNumberVerified: user.phoneNumberVerified,
          authMethod: user.authMethod,
        }
      });

    } catch (error) {
      console.error("[SMS] Verify code error:", error);
      res.status(500).json({ error: "Verification failed" });
    }
  });

  // ===== AI INSIGHTS ROUTES =====
  
  // Conversation Insights
  app.get("/api/insights/conversation", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const messages = await storage.getConversationMessages(userId);
      res.json(messages);
    } catch (error) {
      console.error(`Get conversation error: ${error}`);
      res.status(500).json({ error: "Failed to get conversation" });
    }
  });

  app.post("/api/insights/conversation", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      
      // Validate request body with Zod schema (SEC-1 fix: max 1000 chars)
      const validatedData = conversationMessageSchema.parse(req.body);
      const { message } = validatedData;

      // Save user message
      await storage.createConversationMessage({
        userId,
        role: "user",
        content: message,
        context: null,
      });

      // Generate AI response using OpenAI
      if (!openai) {
        await storage.createConversationMessage({
          userId,
          role: "assistant",
          content: "AI insights are currently unavailable. Please configure OpenAI API key.",
          context: null,
        });
        return res.json({ success: true });
      }

      // Get user financial context
      const accounts = await storage.getAccountsByUserId(userId);
      const transactions = await storage.getTransactionsByUserId(userId);
      const goals = await storage.getGoalsByUserId(userId);
      const stats = await storage.getUserStats(userId);

      const totalBalance = accounts.reduce((sum, acc) => sum + parseFloat(acc.balance), 0);
      const recentTransactions = transactions.slice(0, 10);

      const contextMessage = `User financial context:
- Total Balance: $${totalBalance.toFixed(2)}
- Number of accounts: ${accounts.length}
- Recent transactions: ${recentTransactions.length}
- Savings goals: ${goals.length}
- FlowScore: ${stats?.flowScore || 0}/100

User question: ${message}`;

      const completion = await openai.chat.completions.create({
        model: "gpt-4o-mini",
        messages: [
          {
            role: "system",
            content: "You are a helpful financial assistant for SaverFlow. Provide clear, concise advice about personal finance, budgeting, and savings. Be encouraging and supportive. Keep responses under 150 words."
          },
          {
            role: "user",
            content: contextMessage
          }
        ],
        temperature: 0.7,
        max_tokens: 300,
      });

      const aiResponse = completion.choices[0]?.message?.content || "I'm sorry, I couldn't generate a response.";

      // Save AI response
      await storage.createConversationMessage({
        userId,
        role: "assistant",
        content: aiResponse,
        context: {
          balance: totalBalance,
          flowScore: stats?.flowScore,
        },
      });

      // Add to insights history
      await storage.createInsightHistory({
        userId,
        insightType: "conversation",
        title: "AI Conversation",
        content: `Q: ${message.substring(0, 100)}... A: ${aiResponse.substring(0, 100)}...`,
        metadata: { userMessage: message },
        referenceId: null,
      });

      res.json({ success: true });
    } catch (error) {
      console.error(`Send message error: ${error}`);
      res.status(500).json({ error: "Failed to send message" });
    }
  });

  // Predictive Alerts
  app.get("/api/insights/alerts", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const alerts = await storage.getPredictiveAlerts(userId);
      res.json(alerts);
    } catch (error) {
      console.error(`Get alerts error: ${error}`);
      res.status(500).json({ error: "Failed to get alerts" });
    }
  });

  app.post("/api/insights/alerts", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      
      // Validate request body with Zod schema
      const validatedData = alertSchema.parse(req.body);

      const alert = await storage.createPredictiveAlert({
        userId,
        ...validatedData,
      });

      // Add to insights history
      await storage.createInsightHistory({
        userId,
        insightType: "alert",
        title: alert.title,
        content: alert.message,
        metadata: { severity: alert.severity, alertType: alert.alertType },
        referenceId: alert.id,
      });

      res.json(alert);
    } catch (error) {
      console.error(`Create alert error: ${error}`);
      res.status(500).json({ error: "Failed to create alert" });
    }
  });

  app.patch("/api/insights/alerts/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      const alert = await storage.updatePredictiveAlert(id, updates);
      
      if (!alert) {
        return res.status(404).json({ error: "Alert not found" });
      }

      res.json(alert);
    } catch (error) {
      console.error(`Update alert error: ${error}`);
      res.status(500).json({ error: "Failed to update alert" });
    }
  });

  // Smart Suggestions
  app.get("/api/insights/suggestions", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const suggestions = await storage.getActiveSmartSuggestions(userId);
      res.json(suggestions);
    } catch (error) {
      console.error("Get suggestions error:", error);
      res.status(500).json({ error: "Failed to get suggestions" });
    }
  });

  app.post("/api/insights/suggestions", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      
      // Validate request body with Zod schema
      const validatedData = suggestionSchema.parse(req.body);

      const suggestion = await storage.createSmartSuggestion({
        userId,
        ...validatedData,
      });

      // Add to insights history
      await storage.createInsightHistory({
        userId,
        insightType: "suggestion",
        title: suggestion.title,
        content: suggestion.description,
        metadata: { suggestionType: suggestion.suggestionType },
        referenceId: suggestion.id,
      });

      res.json(suggestion);
    } catch (error) {
      console.error("Create suggestion error:", error);
      res.status(500).json({ error: "Failed to create suggestion" });
    }
  });

  app.patch("/api/insights/suggestions/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;

      const suggestion = await storage.updateSmartSuggestion(id, updates);
      
      if (!suggestion) {
        return res.status(404).json({ error: "Suggestion not found" });
      }

      res.json(suggestion);
    } catch (error) {
      console.error(`Update suggestion error: ${error}`);
      res.status(500).json({ error: "Failed to update suggestion" });
    }
  });

  // Insights Timeline
  app.get("/api/insights/timeline", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const history = await storage.getInsightsHistory(userId);
      res.json(history);
    } catch (error) {
      console.error("Get timeline error:", error);
      res.status(500).json({ error: "Failed to get timeline" });
    }
  });

  app.get("/api/insights/timeline/export", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const history = await storage.getInsightsHistory(userId);

      // Create CSV
      const csvRows = [
        ["Date", "Type", "Title", "Content"],
        ...history.map(insight => [
          new Date(insight.createdAt).toISOString(),
          insight.insightType,
          insight.title,
          insight.content.replace(/"/g, '""'),
        ])
      ];

      const csvContent = csvRows.map(row => 
        row.map(cell => `"${cell}"`).join(",")
      ).join("\n");

      res.setHeader("Content-Type", "text/csv");
      res.setHeader("Content-Disposition", `attachment; filename="insights-timeline-${new Date().toISOString().split('T')[0]}.csv"`);
      res.send(csvContent);
    } catch (error) {
      console.error("Export timeline error:", error);
      res.status(500).json({ error: "Failed to export timeline" });
    }
  });

  // Notification routes
  app.get("/api/notifications", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const notifications = await storage.getNotifications(userId);
      res.json(notifications);
    } catch (error) {
      console.error("Get notifications error:", error);
      res.status(500).json({ error: "Failed to get notifications" });
    }
  });

  app.patch("/api/notifications/:id/read", isAuthenticated, async (req: any, res: Response) => {
    try {
      const { id } = req.params;
      const { isRead } = req.body;
      const notification = await storage.markNotificationAsRead(id, isRead);
      
      if (!notification) {
        return res.status(404).json({ error: "Notification not found" });
      }
      
      res.json(notification);
    } catch (error) {
      console.error("Mark notification error:", error);
      res.status(500).json({ error: "Failed to update notification" });
    }
  });

  app.patch("/api/notifications/:id/snooze", isAuthenticated, async (req: any, res: Response) => {
    try {
      const { id } = req.params;
      const { snoozedUntil } = req.body;
      const notification = await storage.snoozeNotification(id, snoozedUntil);
      
      if (!notification) {
        return res.status(404).json({ error: "Notification not found" });
      }
      
      res.json(notification);
    } catch (error) {
      console.error("Snooze notification error:", error);
      res.status(500).json({ error: "Failed to snooze notification" });
    }
  });

  app.delete("/api/notifications/:id", isAuthenticated, async (req: any, res: Response) => {
    try {
      const { id } = req.params;
      await storage.dismissNotification(id);
      res.json({ success: true });
    } catch (error) {
      console.error("Dismiss notification error:", error);
      res.status(500).json({ error: "Failed to dismiss notification" });
    }
  });

  app.post("/api/notifications/mark-all-read", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      await storage.markAllNotificationsAsRead(userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Mark all read error:", error);
      res.status(500).json({ error: "Failed to mark all as read" });
    }
  });

  app.delete("/api/notifications/clear-all", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      await storage.clearAllNotifications(userId);
      res.json({ success: true });
    } catch (error) {
      console.error("Clear all notifications error:", error);
      res.status(500).json({ error: "Failed to clear notifications" });
    }
  });

  // User preferences routes
  app.get("/api/user/preferences", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const user = await storage.getUser(userId);
      
      if (!user) {
        return res.status(404).json({ error: "User not found" });
      }
      
      res.json({
        displayName: user.displayName,
        customAvatarUrl: user.customAvatarUrl,
        favoriteEmoji: user.favoriteEmoji,
        birthday: user.birthday,
        seasonalTheme: user.seasonalTheme,
        notificationPreferences: user.notificationPreferences,
        quietHoursStart: user.quietHoursStart,
        quietHoursEnd: user.quietHoursEnd,
        notificationFrequency: user.notificationFrequency,
        emailNotificationsEnabled: user.emailNotificationsEnabled,
        pushNotificationsEnabled: user.pushNotificationsEnabled,
      });
    } catch (error) {
      console.error("Get preferences error:", error);
      res.status(500).json({ error: "Failed to get preferences" });
    }
  });

  app.patch("/api/user/preferences", isAuthenticated, async (req: any, res: Response) => {
    try {
      const userId = req.user.claims.sub;
      const updates = req.body;
      
      await storage.updateUser(userId, updates);
      const updatedUser = await storage.getUser(userId);
      
      res.json({
        displayName: updatedUser?.displayName,
        customAvatarUrl: updatedUser?.customAvatarUrl,
        favoriteEmoji: updatedUser?.favoriteEmoji,
        birthday: updatedUser?.birthday,
        seasonalTheme: updatedUser?.seasonalTheme,
        notificationPreferences: updatedUser?.notificationPreferences,
        quietHoursStart: updatedUser?.quietHoursStart,
        quietHoursEnd: updatedUser?.quietHoursEnd,
        notificationFrequency: updatedUser?.notificationFrequency,
        emailNotificationsEnabled: updatedUser?.emailNotificationsEnabled,
        pushNotificationsEnabled: updatedUser?.pushNotificationsEnabled,
      });
    } catch (error) {
      console.error("Update preferences error:", error);
      res.status(500).json({ error: "Failed to update preferences" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
