/**
 * Background Analytics Service
 * 
 * Automatically generates analytics after transaction import:
 * - Payday predictions
 * - Spending pattern analysis
 * - Category forecasts
 * - AI spending insights
 * - AI saving suggestions
 */

import type { IStorage } from "./storage";
import { detectPaydayPattern, analyzeSpendingPatterns, forecastCategorySpending, generateSpendingInsights } from "./ai-analytics";
import { generateHabitChallenges } from "./ai-habits";
import OpenAI from "openai";

// Only instantiate OpenAI client if API key is available (optional AI feature)
const openai = process.env.AI_INTEGRATIONS_OPENAI_API_KEY
  ? new OpenAI({
      apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY,
      baseURL: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    })
  : null;

export interface AnalyticsResult {
  paydayGenerated: boolean;
  patternsGenerated: boolean;
  forecastsGenerated: boolean;
  insightsGenerated: boolean;
  suggestionsGenerated: boolean;
  error?: string;
}

/**
 * Generate all analytics for a user automatically
 * Runs asynchronously in background after transaction import
 */
export async function generateAllAnalytics(
  userId: string,
  storage: IStorage
): Promise<AnalyticsResult> {
  const result: AnalyticsResult = {
    paydayGenerated: false,
    patternsGenerated: false,
    forecastsGenerated: false,
    insightsGenerated: false,
    suggestionsGenerated: false,
  };

  try {
    console.log(`[Analytics] Starting background analytics for user ${userId}`);
    
    // Get user data
    const transactions = await storage.getTransactionsByUserId(userId);
    
    if (transactions.length < 3) {
      console.log(`[Analytics] Insufficient data (${transactions.length} transactions), skipping`);
      return result;
    }

    // 1. Payday Prediction
    try {
      const incomeTransactions = transactions.filter(t => t.type === 'income');
      if (incomeTransactions.length >= 2) {
        const paydayAnalysis = await detectPaydayPattern(incomeTransactions);
        
        if (paydayAnalysis) {
          // Upsert prediction (updates if exists, creates if not)
          await storage.upsertPaydayPrediction({
            userId,
            paydayType: paydayAnalysis.paydayType,
            nextPaydayDate: paydayAnalysis.nextPaydayDate,
            confidence: paydayAnalysis.confidence,
            averageAmount: paydayAnalysis.averageAmount.toString(),
          });
          
          result.paydayGenerated = true;
          console.log(`[Analytics] Payday prediction generated: ${paydayAnalysis.paydayType}`);
        }
      }
    } catch (error) {
      console.error("[Analytics] Payday prediction error:", error);
    }

    // 2. Spending Patterns
    try {
      const patterns = await analyzeSpendingPatterns(transactions);
      
      if (patterns.length > 0) {
        // Upsert patterns (updates if exists by userId+category, creates if not)
        for (const pattern of patterns) {
          await storage.upsertSpendingPattern({
            userId,
            category: pattern.category,
            averageMonthly: pattern.averageMonthly.toString(),
            trend: pattern.trend,
            trendPercentage: pattern.trendPercentage.toString(),
            peakDay: pattern.peakDay,
            topMerchant: pattern.topMerchant,
          });
        }
        
        result.patternsGenerated = true;
        console.log(`[Analytics] ${patterns.length} spending patterns generated`);
      }
    } catch (error) {
      console.error("[Analytics] Spending patterns error:", error);
    }

    // 3. Category Forecasts
    try {
      const forecasts = await forecastCategorySpending(transactions);
      
      if (forecasts.length > 0) {
        // Upsert forecasts (updates if exists by userId+category+month, creates if not)
        for (const forecast of forecasts) {
          await storage.upsertCategoryForecast({
            userId,
            category: forecast.category,
            forecastMonth: forecast.forecastMonth,
            predictedAmount: forecast.predictedAmount.toString(),
            confidence: forecast.confidence,
            comparisonToAverage: forecast.comparisonToAverage.toString(),
          });
        }
        
        result.forecastsGenerated = true;
        console.log(`[Analytics] ${forecasts.length} category forecasts generated`);
      }
    } catch (error) {
      console.error("[Analytics] Category forecasts error:", error);
    }

    // 4. AI Spending Insights (requires OpenAI)
    if (openai && process.env.AI_INTEGRATIONS_OPENAI_API_KEY) {
      try {
        const patterns = await analyzeSpendingPatterns(transactions);
        const incomeTransactions = transactions.filter(t => t.type === 'income');
        const paydayAnalysis = incomeTransactions.length >= 2 
          ? await detectPaydayPattern(incomeTransactions)
          : null;
        
        if (patterns.length > 0) {
          const insights = await generateSpendingInsights(patterns, paydayAnalysis);
          
          // Store insights (we'll use a simple approach: store as JSON in user stats)
          // In production, you might want a separate insights table
          console.log(`[Analytics] ${insights.length} AI insights generated:`, insights);
          result.insightsGenerated = true;
        }
      } catch (error) {
        console.error("[Analytics] AI insights error:", error);
      }
    }

    // 5. AI Saving Suggestions (optional - requires OpenAI)
    if (openai && process.env.AI_INTEGRATIONS_OPENAI_API_KEY) {
      try {
        const accounts = await storage.getAccountsByUserId(userId);
        const goals = await storage.getGoalsByUserId(userId);
        
        // Only generate if user has no pending suggestions
        const existingSuggestions = await storage.getSuggestionsByUserId(userId);
        const pendingSuggestions = existingSuggestions.filter(s => s.status === 'pending');
        
        if (pendingSuggestions.length === 0 && transactions.length >= 10) {
          const totalBalance = accounts.reduce((sum, a) => sum + parseFloat(a.balance), 0);
          const totalIncome = transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + parseFloat(t.amount), 0);
          const totalExpenses = transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);

          const context = `
User Financial Profile:
- Total Balance: $${totalBalance.toFixed(2)}
- Monthly Income: $${totalIncome.toFixed(2)}
- Monthly Expenses: $${totalExpenses.toFixed(2)}
- Active Savings Goals: ${goals.length}

Generate 2-3 personalized, actionable saving suggestions. Each suggestion should:
1. Be specific and realistic (e.g., "Move $25 today")
2. Reference actual spending patterns
3. Be motivating and friendly
4. Include a specific dollar amount to save

Format: Return JSON object with "suggestions" array containing objects with "suggestion" (string) and "amount" (number).
`;

          const completion = await openai.chat.completions.create({
            model: "gpt-4o-mini",
            messages: [
              {
                role: "system",
                content: "You are a friendly financial advisor for SaverFlow. Generate personalized, actionable saving suggestions. Be specific, realistic, and motivating.",
              },
              {
                role: "user",
                content: context,
              },
            ],
            response_format: { type: "json_object" },
            temperature: 0.7,
          });

          const aiResponse = JSON.parse(completion.choices[0].message.content || "{}");
          const suggestions = aiResponse.suggestions || [];

          for (const sugg of suggestions) {
            const goal = goals.length > 0 ? goals[0] : null;
            await storage.createSuggestion({
              userId,
              suggestion: sugg.suggestion,
              amount: sugg.amount.toString(),
              goalId: goal?.id || null,
              status: "pending",
            });
          }
          
          result.suggestionsGenerated = true;
          console.log(`[Analytics] ${suggestions.length} AI suggestions generated`);
        }
      } catch (error) {
        console.error("[Analytics] AI suggestions error:", error);
      }
    }

    console.log(`[Analytics] Background analytics completed for user ${userId}`, result);
    return result;
    
  } catch (error) {
    console.error("[Analytics] Fatal error in background analytics:", error);
    result.error = error instanceof Error ? error.message : String(error);
    return result;
  }
}

/**
 * Fire-and-forget analytics generation
 * Returns immediately, runs analytics in background
 */
export function triggerBackgroundAnalytics(
  userId: string,
  storage: IStorage
): void {
  // Run async without awaiting
  generateAllAnalytics(userId, storage)
    .then(result => {
      console.log(`[Analytics] Background job completed for user ${userId}:`, result);
    })
    .catch(error => {
      console.error(`[Analytics] Background job failed for user ${userId}:`, error);
    });
}
