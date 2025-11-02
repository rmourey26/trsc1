import OpenAI from "openai";
import type { Transaction, SpendingPattern } from "@shared/schema";

// Only instantiate OpenAI client if API key is available
const openai = process.env.AI_INTEGRATIONS_OPENAI_API_KEY
  ? new OpenAI({
      apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
      baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    })
  : null;

// Challenge types
export type ChallengeType = "reduce_category" | "no_spend_category" | "daily_limit";

export interface HabitChallengeRecommendation {
  challengeType: ChallengeType;
  targetCategory: string;
  challengeGoal: {
    type: string;
    percent?: number;
    days?: number;
    amount?: number;
  };
  durationDays: number;
  baselineAmount: number;
  targetAmount: number;
  estimatedSavings: number;
  difficulty: "easy" | "medium" | "hard";
  motivation: string;
  tips: string[];
}

/**
 * Analyze spending patterns and generate personalized habit challenge recommendations
 */
export async function generateHabitChallenges(
  transactions: Transaction[],
  spendingPatterns: SpendingPattern[]
): Promise<HabitChallengeRecommendation[]> {
  if (transactions.length < 10) {
    return []; // Need enough data to make meaningful recommendations
  }

  // Calculate category spending over last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const recentTransactions = transactions.filter(
    (t) => new Date(t.date) >= thirtyDaysAgo && parseFloat(t.amount.toString()) < 0
  );

  // Group by category
  const categoryTotals: Record<string, number> = {};
  const categoryCounts: Record<string, number> = {};

  recentTransactions.forEach((t) => {
    const amount = Math.abs(parseFloat(t.amount.toString()));
    categoryTotals[t.category] = (categoryTotals[t.category] || 0) + amount;
    categoryCounts[t.category] = (categoryCounts[t.category] || 0) + 1;
  });

  // Find top spending categories (excluding essentials like Housing, Utilities)
  const discretionaryCategories = ["Food & Dining", "Shopping", "Entertainment", "Transportation"];
  
  const topCategories = Object.entries(categoryTotals)
    .filter(([cat]) => discretionaryCategories.includes(cat))
    .sort(([, a], [, b]) => b - a)
    .slice(0, 3);

  const recommendations: HabitChallengeRecommendation[] = [];

  // Generate challenges for top spending categories
  for (const [category, amount] of topCategories) {
    const avgDaily = amount / 30;
    const frequency = categoryCounts[category];
    const avgPerTransaction = amount / frequency;

    // Pattern 1: Reduce category spending by 25%
    if (amount > 200) {
      const reduction = 0.25;
      recommendations.push({
        challengeType: "reduce_category",
        targetCategory: category,
        challengeGoal: {
          type: "reduce",
          percent: 25,
        },
        durationDays: 14,
        baselineAmount: amount,
        targetAmount: amount * (1 - reduction),
        estimatedSavings: amount * reduction * 0.5, // Conservative estimate for 2 weeks
        difficulty: amount > 500 ? "hard" : "medium",
        motivation: `You spent $${amount.toFixed(0)} on ${category} last month. Let's reduce it by 25% and save more!`,
        tips: await generateCategoryTips(category, "reduce"),
      });
    }

    // Pattern 2: No-spend challenge for frequent small purchases
    if (frequency > 10 && avgPerTransaction < 30) {
      recommendations.push({
        challengeType: "no_spend_category",
        targetCategory: category,
        challengeGoal: {
          type: "no_spend",
          days: 7,
        },
        durationDays: 7,
        baselineAmount: amount,
        targetAmount: 0,
        estimatedSavings: (amount / 30) * 7, // One week's worth
        difficulty: frequency > 15 ? "hard" : "medium",
        motivation: `Skip ${category} for one week and save around $${((amount / 30) * 7).toFixed(0)}!`,
        tips: await generateCategoryTips(category, "no_spend"),
      });
    }

    // Pattern 3: Daily limit challenge
    if (frequency > 5 && avgDaily > 10) {
      const limitAmount = avgDaily * 0.7; // 30% reduction
      recommendations.push({
        challengeType: "daily_limit",
        targetCategory: category,
        challengeGoal: {
          type: "daily_limit",
          amount: limitAmount,
        },
        durationDays: 21,
        baselineAmount: amount,
        targetAmount: limitAmount * 21,
        estimatedSavings: (avgDaily - limitAmount) * 21,
        difficulty: "easy",
        motivation: `Set a daily ${category} limit of $${limitAmount.toFixed(0)} for 3 weeks`,
        tips: await generateCategoryTips(category, "daily_limit"),
      });
    }
  }

  // Sort by estimated savings (highest first) and difficulty
  return recommendations
    .sort((a, b) => {
      // Prioritize easier challenges with good savings
      const scoreA = a.estimatedSavings / (a.difficulty === "easy" ? 1 : a.difficulty === "medium" ? 1.5 : 2);
      const scoreB = b.estimatedSavings / (b.difficulty === "easy" ? 1 : b.difficulty === "medium" ? 1.5 : 2);
      return scoreB - scoreA;
    })
    .slice(0, 5); // Return top 5 recommendations
}

/**
 * Generate category-specific tips using AI
 */
async function generateCategoryTips(
  category: string,
  challengeType: string
): Promise<string[]> {
  // Return default tips if OpenAI is not configured
  if (!openai) {
    console.warn("AI tips not available - OpenAI not configured");
    return getDefaultTips(category, challengeType);
  }

  try {
    const prompt = getCategoryTipsPrompt(category, challengeType);
    
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      messages: [
        {
          role: "system",
          content: "You are a friendly financial wellness coach. Provide practical, encouraging tips in a warm, supportive tone. Focus on small, actionable steps. Respond with JSON: {\"tips\": [\"tip1\", \"tip2\", \"tip3\"]}"
        },
        {
          role: "user",
          content: prompt,
        }
      ],
      response_format: { type: "json_object" },
      temperature: 0.7,
    });

    const result = JSON.parse(response.choices[0].message.content || "{}");
    return result.tips || getDefaultTips(category, challengeType);
  } catch (error) {
    console.error("Error generating AI tips:", error);
    return getDefaultTips(category, challengeType);
  }
}

