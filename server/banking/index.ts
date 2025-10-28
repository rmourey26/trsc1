/**
 * Banking Module Entry Point
 * 
 * Initializes the banking system with all providers and exports the service.
 */

import { ProviderRegistry } from './registry';
import { BankingService } from './service';
import { MockProvider } from './providers/mock';
import { PlaidProvider } from './providers/plaid';

// Initialize the provider registry
export const providerRegistry = new ProviderRegistry();

// Register the mock provider (always available for development/testing)
providerRegistry.register(new MockProvider());

// Map mock institutions to mock provider
providerRegistry.mapInstitution('chase', 'mock');
providerRegistry.mapInstitution('bofa', 'mock');
providerRegistry.mapInstitution('wells', 'mock');
providerRegistry.mapInstitution('citi', 'mock');
providerRegistry.mapInstitution('usbank', 'mock');

// Register Plaid provider if credentials are available
if (process.env.PLAID_CLIENT_ID && process.env.PLAID_SECRET) {
  const plaidEnv = (process.env.PLAID_ENV?.toLowerCase() || 'sandbox') as 'sandbox' | 'development' | 'production';
  
  providerRegistry.register(new PlaidProvider({
    clientId: process.env.PLAID_CLIENT_ID,
    secret: process.env.PLAID_SECRET,
    env: plaidEnv,
  }));
  
  console.log(`[Banking] Plaid provider registered in ${plaidEnv} mode`);
} else {
  console.log('[Banking] Plaid credentials not found, using mock provider only');
}

// Initialize the unified banking service
export const bankingService = new BankingService(providerRegistry);

console.log('[Banking] Initialized with providers:', providerRegistry.getProviderNames().join(', '));
