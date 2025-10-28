/**
 * Base Banking Provider Interface
 * 
 * All banking providers (Plaid, Tink, Finicity, Mock, etc.) must implement this interface.
 * This ensures a consistent API regardless of which provider we're using.
 */

import type { 
  CanonicalAccount, 
  CanonicalTransaction, 
  TokenResponse, 
  QueryOptions,
  BankInstitution
} from '../models';

export interface BankingProvider {
  /** Provider name (e.g., "plaid", "tink", "mock") */
  readonly name: string;
  
  /** Display name for UI (e.g., "Plaid", "Tink") */
  readonly displayName: string;
  
  // ============ AUTHENTICATION ============
  
  /**
   * Generate OAuth URL for user to link their bank account
   * @param redirectUri - Where provider should redirect after auth
   * @param state - Optional state for CSRF protection
   */
  getAuthUrl(redirectUri: string, state?: string): string;
  
  /**
   * Exchange authorization code for access token
   * @param code - Authorization code from OAuth callback
   */
  exchangeToken(code: string): Promise<TokenResponse>;
  
  /**
   * Refresh an expired access token
   * @param refreshToken - The refresh token
   */
  refreshAccessToken(refreshToken: string): Promise<TokenResponse>;
  
  // ============ DATA RETRIEVAL ============
  
  /**
   * Get all accounts for a user
   * @param accessToken - User's access token
   */
  getAccounts(accessToken: string): Promise<CanonicalAccount[]>;
  
  /**
   * Get transactions for a specific account
   * @param accessToken - User's access token
   * @param accountId - Provider-specific account ID
   * @param options - Optional query filters
   */
  getTransactions(
    accessToken: string,
    accountId: string,
    options?: QueryOptions
  ): Promise<CanonicalTransaction[]>;
  
  /**
   * Get current balance for an account
   * @param accessToken - User's access token
   * @param accountId - Provider-specific account ID
   */
  getBalance(accessToken: string, accountId: string): Promise<string>;
  
  // ============ METADATA ============
  
  /**
   * Get list of supported institutions
   */
  getInstitutions(): Promise<BankInstitution[]>;
  
  /**
   * Search institutions by name
   */
  searchInstitutions(query: string): Promise<BankInstitution[]>;
}
