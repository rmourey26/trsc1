import type { UserStats, Transaction, SavingsGoal } from "@shared/schema";
import type { InsertNudge } from "@shared/schema";

export interface NudgeContext {
  userId: string;
  userStats?: UserStats;
  recentTransactions?: Transaction[];
  goals?: SavingsGoal[];
  currentBalance?: number;
}

export function generateSmartNudges(context: NudgeContext): Omit<InsertNudge, "userId">[] {
  const nudges: Omit<InsertNudge, "userId">[] = [];
  const now = new Date();
  
  // 1. Streak reminder nudge
  if (context.userStats && context.userStats.currentStreak > 0) {
    const lastCheckIn = context.userStats.lastCheckIn ? new Date(context.userStats.lastCheckIn) : null;
    if (lastCheckIn) {
      const hoursSince = (now.getTime() - lastCheckIn.getTime()) / (1000 * 60 * 60);
      if (hoursSince > 20 && hoursSince < 24) {
        nudges.push({
          nudgeType: "streak_reminder",
          title: `${context.userStats.currentStreak} day streak!`,
          message: `Don't break your ${context.userStats.currentStreak}-day streak. Check in today to keep it going!`,
          priority: "high",
          payload: { streak: context.userStats.currentStreak },
          status: "pending",
          sendAt: new Date(now.getTime() + 2 * 60 * 60 * 1000), // 2 hours from now
        });
      }
    }
  }
  
  // 2. FlowScore drop nudge
  if (context.userStats && context.userStats.flowScore < 60) {
    nudges.push({
      nudgeType: "score_drop",
      title: "Your FlowScore needs attention",
      message: `Your FlowScore is ${context.userStats.flowScore}/100. Review your spending to improve it.`,
      priority: "medium",
      payload: { score: context.userStats.flowScore },
      status: "pending",
      sendAt: new Date(now.getTime() + 24 * 60 * 60 * 1000), // Tomorrow
    });
  }
  
  // 3. Saving opportunity nudge
  if (context.currentBalance && context.currentBalance > 1000) {
    const suggestedAmount = Math.floor(context.currentBalance * 0.05);
    nudges.push({
      nudgeType: "saving_opportunity",
      title: "Great balance! Time to save?",
      message: `You have $${context.currentBalance.toFixed(2)}. Consider moving $${suggestedAmount} to savings.`,
      priority: "low",
      payload: { amount: suggestedAmount, balance: context.currentBalance },
      status: "pending",
      sendAt: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000), // 3 days from now
    });
  }
  
  // 4. Goal progress nudge
  if (context.goals && context.goals.length > 0) {
    const activeGoal = context.goals[0];
    const progress = (parseFloat(activeGoal.currentAmount) / parseFloat(activeGoal.targetAmount)) * 100;
    
    if (progress > 0 && progress < 100) {
      nudges.push({
        nudgeType: "forecast_risk",
        title: `${activeGoal.name} is ${Math.floor(progress)}% complete!`,
        message: `Keep going! You're making great progress on ${activeGoal.name}.`,
        priority: "low",
        payload: { goalId: activeGoal.id, progress },
        status: "pending",
        sendAt: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000), // 1 week from now
      });
    }
  }
  
  return nudges;
}

export function shouldSendNudge(lastNudgeSent: Date | null, nudgeFrequency: string = "daily"): boolean {
  if (!lastNudgeSent) return true;
  
  const hoursSince = (Date.now() - new Date(lastNudgeSent).getTime()) / (1000 * 60 * 60);
  
  switch (nudgeFrequency) {
    case "realtime":
      return hoursSince > 1;
    case "daily":
      return hoursSince > 24;
    case "weekly":
      return hoursSince > 168;
    default:
      return hoursSince > 24;
  }
}
