import { storage } from "./storage";
import { checkMicroGoalTrigger } from "./utils/microgoals";
import { calculateLevel } from "./utils/level-progression";
import type { MicroGoal } from "@shared/schema";

const JOBS_ENABLED = process.env.AUTOMATION_JOBS_ENABLED !== 'false'; // Default to true
const CHECK_INTERVAL = 5 * 60 * 1000; // 5 minutes

/**
 * Scheduled job to check and execute MicroGoal triggers
 * Runs every 5 minutes to check if any MicroGoals should be triggered
 */
async function runMicroGoalTriggerCheck() {
  if (!JOBS_ENABLED) return;
  
  try {
    console.log('[Scheduler] Running MicroGoal trigger check...');
    
    // Get all users with active MicroGoals
    const allUsers = await storage.getAllUsers();
    
    for (const user of allUsers) {
      try {
        const microGoals = await storage.getMicroGoalsByUserId(user.id);
        const activeMicroGoals = microGoals.filter(mg => mg.isActive);
        
        if (activeMicroGoals.length === 0) continue;
        
        // Get user's transactions
        const transactions = await storage.getTransactionsByUserId(user.id);
        
        // Get today's transactions
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayTransactions = transactions.filter(t => {
          const txDate = new Date(t.date);
          txDate.setHours(0, 0, 0, 0);
          return txDate.getTime() === today.getTime();
        });
        
        // Check each MicroGoal
        for (const microGoal of activeMicroGoals) {
          const triggered = checkMicroGoalTrigger(microGoal, todayTransactions, transactions);
          
          if (triggered) {
            await executeMicroGoal(microGoal, user.id);
          }
        }
      } catch (error) {
        console.error(`[Scheduler] Error checking MicroGoals for user ${user.id}:`, error);
      }
    }
    
    console.log('[Scheduler] MicroGoal trigger check completed');
  } catch (error) {
    console.error('[Scheduler] Fatal error in MicroGoal trigger check:', error);
  }
}

/**
 * Execute a triggered MicroGoal by transferring funds and updating stats
 */
async function executeMicroGoal(microGoal: MicroGoal, userId: string) {
  try {
    console.log(`[Scheduler] Executing MicroGoal "${microGoal.name}" for user ${userId}`);
    
    const saveAmount = parseFloat(microGoal.saveAmount);
    const newTotalSaved = parseFloat(microGoal.totalSaved) + saveAmount;
    const newTimesTriggered = microGoal.timesTriggered + 1;
    
    // Update MicroGoal stats
    const progressEntry = {
      date: new Date().toISOString(),
      amount: saveAmount,
    };
    
    const updatedHistory = [
      ...(Array.isArray(microGoal.progressHistory) ? microGoal.progressHistory : []),
      progressEntry,
    ];
    
    await storage.updateMicroGoal(microGoal.id, {
      totalSaved: newTotalSaved.toString(),
      timesTriggered: newTimesTriggered,
      progressHistory: updatedHistory,
    });
    
    // Award points for triggered MicroGoal (25 points per trigger)
    const stats = await storage.getUserStats(userId);
    if (stats) {
      const pointsToAdd = 25;
      const newTotalPoints = stats.totalPointsEarned + pointsToAdd;
      const newLevelInfo = calculateLevel(newTotalPoints);
      
      await storage.updateUserStats(userId, {
        totalPointsEarned: newTotalPoints,
        level: newLevelInfo.level,
      });
      console.log(`[Scheduler] Awarded 25 points for MicroGoal trigger (now at level ${newLevelInfo.level})`);
    }
    
    // Create an in-app notification/nudge
    await storage.createNudge({
      userId,
      nudgeType: 'microgoal_triggered',
      title: `${microGoal.name} activated!`,
      message: `Great job! You saved $${saveAmount.toFixed(2)} automatically. You've saved $${newTotalSaved.toFixed(2)} total with this MicroGoal.`,
      priority: 'medium',
      payload: {
        microGoalId: microGoal.id,
        amount: saveAmount,
        totalSaved: newTotalSaved,
      },
      status: 'pending',
      sendAt: new Date(),
    });
    
    console.log(`[Scheduler] MicroGoal "${microGoal.name}" executed successfully`);
  } catch (error) {
    console.error(`[Scheduler] Error executing MicroGoal ${microGoal.id}:`, error);
  }
}

/**
 * Scheduled job to deliver pending nudges
 * Checks for nudges with sendAt <= now and marks them as sent
 */
