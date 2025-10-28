// Reference: blueprint:javascript_stripe
// Prorated refund calculation service for subscription cancellations

/**
 * Calculate prorated refund for subscription cancellation
 * Based on 30-day rolling billing cycle
 * 
 * @param subscriptionPrice - Monthly subscription price in dollars
 * @param periodStartDate - Start of current billing period
 * @param periodEndDate - End of current billing period
 * @param cancellationDate - Date of cancellation (defaults to now)
 * @returns Object with refund details
 */
export function calculateProratedRefund(
  subscriptionPrice: number,
  periodStartDate: Date,
  periodEndDate: Date,
  cancellationDate: Date = new Date()
): {
  daysInPeriod: number;
  daysUsed: number;
  daysRemaining: number;
  dailyRate: number;
  refundAmount: number;
  refundPercentage: number;
  isEligibleForRefund: boolean;
} {
  // Calculate days in the billing period (should be 30 for rolling 30-day cycle)
  const daysInPeriod = Math.ceil(
    (periodEndDate.getTime() - periodStartDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  // Calculate days used (from period start to cancellation)
  const daysUsed = Math.ceil(
    (cancellationDate.getTime() - periodStartDate.getTime()) / (1000 * 60 * 60 * 24)
  );

  // Calculate days remaining (from cancellation to period end)
  const daysRemaining = Math.max(0, daysInPeriod - daysUsed);

  // Calculate daily rate
  const dailyRate = subscriptionPrice / daysInPeriod;

  // Calculate refund amount (for unused days)
  // Refund eligible for days 1-29 of the billing cycle
  // Day 30 (last day) gets no refund
  let refundAmount = 0;
  let isEligibleForRefund = false;

  if (daysUsed >= 1 && daysUsed <= 29 && daysRemaining > 0) {
    refundAmount = Math.round(dailyRate * daysRemaining * 100) / 100; // Round to 2 decimals
    isEligibleForRefund = true;
  }

  // Calculate refund percentage
  const refundPercentage = isEligibleForRefund
    ? Math.round((daysRemaining / daysInPeriod) * 100)
    : 0;

  return {
    daysInPeriod,
    daysUsed,
    daysRemaining,
    dailyRate: Math.round(dailyRate * 100) / 100,
    refundAmount,
    refundPercentage,
    isEligibleForRefund,
  };
}

/**
 * Format refund details for user display
 */
export function formatRefundMessage(refundDetails: ReturnType<typeof calculateProratedRefund>): string {
  if (!refundDetails.isEligibleForRefund) {
    return "No refund available for cancellations on the last day of the billing period.";
  }

  return `You will receive a prorated refund of $${refundDetails.refundAmount.toFixed(2)} (${refundDetails.refundPercentage}% of your subscription) for the ${refundDetails.daysRemaining} unused days in your current billing period.`;
}
