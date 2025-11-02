import OpenAI from "openai";
import type { Transaction } from "@shared/schema";

// Only instantiate OpenAI client if API key is available
const openai = process.env.AI_INTEGRATIONS_OPENAI_API_KEY
  ? new OpenAI({
      apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
      baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    })
  : null;

interface PaydayAnalysis {
  paydayType: "weekly" | "biweekly" | "semimonthly" | "monthly" | "irregular";
  nextPaydayDate: Date;
  confidence: number;
  averageAmount: number;
  paymentHistory: Array<{ date: string; amount: number }>;
}

interface ShortageAnalysis {
  alertDate: Date;
  projectedShortfall: number;
  confidence: number;
  reason: string;
}

interface SpendingPatternAnalysis {
  category: string;
  averageMonthly: number;
  trend: "increasing" | "stable" | "decreasing";
  trendPercentage: number;
  peakDay: string | null;
  topMerchant: string | null;
  topMerchantAmount: number;
}

interface CategoryForecastAnalysis {
  category: string;
  forecastMonth: string;
  predictedAmount: number;
  confidence: number;
  comparisonToAverage: number;
}

/**
 * Detect payday patterns from income transactions
 */
export async function detectPaydayPattern(
  incomeTransactions: Transaction[]
): Promise<PaydayAnalysis | null> {
  if (incomeTransactions.length < 2) {
    return null; // Need at least 2 income transactions to detect pattern
  }

  // Sort by date
  const sorted = [...incomeTransactions].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );

  // Calculate days between payments
  const intervals: number[] = [];
  for (let i = 1; i < sorted.length; i++) {
    const days = Math.round(
      (new Date(sorted[i].date).getTime() - new Date(sorted[i - 1].date).getTime()) /
        (1000 * 60 * 60 * 24)
    );
    intervals.push(days);
  }

  // Determine pattern type
  const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
  const variance = intervals.reduce((sum, val) => sum + Math.pow(val - avgInterval, 2), 0) / intervals.length;
  const stdDev = Math.sqrt(variance);
  const isConsistent = stdDev < 3; // Consistent if standard deviation < 3 days

  let paydayType: PaydayAnalysis["paydayType"];
  let confidence: number;

  if (avgInterval <= 8) {
    paydayType = "weekly";
    confidence = isConsistent ? 90 : 70;
  } else if (avgInterval <= 17) {
    paydayType = "biweekly";
    confidence = isConsistent ? 90 : 75;
  } else if (avgInterval <= 21) {
    paydayType = "semimonthly";
    confidence = isConsistent ? 85 : 70;
  } else if (avgInterval <= 35) {
    paydayType = "monthly";
    confidence = isConsistent ? 90 : 75;
  } else {
    paydayType = "irregular";
    confidence = 50;
  }

  // Predict next payday
  const lastPayday = new Date(sorted[sorted.length - 1].date);
  const nextPaydayDate = new Date(lastPayday);
  nextPaydayDate.setDate(lastPayday.getDate() + Math.round(avgInterval));

  // Calculate average amount
  const averageAmount =
    incomeTransactions.reduce((sum, t) => sum + parseFloat(t.amount.toString()), 0) /
    incomeTransactions.length;

  // Build payment history
  const paymentHistory = sorted.slice(-6).map((t) => ({
    date: new Date(t.date).toISOString(),
    amount: parseFloat(t.amount.toString()),
  }));

  return {
    paydayType,
    nextPaydayDate,
    confidence,
    averageAmount,
    paymentHistory,
  };
}

/**
 * Predict upcoming shortages based on recurring expenses and balance
 */