function getCategoryTipsPrompt(category: string, challengeType: string): string {
  if (challengeType === "no_spend") {
    return `Give 3 practical tips for avoiding spending on ${category} for one week. Focus on alternatives and substitutes.`;
  } else if (challengeType === "reduce") {
    return `Give 3 practical tips for reducing spending on ${category} by 25%. Focus on small changes and mindful choices.`;
  } else {
    return `Give 3 practical tips for staying within a daily limit for ${category}. Focus on planning and awareness.`;
  }
}

function getDefaultTips(category: string, challengeType: string): string[] {
  const tipsByCategory: Record<string, Record<string, string[]>> = {
    "Food & Dining": {
      no_spend: [
        "Plan your meals for the week and cook at home",
        "Bring lunch from home instead of eating out",
        "Make coffee at home instead of buying it"
      ],
      reduce: [
        "Try cooking 2-3 new recipes at home each week",
        "Look for deals and use coupons when dining out",
        "Share meals or choose smaller portions"
      ],
      daily_limit: [
        "Set a daily food budget and track it",
        "Pack snacks to avoid impulse purchases",
        "Choose water instead of beverages when eating out"
      ]
    },
    "Shopping": {
      no_spend: [
        "Unsubscribe from promotional emails",
        "Remove saved payment methods from shopping apps",
        "Make a list of things you already own that you can use"
      ],
      reduce: [
        "Wait 24 hours before making non-essential purchases",
        "Shop your closet before buying new items",
        "Look for secondhand or swap options"
      ],
      daily_limit: [
        "Keep track of all purchases in a notes app",
        "Only shop with cash for discretionary items",
        "Ask yourself 'Do I need this or just want it?'"
      ]
    },
    "Entertainment": {
      no_spend: [
        "Explore free local events and activities",
        "Have game nights or movie nights at home",
        "Use free streaming services or library resources"
      ],
      reduce: [
        "Review and cancel unused subscriptions",
        "Look for discount days or matinee prices",
        "Share subscriptions with family or friends"
      ],
      daily_limit: [
        "Set a monthly entertainment budget and divide by days",
        "Choose one paid activity per week",
        "Mix paid activities with free ones"
      ]
    },
    "Transportation": {
      no_spend: [
        "Carpool with colleagues or friends",
        "Use public transportation or bike when possible",
        "Combine errands to reduce trips"
      ],
      reduce: [
        "Plan routes to minimize driving",
        "Use gas rewards programs",
        "Consider walking or biking for short trips"
      ],
      daily_limit: [
        "Set a weekly gas budget",
        "Track your mileage and fuel costs",
        "Explore monthly transit passes if you use rideshares often"
      ]
    }
  };

  return tipsByCategory[category]?.[challengeType] || [
    "Track your spending daily",
    "Set clear goals and remind yourself why",
    "Celebrate small wins along the way"
  ];
}

/**
 * Generate daily encouragement for an active challenge
 */
export async function generateDailyEncouragement(
  category: string,
  daysCompleted: number,
  totalDays: number,
  isOnTrack: boolean
): Promise<string> {
  if (isOnTrack) {
    const encouragements = [
      `Great job! You're ${daysCompleted} days into your ${category} challenge!`,
      `You're crushing it! ${daysCompleted} days of healthy ${category} habits!`,
      `Amazing progress! Keep up the great work on ${category}!`,
      `${daysCompleted} days strong! Your financial wellness is improving!`,
      `Fantastic! You're building a healthier relationship with ${category}!`
    ];
    return encouragements[Math.floor(Math.random() * encouragements.length)];
  } else {
    const supportive = [
      `Today's a new day! You can get back on track with your ${category} challenge.`,
      `Don't worry about yesterday. Focus on making today count!`,
      `Small setbacks are normal. What matters is that you keep going!`,
      `You've got ${totalDays - daysCompleted} days left to succeed. You can do this!`,
      `Every day is a fresh start. Let's make today a win!`
    ];
    return supportive[Math.floor(Math.random() * supportive.length)];
  }
}

/**
 * Calculate challenge success and rewards
 */
export function calculateChallengeReward(
  challengeType: ChallengeType,
  targetAmount: number,
  actualAmount: number,
  durationDays: number
): {
  success: boolean;
  completionRate: number;
  pointsEarned: number;
  savingsAchieved: number;
} {
  let success = false;
  let completionRate = 0;

  if (challengeType === "no_spend_category") {
    success = actualAmount === 0;
    completionRate = actualAmount === 0 ? 100 : 0;
  } else {
    completionRate = Math.max(0, ((targetAmount - actualAmount) / targetAmount) * 100);
    success = actualAmount <= targetAmount;
  }

  // Points based on duration and success
  let basePoints = durationDays * 10;
  if (completionRate >= 100) basePoints *= 2; // Double points for perfect completion
  else if (completionRate >= 75) basePoints *= 1.5; // Bonus for 75%+ completion
  
  const pointsEarned = Math.floor(basePoints * (completionRate / 100));
  const savingsAchieved = Math.max(0, targetAmount - actualAmount);

  return {
    success,
    completionRate: Math.min(100, completionRate),
    pointsEarned,
    savingsAchieved,
  };
}
