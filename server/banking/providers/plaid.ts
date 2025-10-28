/**
 * Plaid Banking Provider
 * 
 * Real banking integration using Plaid API for US/Canada accounts.
 * Transforms Plaid-specific data structures into canonical formats.
 */

import { Configuration, PlaidApi, PlaidEnvironments, Products, CountryCode } from 'plaid';
import type { BankingProvider } from './base';
import type { 
  CanonicalAccount, 
  CanonicalTransaction, 
  TokenResponse, 
  QueryOptions,
  BankInstitution
} from '../models';

interface PlaidConfig {
  clientId: string;
  secret: string;
  env: 'sandbox' | 'development' | 'production';
}

export class PlaidProvider implements BankingProvider {
  readonly name = 'plaid';
  readonly displayName = 'Plaid';
  
  private client: PlaidApi;
  private config: PlaidConfig;
  
  constructor(config: PlaidConfig) {
    this.config = config;
    
    const configuration = new Configuration({
      basePath: PlaidEnvironments[config.env],
      baseOptions: {
        headers: {
          'PLAID-CLIENT-ID': config.clientId,
          'PLAID-SECRET': config.secret,
        },
      },
    });
    
    this.client = new PlaidApi(configuration);
    console.log(`[PlaidProvider] Initialized in ${config.env} environment`);
  }
  
  // ============ AUTHENTICATION ============
  
  getAuthUrl(redirectUri: string, state?: string): string {
    // Plaid uses Link instead of OAuth URLs
    // This would typically return a link_token instead
    // For now, return a placeholder that frontend can handle
    return `/plaid-link?redirect_uri=${encodeURIComponent(redirectUri)}${state ? `&state=${state}` : ''}`;
  }
  
  async exchangeToken(publicToken: string): Promise<TokenResponse> {
    try {
      const response = await this.client.itemPublicTokenExchange({
        public_token: publicToken,
      });
      
      // In Plaid, access tokens don't expire but can be rotated
      const expiresAt = new Date();
      expiresAt.setFullYear(expiresAt.getFullYear() + 10); // Effectively never expires
      
      return {
        accessToken: response.data.access_token,
        expiresAt,
        itemId: response.data.item_id,
      };
    } catch (error: any) {
      const errorDetail = error.response?.data ? JSON.stringify(error.response.data) : error.message || String(error);
      console.error('[PlaidProvider] Token exchange error:', errorDetail);
      throw new Error(`Failed to exchange Plaid public token: ${errorDetail}`);
    }
  }
  
  async refreshAccessToken(refreshToken: string): Promise<TokenResponse> {
    // Plaid access tokens don't expire, so this is a no-op
    // In production, you might want to rotate tokens periodically
    throw new Error('Plaid access tokens do not require refresh');
  }
  
  /**
   * Create a Link token for frontend initialization
   * This is Plaid-specific and not part of the base interface
   */
  async createLinkToken(userId: string, redirectUri?: string): Promise<string> {
    try {
      const response = await this.client.linkTokenCreate({
        user: { client_user_id: userId },
        client_name: 'SaverFlow',
        products: [Products.Auth, Products.Transactions],
        country_codes: [CountryCode.Us, CountryCode.Ca],
        language: 'en',
        ...(redirectUri && { redirect_uri: redirectUri }),
      });
      
      return response.data.link_token;
    } catch (error: any) {
      const errorDetail = error.response?.data ? JSON.stringify(error.response.data) : error.message || String(error);
      console.error('[PlaidProvider] Link token creation error:', errorDetail);
      throw new Error(`Failed to create Plaid link token: ${errorDetail}`);
    }
  }
  
  // ============ DATA RETRIEVAL ============
  
  async getAccounts(accessToken: string): Promise<CanonicalAccount[]> {
    try {
      const response = await this.client.accountsGet({
        access_token: accessToken,
      });
      
      // Fetch institution metadata to get friendly name
      const institutionId = response.data.item.institution_id;
      let institutionName = 'Unknown';
      
      if (institutionId) {
        try {
          const instResponse = await this.client.institutionsGetById({
            institution_id: institutionId,
            country_codes: [CountryCode.Us, CountryCode.Ca],
          });
          institutionName = instResponse.data.institution.name;
        } catch (instError: any) {
          console.error('[PlaidProvider] Failed to fetch institution name:', instError.response?.data || instError);
          // Fallback to institution ID if fetch fails
          institutionName = institutionId;
        }
      }
      
      return response.data.accounts.map(account => {
        // Map Plaid account types to canonical types
        let accountType: 'checking' | 'savings' | 'credit' = 'checking';
        if (account.type === 'depository') {
          accountType = account.subtype === 'savings' ? 'savings' : 'checking';
        } else if (account.type === 'credit') {
          accountType = 'credit';
        }
        
        return {
          id: account.account_id,
          name: account.name,
          type: accountType,
          balance: account.balances.current?.toString() || '0',
          currency: account.balances.iso_currency_code || 'USD',
          lastFour: account.mask || '0000',
          institution: institutionName,
          institutionId: institutionId || 'unknown',
        };
      });
    } catch (error: any) {
      const errorDetail = error.response?.data ? JSON.stringify(error.response.data) : error.message || String(error);
      console.error('[PlaidProvider] Get accounts error:', errorDetail);
      throw new Error(`Failed to fetch Plaid accounts: ${errorDetail}`);
    }
  }
  
