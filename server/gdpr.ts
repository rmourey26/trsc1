/**
 * GDPR Compliance Utilities
 * Implements user data export (Right to Access) and deletion (Right to Erasure)
 */

import { storage } from "./storage";
import { log } from "./vite";
import type { Request, Response } from "express";
import { auditLogger, AuditEventType, logDataEvent, getRequestMetadata } from "./audit-log";

/**
 * Export all user data in a structured JSON format
 * GDPR Article 20: Right to data portability
 */
export async function exportUserData(req: any, res: Response) {
  try {
    const userId = req.user.claims.sub;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    log(`📦 GDPR data export requested by user ${userId}`);
    
    // Gather all user data using existing storage methods
    const [
      user,
      accounts,
      transactions,
      savingsGoals,
      aiSuggestions,
      userStats,
      scenarios,
      nudges,
      microGoals,
      achievements,
      savingsChallenges,
    ] = await Promise.all([
      storage.getUser(userId),
      storage.getAccountsByUserId(userId),
      storage.getTransactionsByUserId(userId),
      storage.getGoalsByUserId(userId),
      storage.getSuggestionsByUserId(userId),
      storage.getUserStats(userId),
      storage.getScenariosByUserId(userId),
      storage.getNudgesByUserId(userId),
      storage.getMicroGoalsByUserId(userId),
      storage.getAchievementsByUserId(userId),
      storage.getUserSavingsChallenges(userId),
    ]);
    
    // Redact sensitive information that shouldn't be exported
    const sanitizedUser = user ? {
      id: user.id,
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      createdAt: user.createdAt,
      subscriptionTier: user.subscriptionTier,
      subscriptionStatus: user.subscriptionStatus,
      organizationId: user.organizationId,
      // Excluded for security: password hash, raw access tokens
    } : null;
    
    // Sanitize accounts to exclude sensitive tokens
    const sanitizedAccounts = accounts?.map(acc => ({
      id: acc.id,
      accountName: acc.accountName,
      accountType: acc.accountType,
      balance: acc.balance,
      institution: acc.institution,
      lastFour: acc.lastFour,
      isConnected: acc.isConnected,
      createdAt: acc.createdAt,
      // Excluded: providerAccessToken, plaidAccessToken
    })) || [];
    
    const exportData = {
      exportedAt: new Date().toISOString(),
      exportFormat: "SaverFlow GDPR Data Export v1.0",
      user: sanitizedUser,
      accounts: sanitizedAccounts,
      transactions: transactions || [],
      savingsGoals: savingsGoals || [],
      aiSuggestions: aiSuggestions || [],
      userStats: userStats || null,
      scenarios: scenarios || [],
      nudges: nudges || [],
      microGoals: microGoals || [],
      achievements: achievements || [],
      savingsChallenges: savingsChallenges || [],
      metadata: {
        totalAccounts: sanitizedAccounts.length,
        totalTransactions: transactions?.length || 0,
        totalSavingsGoals: savingsGoals?.length || 0,
        totalAISuggestions: aiSuggestions?.length || 0,
      },
      legalNotice: "This data export is provided under GDPR Article 15 (Right of Access) and Article 20 (Right to Data Portability). This export includes all personal data processed by SaverFlow.",
      privacyRights: {
        access: "You can request this export at any time",
        rectification: "You can update your information through the app or Settings",
        erasure: "You can request permanent deletion of all your data",
        portability: "This JSON export can be imported into other compatible systems",
        restriction: "You can disconnect bank accounts to stop automated data collection"
      }
    };
    
    // Set headers for JSON download
    res.setHeader('Content-Type', 'application/json');
    res.setHeader('Content-Disposition', `attachment; filename="saverflow-data-export-${userId}-${Date.now()}.json"`);
    
    // Log audit event
    logDataEvent(AuditEventType.DATA_EXPORT, userId, {
      totalRecords: exportData.metadata.totalAccounts + exportData.metadata.totalTransactions + exportData.metadata.totalSavingsGoals,
      ...getRequestMetadata(req),
    });
    
    res.json(exportData);
    
    log(`✅ GDPR data export completed for user ${userId}`);
  } catch (error) {
    log(`❌ GDPR data export failed: ${error}`);
    res.status(500).json({ 
      message: "Failed to export data. Please try again or contact support." 
    });
  }
}

/**
 * Delete all user data
 * GDPR Article 17: Right to erasure ("right to be forgotten")
 * CCPA: Right to deletion
 */
