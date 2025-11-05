/**
 * GDPR Compliance Utilities
 * Implements user data export (Right to Access) and deletion (Right to Erasure)
 * Includes orchestration with external processors (Stripe, Plaid, OpenAI)
 */

import { storage } from "./storage";
import { log } from "./vite";
import type { Request, Response } from "express";
import { auditLogger, AuditEventType, logDataEvent, getRequestMetadata, AuditSeverity } from "./audit-log";
import Stripe from "stripe";
import { PlaidApi, Configuration, PlaidEnvironments } from "plaid";

// Initialize external service clients
const stripe = process.env.STRIPE_SECRET_KEY
  ? new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: "2025-09-30.clover" })
  : null;

const plaidConfig = new Configuration({
  basePath: process.env.PLAID_ENV === 'production' 
    ? PlaidEnvironments.production 
    : PlaidEnvironments.sandbox,
  baseOptions: {
    headers: {
      'PLAID-CLIENT-ID': process.env.PLAID_CLIENT_ID || '',
      'PLAID-SECRET': process.env.PLAID_SECRET || '',
    },
  },
});
const plaidClient = new PlaidApi(plaidConfig);

/**
 * Helper: Delete user data from Stripe
 * Cancels subscriptions and deletes customer record
 */
async function deleteFromStripe(stripeCustomerId: string | null | undefined, userId: string): Promise<{
  success: boolean;
  service: string;
  action: string;
  error?: string;
}> {
  if (!stripeCustomerId || !stripe) {
    return {
      success: true,
      service: 'Stripe',
      action: 'No customer ID or Stripe not configured',
    };
  }

  try {
    log(`🗑️  Deleting Stripe customer ${stripeCustomerId}`);
    
    // Delete customer (automatically cancels subscriptions)
    await stripe.customers.del(stripeCustomerId);
    
    await auditLogger.log({
      eventType: AuditEventType.DATA_DELETE,
      severity: AuditSeverity.INFO,
      userId,
      details: {
        service: 'Stripe',
        stripeCustomerId,
        action: 'customer_deleted',
      },
      success: true,
    });

    return {
      success: true,
      service: 'Stripe',
      action: 'Customer and subscriptions deleted',
    };
  } catch (error: any) {
    log(`❌ Failed to delete Stripe customer: ${error.message}`);
    
    await auditLogger.log({
      eventType: AuditEventType.DATA_DELETE,
      severity: AuditSeverity.ERROR,
      userId,
      details: {
        service: 'Stripe',
        stripeCustomerId,
        error: error.message,
      },
      success: false,
    });

    return {
      success: false,
      service: 'Stripe',
      action: 'Failed to delete customer',
      error: error.message,
    };
  }
}

/**
 * Helper: Revoke Plaid access tokens
 * Note: Plaid doesn't have a full user deletion API, but we can revoke access
 */
async function deleteFromPlaid(providerAccessToken: string | null | undefined, userId: string): Promise<{
  success: boolean;
  service: string;
  action: string;
  error?: string;
}> {
  if (!providerAccessToken) {
    return {
      success: true,
      service: 'Plaid',
      action: 'No access token to revoke',
    };
  }

  try {
    log(`🗑️  Revoking Plaid access token`);
    
    // Revoke access token (removes SaverFlow's access to user's bank data)
    await plaidClient.itemRemove({
      access_token: providerAccessToken,
    });
    
    await auditLogger.log({
      eventType: AuditEventType.DATA_DELETE,
      severity: AuditSeverity.INFO,
      userId,
      details: {
        service: 'Plaid',
        action: 'access_token_revoked',
      },
      success: true,
    });

    return {
      success: true,
      service: 'Plaid',
      action: 'Access token revoked (bank connection removed)',
    };
  } catch (error: any) {
    log(`❌ Failed to revoke Plaid token: ${error.message}`);
    
    await auditLogger.log({
      eventType: AuditEventType.DATA_DELETE,
      severity: AuditSeverity.ERROR,
      userId,
      details: {
        service: 'Plaid',
        error: error.message,
      },
      success: false,
    });

    return {
      success: false,
      service: 'Plaid',
      action: 'Failed to revoke access token',
      error: error.message,
    };
  }
}

/**
 * Helper: Document OpenAI data handling
 * OpenAI doesn't store user data as we anonymize all requests
 */
function documentOpenAIDeletion(userId: string): {
  success: boolean;
  service: string;
  action: string;
} {
  log(`ℹ️  OpenAI: No personal data stored (all requests anonymized)`);
  
  auditLogger.log({
    eventType: AuditEventType.DATA_DELETE,
    severity: AuditSeverity.INFO,
    userId,
    details: {
      service: 'OpenAI',
      action: 'no_deletion_needed',
      reason: 'All API requests are anonymized, no personal data stored',
    },
    success: true,
  });

  return {
    success: true,
    service: 'OpenAI',
    action: 'No personal data stored (requests are anonymized)',
  };
}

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
    
    // Get user data and accounts for external processor deletion
    const user = await storage.getUser(userId);
    const [accounts, transactions, goals, suggestions, scenarios, nudges, microGoals] = await Promise.all([
      storage.getAccountsByUserId(userId),
      storage.getTransactionsByUserId(userId),
      storage.getGoalsByUserId(userId),
      storage.getSuggestionsByUserId(userId),
      storage.getScenariosByUserId(userId),
      storage.getNudgesByUserId(userId),
      storage.getMicroGoalsByUserId(userId),
    ]);
    
    // STEP 1: Delete from external processors (don't block internal deletion if these fail)
    log(`🌐 Orchestrating deletion with external processors...`);
    
    const externalDeletionResults = await Promise.allSettled([
      // Delete Stripe customer (cancels subscriptions automatically)
      deleteFromStripe(user?.stripeCustomerId, userId),
      
      // Revoke Plaid access tokens for all accounts
      ...(accounts || [])
        .filter(acc => acc.providerAccessToken)
        .map(acc => deleteFromPlaid(acc.providerAccessToken, userId)),
      
      // Document OpenAI (no deletion needed, already anonymized)
      Promise.resolve(documentOpenAIDeletion(userId)),
    ]);
    
    // Log external deletion summary
    const externalResults = externalDeletionResults.map((result, idx) => {
      if (result.status === 'fulfilled') {
        return result.value;
      } else {
        log(`⚠️  External deletion failed for processor ${idx}: ${result.reason}`);
        return {
          success: false,
          service: `Processor ${idx}`,
          action: 'Failed',
          error: result.reason?.message || String(result.reason),
        };
      }
    });
    
    const externalSuccessCount = externalResults.filter(r => r.success).length;
    log(`✅ External processors: ${externalSuccessCount}/${externalResults.length} successful`);
    
    // STEP 2: Delete internal database records (respecting foreign key constraints)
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
      internalData: {
        status: "deleted",
        categories: [
          "User account",
          "Bank connections",
          "Transactions",
          "Savings goals",
          "AI suggestions",
          "Scenarios",
          "Gamification data",
        ],
      },
      externalProcessors: externalResults.map(r => ({
        service: r.service,
        status: r.success ? 'deleted' : 'failed',
        action: r.action,
        error: 'error' in r ? r.error : undefined,
      })),
      summary: {
        totalProcessors: externalResults.length,
        successful: externalSuccessCount,
        failed: externalResults.length - externalSuccessCount,
      },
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
