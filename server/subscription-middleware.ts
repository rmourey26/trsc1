/**
 * Subscription Access Control Middleware
 * 
 * Enforces subscription-based access control for premium features.
 * When users cancel with prorated refunds, they lose access immediately.
 */

import type { RequestHandler } from "express";
import { storage } from "./storage";

/**
 * Check if user has active premium access
 * Returns true if:
 * - Subscription status is "active" AND
 * - Either has paid tier OR free trial hasn't expired
 */
export function hasActivePremiumAccess(user: {
  subscriptionStatus: string;
  subscriptionTier: string;
  trialEndsAt: Date | null;
}): boolean {
  // Cancelled subscriptions have no access (immediate shutoff for prorated refunds)
  if (user.subscriptionStatus === "cancelled") {
    return false;
  }

  // Paused subscriptions have no access
  if (user.subscriptionStatus === "paused") {
    return false;
  }

  // Active subscriptions - check tier
  if (user.subscriptionStatus === "active") {
    // Paid tiers always have access when active
    if (user.subscriptionTier !== "free_trial") {
      return true;
    }

    // Free trial - check if still valid
    if (user.trialEndsAt) {
      const now = new Date();
      const trialEnd = new Date(user.trialEndsAt);
      return now < trialEnd;
    }

    // No trial end date - deny access
    return false;
  }

  // Unknown status - deny access
  return false;
}

/**
 * Middleware to require active premium subscription
 * Returns 403 if user doesn't have active premium access
 */
export const requirePremiumAccess: RequestHandler = async (req: any, res, next) => {
  try {
    const userId = req.user?.claims?.sub;

    if (!userId) {
      return res.status(401).json({ 
        error: "Unauthorized",
        message: "Authentication required"
      });
    }

    const user = await storage.getUser(userId);

    if (!user) {
      return res.status(404).json({ 
        error: "User not found",
        message: "User account not found"
      });
    }

    if (!hasActivePremiumAccess(user)) {
      // Provide specific message based on status
      let message = "Premium subscription required";
      
      if (user.subscriptionStatus === "cancelled") {
        message = "Your subscription has been cancelled. Please subscribe to access this feature.";
      } else if (user.subscriptionStatus === "paused") {
        message = "Your subscription is paused. Please resume to access this feature.";
      } else if (user.subscriptionTier === "free_trial" && user.trialEndsAt) {
        const trialEnd = new Date(user.trialEndsAt);
        if (new Date() >= trialEnd) {
          message = "Your free trial has ended. Please subscribe to continue.";
        }
      }

      return res.status(403).json({
        error: "Premium access required",
        message,
        subscriptionStatus: user.subscriptionStatus,
        subscriptionTier: user.subscriptionTier,
        requiresUpgrade: true,
      });
    }

    // User has access - continue
    next();
  } catch (error) {
    console.error("Premium access check error:", error);
    res.status(500).json({ 
      error: "Internal server error",
      message: "Failed to verify subscription access"
    });
  }
};
