/**
 * Unified Banking Service
 * 
 * High-level service that orchestrates banking operations across multiple providers.
 * This is the main entry point for the rest of the application to interact with banking data.
 */

import type { BankingProvider } from './providers/base';
import type { 
  CanonicalAccount, 
  CanonicalTransaction, 
  TokenResponse,
  QueryOptions,
  BankInstitution
} from './models';
import { ProviderRegistry } from './registry';

export class BankingService {
  constructor(private registry: ProviderRegistry) {}
  
  // ============ AUTHENTICATION ============
  
  /**
   * Get OAuth URL for linking a bank account
   */
  getAuthUrl(
    providerName: string,
    redirectUri: string,
    state?: string
  ): string {
    const provider = this.registry.getProvider(providerName);
    return provider.getAuthUrl(redirectUri, state);
  }
  
  /**
   * Exchange authorization code for access token
   */
  async exchangeToken(
    providerName: string,
    code: string
  ): Promise<TokenResponse> {
    const provider = this.registry.getProvider(providerName);
    return provider.exchangeToken(code);
  }
  
  /**
   * Refresh an expired access token
   */
  async refreshToken(
    providerName: string,
    refreshToken: string
  ): Promise<TokenResponse> {
    const provider = this.registry.getProvider(providerName);
    return provider.refreshAccessToken(refreshToken);
  }
  
  // ============ DATA RETRIEVAL ============
  
  /**
   * Get all accounts from a provider
   */
  async getAccounts(
    providerName: string,
    accessToken: string
  ): Promise<CanonicalAccount[]> {
    const provider = this.registry.getProvider(providerName);
    return provider.getAccounts(accessToken);
  }
  
  /**
   * Get transactions for a specific account
   */
  async getTransactions(
    providerName: string,
    accessToken: string,
    accountId: string,
    options?: QueryOptions
  ): Promise<CanonicalTransaction[]> {
    const provider = this.registry.getProvider(providerName);
    return provider.getTransactions(accessToken, accountId, options);
  }
  
  /**
   * Get current balance for an account
   */
  async getBalance(
    providerName: string,
    accessToken: string,
    accountId: string
  ): Promise<string> {
    const provider = this.registry.getProvider(providerName);
    return provider.getBalance(accessToken, accountId);
  }
  
  // ============ INSTITUTION DISCOVERY ============
  
  /**
   * Get all institutions from a provider
   */
  async getInstitutions(providerName: string): Promise<BankInstitution[]> {
    const provider = this.registry.getProvider(providerName);
    return provider.getInstitutions();
  }
  
  /**
   * Search institutions by name
   */
  async searchInstitutions(
    providerName: string,
    query: string
  ): Promise<BankInstitution[]> {
    const provider = this.registry.getProvider(providerName);
    return provider.searchInstitutions(query);
  }
  
  /**
   * Get all institutions from all providers
   */
  async getAllInstitutions(): Promise<BankInstitution[]> {
    const providers = this.registry.getAllProviders();
    const institutionPromises = providers.map(p => p.getInstitutions());
    const institutionArrays = await Promise.all(institutionPromises);
    return institutionArrays.flat();
  }
  
  // ============ PROVIDER INFO ============
  
  /**
   * Get list of available providers
   */
  getAvailableProviders(): string[] {
    return this.registry.getProviderNames();
  }
  
  /**
   * Check if a provider is available
   */
  isProviderAvailable(name: string): boolean {
    return this.registry.hasProvider(name);
  }
}