export async function predictShortages(
  currentBalance: number,
  transactions: Transaction[],
  recurringExpenses: Array<{ amount: number; dueDate: Date; description: string }>
): Promise<ShortageAnalysis[]> {
  const shortages: ShortageAnalysis[] = [];
  const today = new Date();

  // Calculate daily spending rate from recent transactions
  const recentExpenses = transactions.filter(
    (t) =>
      t.type === "expense" &&
      new Date(t.date) >= new Date(today.getTime() - 30 * 24 * 60 * 60 * 1000)
  );

  const dailySpendRate =
    recentExpenses.length > 0
      ? recentExpenses.reduce((sum, t) => sum + Math.abs(parseFloat(t.amount.toString())), 0) /
        30
      : 0;

  // Project balance for next 60 days
  let projectedBalance = currentBalance;
  for (let daysAhead = 1; daysAhead <= 60; daysAhead++) {
    const checkDate = new Date(today);
    checkDate.setDate(today.getDate() + daysAhead);

    // Subtract daily spending
    projectedBalance -= dailySpendRate;

    // Check for recurring expenses on this date
    for (const expense of recurringExpenses) {
      const expenseDate = new Date(expense.dueDate);
      if (
        expenseDate.getDate() === checkDate.getDate() &&
        expenseDate.getMonth() === checkDate.getMonth()
      ) {
        projectedBalance -= expense.amount;

        // Create shortage alert if balance goes negative
        if (projectedBalance < 0) {
          shortages.push({
            alertDate: checkDate,
            projectedShortfall: Math.abs(projectedBalance),
            confidence: 75,
            reason: `${expense.description} due on ${checkDate.toLocaleDateString()}, projected balance: $${projectedBalance.toFixed(2)}`,
          });
        }
      }
    }
  }

  return shortages.slice(0, 5); // Return top 5 shortages
}

/**
 * Analyze spending patterns by category
 */
export async function analyzeSpendingPatterns(
  transactions: Transaction[]
): Promise<SpendingPatternAnalysis[]> {
  // Group by category
  const byCategory: Record<
    string,
    { amounts: number[]; dates: Date[]; merchants: Map<string, number> }
  > = {};

  const expenseTransactions = transactions.filter((t) => t.type === "expense");

  for (const transaction of expenseTransactions) {
    if (!byCategory[transaction.category]) {
      byCategory[transaction.category] = {
        amounts: [],
        dates: [],
        merchants: new Map(),
      };
    }

    const amount = Math.abs(parseFloat(transaction.amount.toString()));
    byCategory[transaction.category].amounts.push(amount);
    byCategory[transaction.category].dates.push(new Date(transaction.date));

    // Track merchants
    const merchant = transaction.description.split(" ")[0];
    const currentMerchantAmount =
      byCategory[transaction.category].merchants.get(merchant) || 0;
    byCategory[transaction.category].merchants.set(merchant, currentMerchantAmount + amount);
  }

  const patterns: SpendingPatternAnalysis[] = [];

  for (const [category, data] of Object.entries(byCategory)) {
    // Calculate average monthly
    const totalDays =
      (data.dates[data.dates.length - 1].getTime() - data.dates[0].getTime()) /
        (1000 * 60 * 60 * 24) || 30;
    const averageMonthly =
      (data.amounts.reduce((a, b) => a + b, 0) / totalDays) * 30;

    // Calculate trend (compare first half vs second half)
    const midpoint = Math.floor(data.amounts.length / 2);
    const firstHalf = data.amounts.slice(0, midpoint);
    const secondHalf = data.amounts.slice(midpoint);

    const firstAvg = firstHalf.reduce((a, b) => a + b, 0) / firstHalf.length || 0;
    const secondAvg = secondHalf.reduce((a, b) => a + b, 0) / secondHalf.length || 0;

    const changePercent = firstAvg > 0 ? ((secondAvg - firstAvg) / firstAvg) * 100 : 0;

    let trend: SpendingPatternAnalysis["trend"];
    if (changePercent > 5) trend = "increasing";
    else if (changePercent < -5) trend = "decreasing";
    else trend = "stable";

    // Find peak day of week
    const dayCount: Record<string, number> = {};
    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    data.dates.forEach((date) => {
      const dayName = days[date.getDay()];
      dayCount[dayName] = (dayCount[dayName] || 0) + 1;
    });

    const peakDay =
      Object.entries(dayCount).length > 0
        ? Object.entries(dayCount).sort((a, b) => b[1] - a[1])[0][0]
        : null;

    // Find top merchant
    let topMerchant: string | null = null;
    let topMerchantAmount = 0;
    Array.from(data.merchants.entries()).forEach(([merchant, amount]) => {
      if (amount > topMerchantAmount) {
        topMerchant = merchant;
        topMerchantAmount = amount;
      }
    });

    patterns.push({
      category,
      averageMonthly,
      trend,
      trendPercentage: changePercent,
      peakDay,
      topMerchant,
      topMerchantAmount,
    });
  }

  return patterns.sort((a, b) => b.averageMonthly - a.averageMonthly);
}

