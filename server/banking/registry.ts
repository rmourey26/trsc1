/**
 * Provider Registry
 * 
 * Factory pattern for managing multiple banking providers.
 * Allows dynamic selection of provider based on institution, region, or user preference.
 */

import type { BankingProvider } from './providers/base';

export class ProviderRegistry {
  private providers = new Map<string, BankingProvider>();
  private institutionProviderMap = new Map<string, string>();
  
  /**
   * Register a new banking provider
   */
  register(provider: BankingProvider): void {
    this.providers.set(provider.name, provider);
    console.log(`[ProviderRegistry] Registered provider: ${provider.displayName}`);
  }
  
  /**
   * Get a specific provider by name
   */
  getProvider(name: string): BankingProvider {
    const provider = this.providers.get(name);
    
    if (!provider) {
      throw new Error(`Provider '${name}' not found. Available providers: ${Array.from(this.providers.keys()).join(', ')}`);
    }
    
    return provider;
  }
  
  /**
   * Get all registered providers
   */
  getAllProviders(): BankingProvider[] {
    return Array.from(this.providers.values());
  }
  
  /**
   * Map an institution to a specific provider
   * This allows routing different banks to different providers
   * 
   * Example:
   *   mapInstitution('chase', 'plaid')
   *   mapInstitution('hsbc_uk', 'tink')
   */
  mapInstitution(institutionId: string, providerName: string): void {
    if (!this.providers.has(providerName)) {
      throw new Error(`Cannot map to non-existent provider: ${providerName}`);
    }
    
    this.institutionProviderMap.set(institutionId, providerName);
  }
  
  /**
   * Get the appropriate provider for a given institution
   * Falls back to default provider if no mapping exists
   */
  getProviderForInstitution(institutionId: string, defaultProvider = 'mock'): BankingProvider {
    const providerName = this.institutionProviderMap.get(institutionId) || defaultProvider;
    return this.getProvider(providerName);
  }
  
  /**
   * Check if a provider is registered
   */
  hasProvider(name: string): boolean {
    return this.providers.has(name);
  }
  
  /**
   * Get list of all registered provider names
   */
  getProviderNames(): string[] {
    return Array.from(this.providers.keys());
  }
}