  async getTransactions(
    accessToken: string,
    accountId: string,
    options?: QueryOptions
  ): Promise<CanonicalTransaction[]> {
    try {
      // Default to last 30 days if no date range provided
      const endDate = options?.endDate || new Date().toISOString().split('T')[0];
      const startDate = options?.startDate || (() => {
        const date = new Date();
        date.setDate(date.getDate() - 30);
        return date.toISOString().split('T')[0];
      })();
      
      const response = await this.client.transactionsGet({
        access_token: accessToken,
        start_date: startDate,
        end_date: endDate,
        options: {
          account_ids: [accountId],
          count: options?.count || 100,
        },
      });
      
      return response.data.transactions.map(tx => ({
        id: tx.transaction_id,
        date: new Date(tx.date),
        description: tx.name,
        // Keep amounts signed: Plaid uses positive for debits (expenses), negative for credits (income)
        // This preserves the direction for accurate forecasting and balance calculations
        amount: tx.amount.toString(),
        type: tx.amount > 0 ? 'expense' as const : 'income' as const,
        category: tx.category?.[0] || 'uncategorized',
        merchantName: tx.merchant_name || undefined,
        pending: tx.pending,
      }));
    } catch (error: any) {
      const errorDetail = error.response?.data ? JSON.stringify(error.response.data) : error.message || String(error);
      console.error('[PlaidProvider] Get transactions error:', errorDetail);
      throw new Error(`Failed to fetch Plaid transactions: ${errorDetail}`);
    }
  }
  
  async getBalance(accessToken: string, accountId: string): Promise<string> {
    try {
      const response = await this.client.accountsBalanceGet({
        access_token: accessToken,
        options: {
          account_ids: [accountId],
        },
      });
      
      const account = response.data.accounts.find(a => a.account_id === accountId);
      return account?.balances.current?.toString() || '0';
    } catch (error: any) {
      const errorDetail = error.response?.data ? JSON.stringify(error.response.data) : error.message || String(error);
      console.error('[PlaidProvider] Get balance error:', errorDetail);
      throw new Error(`Failed to fetch Plaid balance: ${errorDetail}`);
    }
  }
  
  // ============ METADATA ============
  
  async getInstitutions(): Promise<BankInstitution[]> {
    try {
      // Get popular US institutions
      const response = await this.client.institutionsGet({
        count: 50,
        offset: 0,
        country_codes: [CountryCode.Us],
      });
      
      return response.data.institutions.map(inst => ({
        id: inst.institution_id,
        name: inst.name,
        primaryColor: inst.primary_color || undefined,
        logo: inst.logo || undefined,
      }));
    } catch (error: any) {
      const errorDetail = error.response?.data ? JSON.stringify(error.response.data) : error.message || String(error);
      console.error('[PlaidProvider] Get institutions error:', errorDetail);
      throw new Error(`Failed to fetch Plaid institutions: ${errorDetail}`);
    }
  }
  
  async searchInstitutions(query: string): Promise<BankInstitution[]> {
    try {
      const response = await this.client.institutionsSearch({
        query,
        products: [Products.Auth, Products.Transactions],
        country_codes: [CountryCode.Us, CountryCode.Ca],
      });
      
      return response.data.institutions.map(inst => ({
        id: inst.institution_id,
        name: inst.name,
        primaryColor: inst.primary_color || undefined,
        logo: inst.logo || undefined,
      }));
    } catch (error: any) {
      const errorDetail = error.response?.data ? JSON.stringify(error.response.data) : error.message || String(error);
      console.error('[PlaidProvider] Search institutions error:', errorDetail);
      throw new Error(`Failed to search Plaid institutions: ${errorDetail}`);
    }
  }
}