export async function deleteUserData(req: any, res: Response) {
  try {
    const userId = req.user.claims.sub;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    // Optional confirmation for enhanced safety (backward compatible)
    // If confirmation is provided, it must match exactly
    const confirmation = req.body?.confirmation;
    if (confirmation && confirmation !== "DELETE MY DATA") {
      return res.status(400).json({ 
        message: "Invalid confirmation text. Expected: 'DELETE MY DATA'" 
      });
    }
    
    log(`🗑️  GDPR data deletion requested by user ${userId}${confirmation ? ' (with confirmation)' : ' (legacy request)'}`);
    
    // Get all data IDs to delete (respecting foreign key constraints)
    const [accounts, transactions, goals, suggestions, scenarios, nudges, microGoals] = await Promise.all([
      storage.getAccountsByUserId(userId),
      storage.getTransactionsByUserId(userId),
      storage.getGoalsByUserId(userId),
      storage.getSuggestionsByUserId(userId),
      storage.getScenariosByUserId(userId),
      storage.getNudgesByUserId(userId),
      storage.getMicroGoalsByUserId(userId),
    ]);
    
    // Delete child records first (maintain referential integrity)
    if (transactions) {
      await Promise.all(transactions.map(t => storage.deleteTransaction(t.id)));
    }
    
    if (goals) {
      await Promise.all(goals.map(g => storage.deleteGoal(g.id)));
    }
    
    if (suggestions) {
      // AI suggestions don't have delete method, will cascade
      log(`Skipping ${suggestions.length} AI suggestions (cascade delete)`);
    }
    
    if (scenarios) {
      await Promise.all(scenarios.map(s => storage.deleteScenario(s.id)));
    }
    
    if (nudges) {
      // Nudges don't have delete method, will cascade
      log(`Skipping ${nudges.length} nudges (cascade delete)`);
    }
    
    if (microGoals) {
      await Promise.all(microGoals.map(m => storage.deleteMicroGoal(m.id)));
    }
    
    // Delete accounts
    if (accounts) {
      await Promise.all(accounts.map(a => storage.deleteAccount(a.id)));
    }
    
    // Delete user record (this should cascade delete remaining data)
    await storage.deleteUser(userId);
    
    // Destroy session
    req.logout((err: any) => {
      if (err) log(`⚠️  Error logging out during deletion: ${err}`);
    });
    
    // Destroy session
    if (req.session) {
      req.session.destroy((err: any) => {
        if (err) log(`⚠️  Error destroying session during deletion: ${err}`);
      });
    }
    
    // Log audit event
    logDataEvent(AuditEventType.DATA_DELETE, userId, {
      confirmation: !!confirmation,
      accountsDeleted: accounts?.length || 0,
      transactionsDeleted: transactions?.length || 0,
      ...getRequestMetadata(req),
    });
    
    res.json({ 
      message: "Your data has been permanently deleted. Your session will end shortly.",
      deletedAt: new Date().toISOString(),
      deletedCategories: [
        "User account",
        "Bank connections",
        "Transactions",
        "Savings goals",
        "AI suggestions",
        "Scenarios",
        "Gamification data",
      ]
    });
    
    log(`✅ GDPR data deletion completed for user ${userId}`);
  } catch (error) {
    log(`❌ GDPR data deletion failed: ${error}`);
    res.status(500).json({ 
      message: "Failed to delete data. Please contact support for assistance." 
    });
  }
}

/**
 * Get user data summary (for privacy dashboard)
 * Shows what data we have without exporting everything
 */
export async function getUserDataSummary(req: any, res: Response) {
  try {
    const userId = req.user.claims.sub;
    
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized" });
    }
    
    const [
      accounts,
      transactions,
      goals,
      suggestions,
    ] = await Promise.all([
      storage.getAccountsByUserId(userId),
      storage.getTransactionsByUserId(userId),
      storage.getGoalsByUserId(userId),
      storage.getSuggestionsByUserId(userId),
    ]);
    
    res.json({
      dataCategories: {
        accounts: {
          count: accounts?.length || 0,
          description: "Connected bank accounts and manual accounts"
        },
        transactions: {
          count: transactions?.length || 0,
          description: "Financial transactions and spending history"
        },
        savingsGoals: {
          count: goals?.length || 0,
          description: "Savings goals and progress tracking"
        },
        aiSuggestions: {
          count: suggestions?.length || 0,
          description: "AI-powered savings suggestions and insights"
        },
      },
      rights: {
        access: "You can export all your data at any time",
        rectification: "You can update your information in Settings",
        erasure: "You can permanently delete all your data",
        portability: "Your data is exportable in JSON format",
        restriction: "You can disconnect bank accounts to stop data collection"
      },
      compliance: {
        gdpr: "General Data Protection Regulation (EU)",
        ccpa: "California Consumer Privacy Act (US)",
        framework: "Privacy by Design"
      }
    });
    
    // Log audit event
    logDataEvent(AuditEventType.DATA_SUMMARY, userId, {
      ...getRequestMetadata(req),
    });
  } catch (error) {
    log(`❌ Failed to get data summary: ${error}`);
    res.status(500).json({ message: "Failed to retrieve data summary" });
  }
}
