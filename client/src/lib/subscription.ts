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
