import type { Transaction, Account } from "@shared/schema";
import { calculateFlowScore } from "./flowscore";

export interface ScenarioChange {
  type: "income_change" | "expense_change" | "one_time_expense" | "one_time_income";
  amount: number;
  category?: string;
  startDate?: Date;
  description: string;
}

export function calculateScenarioProjections(
  baselineBalance: number,
  monthlyIncome: number,
  monthlyExpenses: number,
  changes: ScenarioChange[]
): {
  projectedBalance30: number;
  projectedBalance60: number;
  projectedBalance90: number;
  riskBand: string;
  confidenceLevel: number;
} {
  let income = monthlyIncome;
  let expenses = monthlyExpenses;
  
  // Apply recurring changes
  for (const change of changes) {
    if (change.type === "income_change") {
      income += change.amount;
    } else if (change.type === "expense_change") {
      expenses += Math.abs(change.amount);
    }
  }
  
  const monthlyNet = income - expenses;
  
  // Calculate projections
  let balance30 = baselineBalance + monthlyNet;
  let balance60 = baselineBalance + (monthlyNet * 2);
  let balance90 = baselineBalance + (monthlyNet * 3);
  
  // Apply one-time changes
  for (const change of changes) {
    if (change.type === "one_time_expense") {
      balance30 -= Math.abs(change.amount);
      balance60 -= Math.abs(change.amount);
      balance90 -= Math.abs(change.amount);
    } else if (change.type === "one_time_income") {
      balance30 += change.amount;
      balance60 += change.amount;
      balance90 += change.amount;
    }
  }
  
  // Determine risk band
  let riskBand = "low";
  if (balance90 < 1000 || monthlyNet < 0) {
    riskBand = "high";
  } else if (balance90 < 3000 || monthlyNet < 500) {
    riskBand = "medium";
  }
  
  // Calculate confidence (fewer changes = higher confidence)
  const confidenceLevel = Math.max(50, 95 - (changes.length * 5));
  
  return {
    projectedBalance30: Math.round(balance30 * 100) / 100,
    projectedBalance60: Math.round(balance60 * 100) / 100,
    projectedBalance90: Math.round(balance90 * 100) / 100,
    riskBand,
    confidenceLevel,
  };
}

export async function calculateFlowScoreImpact(
  currentBalance: number,
  projectedBalance90: number,
  currentTransactions: Transaction[]
): Promise<number> {
  // Simplified FlowScore impact calculation
  const balanceChange = projectedBalance90 - currentBalance;
  const percentChange = (balanceChange / currentBalance) * 100;
  
  // Impact ranges from -20 to +20
  const impact = Math.max(-20, Math.min(20, Math.round(percentChange / 5)));
  
  return impact;
}
