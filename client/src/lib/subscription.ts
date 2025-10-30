export type SubscriptionTier = "free_trial" | "plus" | "pro" | "business";

export interface SubscriptionLimits {
  maxBankConnections: number;
  forecastDays: number;
  hasAiSuggestions: boolean;
  hasWhatIfScenarios: boolean;
  hasIncomeSmoothing: boolean;
  hasMultiAccountDashboards: boolean;
  hasInvoiceTracking: boolean;
  hasTaxReserve: boolean;
}

const SUBSCRIPTION_LIMITS: Record<SubscriptionTier, SubscriptionLimits> = {
  free_trial: {
    maxBankConnections: Infinity,
    forecastDays: 90,
    hasAiSuggestions: true,
    hasWhatIfScenarios: false,
    hasIncomeSmoothing: false,
    hasMultiAccountDashboards: false,
    hasInvoiceTracking: false,
    hasTaxReserve: false,
  },
  plus: {
    maxBankConnections: Infinity,
    forecastDays: 90,
    hasAiSuggestions: true,
    hasWhatIfScenarios: false,
    hasIncomeSmoothing: false,
    hasMultiAccountDashboards: false,
    hasInvoiceTracking: false,
    hasTaxReserve: false,
  },
  pro: {
    maxBankConnections: Infinity,
    forecastDays: 90,
    hasAiSuggestions: true,
    hasWhatIfScenarios: true,
    hasIncomeSmoothing: true,
    hasMultiAccountDashboards: false,
    hasInvoiceTracking: false,
    hasTaxReserve: false,
  },
  business: {
    maxBankConnections: Infinity,
    forecastDays: 90,
    hasAiSuggestions: true,
    hasWhatIfScenarios: true,
    hasIncomeSmoothing: true,
    hasMultiAccountDashboards: true,
    hasInvoiceTracking: true,
    hasTaxReserve: true,
  },
};

export function getSubscriptionLimits(tier: SubscriptionTier): SubscriptionLimits {
  return SUBSCRIPTION_LIMITS[tier];
}

export function canAccessFeature(
  tier: SubscriptionTier,
  feature: keyof SubscriptionLimits
): boolean {
  const limits = getSubscriptionLimits(tier);
  return limits[feature] as boolean;
}

export function isTrialExpired(trialEndsAt: string | null): boolean {
  if (!trialEndsAt) return false;
  return new Date(trialEndsAt) < new Date();
}

export function daysUntilTrialExpires(trialEndsAt: string | null): number {
  if (!trialEndsAt) return 0;
  const days = Math.ceil((new Date(trialEndsAt).getTime() - Date.now()) / (1000 * 60 * 60 * 24));
  return Math.max(0, days);
}

export function getPlanDisplayName(tier: SubscriptionTier): string {
  const names = {
    free_trial: "Free Trial",
    plus: "SaverFlow Plus",
    pro: "SaverFlow Pro",
    business: "SaverFlow Business",
  };
  return names[tier];
}

export function getRequiredPlanForFeature(feature: keyof SubscriptionLimits): SubscriptionTier {
  if (feature === "hasWhatIfScenarios" || feature === "hasIncomeSmoothing") {
    return "pro";
  }
  if (
    feature === "hasMultiAccountDashboards" ||
    feature === "hasInvoiceTracking" ||
    feature === "hasTaxReserve"
  ) {
    return "business";
  }
  return "plus";
}

export interface SubscriptionError {
  error: string;
  message: string;
  subscriptionStatus?: string;
  subscriptionTier?: string;
  requiresUpgrade?: boolean;
}

/**
 * Check if an error response is a subscription/access error
 */
export function isSubscriptionError(error: any): error is SubscriptionError {
  return (
    error &&
    typeof error === 'object' &&
    'requiresUpgrade' in error &&
    error.requiresUpgrade === true
  );
}

/**
 * Check if user has active premium access
 * Returns false if subscription is cancelled or paused (immediate shutoff)
 */
export function hasActivePremiumAccess(user: {
  subscriptionStatus: string;
  subscriptionTier: string;
  trialEndsAt: string | null;
}): boolean {
  // Cancelled or trial-ended subscriptions have no access (immediate shutoff for prorated refunds)
  if (user.subscriptionStatus === "cancelled" || user.subscriptionStatus === "trial_ended") {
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

    return false;
  }

  return false;
}

/**
 * Get friendly message for subscription status
 */
export function getSubscriptionMessage(user: {
  subscriptionStatus: string;
  subscriptionTier: string;
  trialEndsAt: string | null;
}): string | null {
  if (user.subscriptionStatus === "cancelled" || user.subscriptionStatus === "trial_ended") {
    return "Your subscription has been cancelled. Subscribe to continue using SaverFlow.";
  }

  if (user.subscriptionStatus === "paused") {
    return "Your subscription is paused. Resume to continue using SaverFlow.";
  }

  if (user.subscriptionTier === "free_trial" && user.trialEndsAt) {
    const now = new Date();
    const trialEnd = new Date(user.trialEndsAt);
    
    if (now >= trialEnd) {
      return "Your free trial has ended. Subscribe to continue using SaverFlow.";
    }
    
    // Trial is still active
    const daysRemaining = Math.ceil((trialEnd.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    if (daysRemaining <= 2) {
      return `Your free trial ends in ${daysRemaining} day${daysRemaining !== 1 ? 's' : ''}. Subscribe to keep your access.`;
    }
  }

  return null;
}
