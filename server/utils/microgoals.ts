import type { Transaction, MicroGoal } from "@shared/schema";

export interface MicroGoalRecommendation {
  name: string;
  triggerType: string;
  triggerCondition: any;
  saveAmount: string;
  recommendedContribution: string;
  rationale: string;
}

export function analyzeSavingsOpportunities(transactions: Transaction[]): MicroGoalRecommendation[] {
  const recommendations: MicroGoalRecommendation[] = [];
  
  // Calculate average daily spending
  const expenses = transactions.filter(t => t.type === "expense");
  const totalExpenses = expenses.reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);
  const avgDailySpend = totalExpenses / 30;
  
  // Recommendation 1: Daily spend under threshold
  if (avgDailySpend > 50) {
    recommendations.push({
      name: "Daily Saver",
      triggerType: "daily_spend_under",
      triggerCondition: { threshold: Math.floor(avgDailySpend * 0.8) },
      saveAmount: "5.00",
      recommendedContribution: "10.00",
      rationale: `Save $5 on days you spend less than $${Math.floor(avgDailySpend * 0.8)}`
    });
  }
  
  // Recommendation 2: No spend day in category
  const categorySpending: Record<string, number> = {};
  expenses.forEach(t => {
    categorySpending[t.category] = (categorySpending[t.category] || 0) + 1;
  });
  
  const frequentCategory = Object.entries(categorySpending)
    .sort((a, b) => b[1] - a[1])[0];
  
  if (frequentCategory && frequentCategory[1] > 5) {
    recommendations.push({
      name: `${frequentCategory[0]} Skip Day`,
      triggerType: "no_spend_category",
      triggerCondition: { category: frequentCategory[0] },
      saveAmount: "10.00",
      recommendedContribution: "15.00",
      rationale: `Save $10 when you don't spend on ${frequentCategory[0]}`
    });
  }
  
  // Recommendation 3: Income received trigger
  const incomes = transactions.filter(t => t.type === "income");
  if (incomes.length > 0) {
    const avgIncome = incomes.reduce((sum, t) => sum + parseFloat(t.amount), 0) / incomes.length;
    recommendations.push({
      name: "Payday Boost",
      triggerType: "income_received",
      triggerCondition: { minAmount: 100 },
      saveAmount: String(Math.floor(avgIncome * 0.05)),
      recommendedContribution: String(Math.floor(avgIncome * 0.10)),
      rationale: `Automatically save 5% of each paycheck`
    });
  }
  
  // Map fields to match frontend expectations
  return recommendations.slice(0, 3).map(rec => ({
    name: rec.name,
    triggerType: rec.triggerType,
    triggerCondition: rec.triggerCondition,
    saveAmount: rec.saveAmount,
    description: rec.rationale,
    potentialSavings: parseFloat(rec.recommendedContribution || rec.saveAmount)
  }));
}

export function checkMicroGoalTrigger(
  microGoal: MicroGoal,
  todayTransactions: Transaction[],
  allTransactions: Transaction[]
): boolean {
  const condition = microGoal.triggerCondition as any;
  
  switch (microGoal.triggerType) {
    case "daily_spend_under": {
      const todaySpending = todayTransactions
        .filter(t => t.type === "expense")
        .reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);
      return todaySpending < condition.threshold;
    }
    
    case "no_spend_category": {
      const categorySpending = todayTransactions.filter(
        t => t.type === "expense" && t.category === condition.category
      );
      return categorySpending.length === 0;
    }
    
    case "income_received": {
      const incomeReceived = todayTransactions.some(
        t => t.type === "income" && parseFloat(t.amount) >= condition.minAmount
      );
      return incomeReceived;
    }
    
    default:
      return false;
  }
}