async function runNudgeDelivery() {
  if (!JOBS_ENABLED) return;
  
  try {
    console.log('[Scheduler] Running nudge delivery...');
    
    const allUsers = await storage.getAllUsers();
    
    for (const user of allUsers) {
      try {
        const nudges = await storage.getNudgesByUserId(user.id);
        const pendingNudges = nudges.filter(
          n => n.status === 'pending' && new Date(n.sendAt) <= new Date()
        );
        
        for (const nudge of pendingNudges) {
          // Mark as sent
          await storage.updateNudgeStatus(nudge.id, 'sent');
          
          console.log(`[Scheduler] Delivered nudge "${nudge.title}" to user ${user.id}`);
        }
        
        if (pendingNudges.length > 0) {
          console.log(`[Scheduler] Delivered ${pendingNudges.length} nudges to user ${user.id}`);
        }
      } catch (error) {
        console.error(`[Scheduler] Error delivering nudges for user ${user.id}:`, error);
      }
    }
    
    console.log('[Scheduler] Nudge delivery completed');
  } catch (error) {
    console.error('[Scheduler] Fatal error in nudge delivery:', error);
  }
}

/**
 * Scheduled job to check for shortage alerts and notify users
 */
async function runShortageAlertCheck() {
  if (!JOBS_ENABLED) return;
  
  try {
    console.log('[Scheduler] Running shortage alert check...');
    
    const allUsers = await storage.getAllUsers();
    
    for (const user of allUsers) {
      try {
        const alerts = await storage.getShortageAlerts(user.id);
        const activeAlerts = alerts.filter((a: any) => a.status === 'active');
        
        // Check if any alerts are for upcoming dates (within next 3 days)
        const now = new Date();
        const threeDaysFromNow = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
        
        for (const alert of activeAlerts) {
          const alertDate = new Date(alert.alertDate);
          
          if (alertDate <= threeDaysFromNow && alertDate >= now) {
            // Create urgent nudge for shortage alert
            const existingNudges = await storage.getNudgesByUserId(user.id);
            const hasAlertNudge = existingNudges.some(
              n => n.nudgeType === 'shortage_alert' && 
                   n.payload && 
                   typeof n.payload === 'object' &&
                   'alertId' in n.payload &&
                   n.payload.alertId === alert.id
            );
            
            if (!hasAlertNudge) {
              await storage.createNudge({
                userId: user.id,
                nudgeType: 'shortage_alert',
                title: '⚠️ Potential Shortage Alert',
                message: alert.reason,
                priority: 'urgent',
                payload: {
                  alertId: alert.id,
                  shortfall: parseFloat(alert.projectedShortfall),
                  alertDate: alert.alertDate.toISOString(),
                },
                status: 'sent',
                sendAt: new Date(),
              });
              
              console.log(`[Scheduler] Created shortage alert nudge for user ${user.id}`);
            }
          }
        }
      } catch (error) {
        console.error(`[Scheduler] Error checking shortage alerts for user ${user.id}:`, error);
      }
    }
    
    console.log('[Scheduler] Shortage alert check completed');
  } catch (error) {
    console.error('[Scheduler] Fatal error in shortage alert check:', error);
  }
}

/**
 * Initialize all scheduled jobs
 */
export async function initializeScheduler() {
  if (!JOBS_ENABLED) {
    console.log('[Scheduler] Automation jobs disabled (set AUTOMATION_JOBS_ENABLED=true to enable)');
    return;
  }
  
  // Test database connectivity before starting scheduler
  try {
    console.log('[Scheduler] Testing database connectivity...');
    await storage.getAllUsers();
    console.log('[Scheduler] Database connection successful');
  } catch (error) {
    console.error('[Scheduler] Database connection failed - scheduler will not start:', error);
    console.error('[Scheduler] Please provision database or fix connection before enabling scheduler');
    return;
  }
  
  console.log('[Scheduler] Initializing automation jobs...');
  
  // Run MicroGoal trigger check every 5 minutes
  setInterval(runMicroGoalTriggerCheck, CHECK_INTERVAL);
  
  // Run nudge delivery every 5 minutes
  setInterval(runNudgeDelivery, CHECK_INTERVAL);
  
  // Run shortage alert check every 5 minutes
  setInterval(runShortageAlertCheck, CHECK_INTERVAL);
  
  // Run initial checks immediately
  setTimeout(() => {
    runMicroGoalTriggerCheck();
    runNudgeDelivery();
    runShortageAlertCheck();
  }, 5000); // Wait 5 seconds for server to fully initialize
  
  console.log('[Scheduler] Automation jobs initialized (checking every 5 minutes)');
}