/**
 * Forecast spending by category for next month
 */
export async function forecastCategorySpending(
  transactions: Transaction[]
): Promise<CategoryForecastAnalysis[]> {
  const patterns = await analyzeSpendingPatterns(transactions);

  const nextMonth = new Date();
  nextMonth.setMonth(nextMonth.getMonth() + 1);
  const forecastMonth = `${nextMonth.getFullYear()}-${String(nextMonth.getMonth() + 1).padStart(2, "0")}`;

  const forecasts: CategoryForecastAnalysis[] = patterns.map((pattern) => {
    // Apply trend to prediction
    let predictedAmount = pattern.averageMonthly;
    if (pattern.trend === "increasing") {
      predictedAmount *= 1 + Math.abs(pattern.trendPercentage) / 100;
    } else if (pattern.trend === "decreasing") {
      predictedAmount *= 1 - Math.abs(pattern.trendPercentage) / 100;
    }

    const comparisonToAverage =
      ((predictedAmount - pattern.averageMonthly) / pattern.averageMonthly) * 100;

    // Higher confidence for stable trends, lower for volatile
    const confidence = pattern.trend === "stable" ? 85 : 70;

    return {
      category: pattern.category,
      forecastMonth,
      predictedAmount,
      confidence,
      comparisonToAverage,
    };
  });

  return forecasts;
}

/**
 * Generate AI-powered spending insights using OpenAI
 */
export async function generateSpendingInsights(
  patterns: SpendingPatternAnalysis[],
  payday: PaydayAnalysis | null
): Promise<string[]> {
  // Return default insights if OpenAI is not configured
  if (!openai) {
    console.warn("AI insights not available - OpenAI not configured");
    return [
      "Track your spending patterns to identify saving opportunities.",
      "Consider setting up automatic transfers on payday to build savings.",
      "Review your largest spending categories for potential reductions.",
    ];
  }

  const topCategories = patterns.slice(0, 5);

  const prompt = `You are a financial advisor analyzing spending patterns. Based on the following data, provide 3-4 brief, actionable insights:

Spending Patterns:
${topCategories.map((p) => `- ${p.category}: $${p.averageMonthly.toFixed(2)}/month (${p.trend}, ${p.trendPercentage > 0 ? "+" : ""}${p.trendPercentage.toFixed(1)}%)`).join("\n")}

${payday ? `Payday Pattern: ${payday.paydayType}, next payday ${payday.nextPaydayDate.toLocaleDateString()}` : ""}

Provide insights as a JSON array of strings. Each insight should be 1-2 sentences, practical, and non-judgmental.`;

  try {
    const completion = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [{ role: "user", content: prompt }],
      temperature: 0.7,
      max_tokens: 300,
    });

    const response = completion.choices[0]?.message?.content || "[]";
    const insights = JSON.parse(response);
    return Array.isArray(insights) ? insights : [];
  } catch (error) {
    console.error("Error generating AI insights:", error);
    return [
      "Track your spending patterns to identify saving opportunities.",
      "Consider setting up automatic transfers on payday to build savings.",
      "Review your largest spending categories for potential reductions.",
    ];
  }
}
