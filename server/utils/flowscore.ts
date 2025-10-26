import type { Account, Transaction, UserStats } from "@shared/schema";

interface FlowScoreInput {
  accounts: Account[];
  transactions: Transaction[];
  stats: UserStats | undefined;
}

interface FlowScoreResult {
  score: number; // 0-100
  breakdown: {
    cashStability: number; // 0-25
    savingsRate: number; // 0-25
    transactionConsistency: number; // 0-25
    streakBonus: number; // 0-25
  };
  insights: string[];
  grade: string; // A+, A, B, C, D, F
}

/**
 * FlowScore™ Engine - Proprietary financial wellness calculation
 * 
 * Calculates a 0-100 score based on:
 * - Cash Stability (25pts): Runway and balance health
 * - Savings Rate (25pts): Income vs expenses ratio
 * - Transaction Consistency (25pts): Regular financial activity
 * - Streak Bonus (25pts): Consistent engagement with SaverFlow
 */
export function calculateFlowScore(input: FlowScoreInput): FlowScoreResult {
  const { accounts, transactions, stats } = input;

  // Calculate total balance
  const totalBalance = accounts.reduce((sum, acc) => sum + parseFloat(acc.balance), 0);

  // Analyze last 30 days of transactions
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const recentTransactions = transactions.filter(t => 
    new Date(t.date) >= thirtyDaysAgo
  );

  // Calculate income and expenses
  const totalIncome = recentTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);
  
  const totalExpenses = recentTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);

  const avgDailyExpense = totalExpenses / 30;
  const avgDailyIncome = totalIncome / 30;

  // 1. Cash Stability Score (0-25)
  const runway = avgDailyExpense > 0 ? totalBalance / avgDailyExpense : 90;
  const cashStability = calculateCashStabilityScore(runway, totalBalance);

  // 2. Savings Rate Score (0-25)
  const savingsRate = calculateSavingsRateScore(totalIncome, totalExpenses);

  // 3. Transaction Consistency Score (0-25)
  const transactionConsistency = calculateTransactionConsistencyScore(recentTransactions);

  // 4. Streak Bonus Score (0-25)
  const streakBonus = calculateStreakBonusScore(stats);

  // Total Score
  const score = Math.min(100, Math.max(0, Math.round(
    cashStability + savingsRate + transactionConsistency + streakBonus
  )));

  // Generate insights
  const insights = generateInsights({
    score,
    runway,
    totalIncome,
    totalExpenses,
    transactionCount: recentTransactions.length,
    streak: stats?.currentStreak || 0
  });

  // Determine grade
  const grade = getGrade(score);

  return {
    score,
    breakdown: {
      cashStability,
      savingsRate,
      transactionConsistency,
      streakBonus
    },
    insights,
    grade
  };
}

function calculateCashStabilityScore(runway: number, balance: number): number {
  let score = 0;

  // Runway scoring (15pts)
  if (runway >= 90) score += 15;
  else if (runway >= 60) score += 12;
  else if (runway >= 30) score += 9;
  else if (runway >= 14) score += 6;
  else if (runway >= 7) score += 3;

  // Balance health (10pts)
  if (balance >= 10000) score += 10;
  else if (balance >= 5000) score += 8;
  else if (balance >= 2500) score += 6;
  else if (balance >= 1000) score += 4;
  else if (balance >= 500) score += 2;
  else if (balance > 0) score += 1;

  return Math.min(25, score);
}

function calculateSavingsRateScore(income: number, expenses: number): number {
  if (income === 0) return 0;

  const savingsRatePercent = ((income - expenses) / income) * 100;

  if (savingsRatePercent >= 30) return 25;
  if (savingsRatePercent >= 20) return 20;
  if (savingsRatePercent >= 10) return 15;
  if (savingsRatePercent >= 5) return 10;
  if (savingsRatePercent >= 0) return 5;
  return 0;
}

function calculateTransactionConsistencyScore(transactions: Transaction[]): number {
  const transactionCount = transactions.length;

  // Score based on transaction volume (indicates financial engagement)
  if (transactionCount >= 50) return 25;
  if (transactionCount >= 30) return 20;
  if (transactionCount >= 20) return 15;
  if (transactionCount >= 10) return 10;
  if (transactionCount >= 5) return 5;
  return 0;
}

function calculateStreakBonusScore(stats: UserStats | undefined): number {
  if (!stats) return 0;

  const streak = stats.currentStreak;
  const level = stats.level;

  let score = 0;

  // Streak scoring (15pts)
  if (streak >= 30) score += 15;
  else if (streak >= 14) score += 12;
  else if (streak >= 7) score += 9;
  else if (streak >= 3) score += 6;
  else if (streak >= 1) score += 3;

  // Level bonus (10pts)
  if (level >= 10) score += 10;
  else if (level >= 7) score += 8;
  else if (level >= 5) score += 6;
  else if (level >= 3) score += 4;
  else if (level >= 2) score += 2;

  return Math.min(25, score);
}

function generateInsights(data: {
  score: number;
  runway: number;
  totalIncome: number;
  totalExpenses: number;
  transactionCount: number;
  streak: number;
}): string[] {
  const insights: string[] = [];
  const { score, runway, totalIncome, totalExpenses, transactionCount, streak } = data;

  // Score-based insights
  if (score >= 80) {
    insights.push("Excellent financial health! You're on track for long-term stability.");
  } else if (score >= 60) {
    insights.push("Good progress! A few improvements could boost your score significantly.");
  } else if (score >= 40) {
    insights.push("You're building momentum. Focus on consistency to improve your score.");
  } else {
    insights.push("Let's work together to improve your financial wellness. Small steps add up.");
  }

  // Runway insights
  if (runway < 14) {
    insights.push(`Your runway is ${Math.round(runway)} days. Consider building an emergency fund.`);
  } else if (runway >= 60) {
    insights.push(`Strong ${Math.round(runway)}-day runway! Your emergency fund is solid.`);
  }

  // Savings rate insights
  const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpenses) / totalIncome) * 100 : 0;
  if (savingsRate < 5 && totalIncome > 0) {
    insights.push("Saving less than 5% of income. Try finding small expense reductions.");
  } else if (savingsRate >= 20) {
    insights.push(`Saving ${Math.round(savingsRate)}% of income—that's excellent!`);
  }

  // Engagement insights
  if (streak >= 7) {
    insights.push(`${streak}-day streak! Your consistent engagement is paying off.`);
  }

  return insights;
}

function getGrade(score: number): string {
  if (score >= 95) return "A+";
  if (score >= 90) return "A";
  if (score >= 85) return "A-";
  if (score >= 80) return "B+";
  if (score >= 75) return "B";
  if (score >= 70) return "B-";
  if (score >= 65) return "C+";
  if (score >= 60) return "C";
  if (score >= 55) return "C-";
  if (score >= 50) return "D";
  return "F";
}
