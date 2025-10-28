/**
 * Mock Banking Provider
 * 
 * Simulates a real banking API (like Plaid) for development and testing.
 * Generates realistic data and mimics OAuth flows without requiring real credentials.
 */

import type { BankingProvider } from './base';
import type { 
  CanonicalAccount, 
  CanonicalTransaction, 
  TokenResponse, 
  QueryOptions,
  BankInstitution
} from '../models';

interface MockToken {
  token: string;
  userId: string;
  institutionId: string;
  createdAt: Date;
}

export class MockProvider implements BankingProvider {
  readonly name = 'mock';
  readonly displayName = 'Mock Bank Provider';
  
  private tokens: Map<string, MockToken> = new Map();
  private mockInstitutions: BankInstitution[] = [
    { id: 'chase', name: 'Chase Bank', primaryColor: '#117ACA' },
    { id: 'bofa', name: 'Bank of America', primaryColor: '#E31837' },
    { id: 'wells', name: 'Wells Fargo', primaryColor: '#D71E28' },
    { id: 'citi', name: 'Citibank', primaryColor: '#056DAE' },
    { id: 'usbank', name: 'U.S. Bank', primaryColor: '#0C2074' },
  ];
  
  // ============ AUTHENTICATION ============
  
  getAuthUrl(redirectUri: string, state?: string): string {
    const params = new URLSearchParams({
      redirect_uri: redirectUri,
      ...(state && { state }),
    });
    return `/api/banking/mock/auth?${params.toString()}`;
  }
  
  async exchangeToken(code: string): Promise<TokenResponse> {
    // In mock, code contains userId and institutionId
    const [userId, institutionId] = code.split(':');
    
    const token = `mock_access_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000); // 30 days
    
    this.tokens.set(token, {
      token,
      userId,
      institutionId,
      createdAt: new Date(),
    });
    
    return {
      accessToken: token,
      refreshToken: `mock_refresh_${token}`,
      expiresAt,
      itemId: `mock_item_${institutionId}`,
    };
  }
  
  async refreshAccessToken(refreshToken: string): Promise<TokenResponse> {
    const oldToken = refreshToken.replace('mock_refresh_', '');
    const mockToken = this.tokens.get(oldToken);
    
    if (!mockToken) {
      throw new Error('Invalid refresh token');
    }
    
    // Generate new token
    const newToken = `mock_access_${Date.now()}_${Math.random().toString(36).slice(2)}`;
    const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
    
    this.tokens.set(newToken, {
      ...mockToken,
      token: newToken,
    });
    
    return {
      accessToken: newToken,
      refreshToken: `mock_refresh_${newToken}`,
      expiresAt,
      itemId: `mock_item_${mockToken.institutionId}`,
    };
  }
  
  // ============ DATA RETRIEVAL ============
  
  async getAccounts(accessToken: string): Promise<CanonicalAccount[]> {
    const mockToken = this.tokens.get(accessToken);
    
    if (!mockToken) {
      throw new Error('Invalid access token');
    }
    
    const institution = this.mockInstitutions.find(i => i.id === mockToken.institutionId);
    
    // Generate realistic mock accounts
    return [
      {
        id: `${mockToken.institutionId}_checking_001`,
        name: 'Main Checking',
        type: 'checking',
        balance: '2450.75',
        currency: 'USD',
        lastFour: '4321',
        institution: institution?.name || 'Mock Bank',
        institutionId: mockToken.institutionId,
      },
      {
        id: `${mockToken.institutionId}_savings_001`,
        name: 'Emergency Fund',
        type: 'savings',
        balance: '8750.00',
        currency: 'USD',
        lastFour: '5678',
        institution: institution?.name || 'Mock Bank',
        institutionId: mockToken.institutionId,
      },
      {
        id: `${mockToken.institutionId}_credit_001`,
        name: 'Rewards Credit Card',
        type: 'credit',
        balance: '-542.30',
        currency: 'USD',
        lastFour: '9012',
        institution: institution?.name || 'Mock Bank',
        institutionId: mockToken.institutionId,
      },
    ];
  }
  
  async getTransactions(
    accessToken: string,
    accountId: string,
    options?: QueryOptions
  ): Promise<CanonicalTransaction[]> {
    const mockToken = this.tokens.get(accessToken);
    
    if (!mockToken) {
      throw new Error('Invalid access token');
    }
    
    // Generate realistic mock transactions
    const baseTransactions = [
      {
        id: `tx_${accountId}_001`,
        date: new Date('2025-10-27'),
        description: 'Monthly Salary',
        amount: '3200.00',
        type: 'income' as const,
        category: 'Income',
        merchantName: 'Employer Inc',
        pending: false,
      },
      {
        id: `tx_${accountId}_002`,
        date: new Date('2025-10-26'),
        description: 'Rent Payment',
        amount: '1200.00',
        type: 'expense' as const,
        category: 'Housing',
        merchantName: 'Property Management',
        pending: false,
      },
      {
        id: `tx_${accountId}_003`,
        date: new Date('2025-10-25'),
        description: 'Grocery Store',
        amount: '85.50',
        type: 'expense' as const,
        category: 'Groceries',
        merchantName: 'Whole Foods',
        pending: false,
      },
      {
        id: `tx_${accountId}_004`,
        date: new Date('2025-10-24'),
        description: 'Gas Station',
        amount: '45.00',
        type: 'expense' as const,
        category: 'Transportation',
        merchantName: 'Shell',
        pending: false,
      },
      {
        id: `tx_${accountId}_005`,
        date: new Date('2025-10-23'),
        description: 'Coffee Shop',
        amount: '5.75',
        type: 'expense' as const,
        category: 'Dining',
        merchantName: 'Starbucks',
        pending: false,
      },
      {
        id: `tx_${accountId}_006`,
        date: new Date('2025-10-22'),
        description: 'Netflix Subscription',
        amount: '15.99',
        type: 'expense' as const,
        category: 'Entertainment',
        merchantName: 'Netflix',
        pending: false,
      },
      {
        id: `tx_${accountId}_007`,
        date: new Date('2025-10-21'),
        description: 'Electric Bill',
        amount: '120.50',
        type: 'expense' as const,
        category: 'Utilities',
        merchantName: 'Power Company',
        pending: false,
      },
      {
        id: `tx_${accountId}_008`,
        date: new Date('2025-10-28'),
        description: 'Pending - Restaurant',
        amount: '42.30',
        type: 'expense' as const,
        category: 'Dining',
        merchantName: 'Local Restaurant',
        pending: true,
      },
    ];
    
    // Apply date filters if provided
    let filtered = baseTransactions;
    
    if (options?.startDate) {
      const startDate = new Date(options.startDate);
      filtered = filtered.filter(tx => tx.date >= startDate);
    }
    
    if (options?.endDate) {
      const endDate = new Date(options.endDate);
      filtered = filtered.filter(tx => tx.date <= endDate);
    }
    
    if (options?.count) {
      filtered = filtered.slice(0, options.count);
    }
    
    return filtered;
  }
  
  async getBalance(accessToken: string, accountId: string): Promise<string> {
    const accounts = await this.getAccounts(accessToken);
    const account = accounts.find(a => a.id === accountId);
    
    if (!account) {
      throw new Error('Account not found');
    }
    
    return account.balance;
  }
  
  // ============ METADATA ============
  
  async getInstitutions(): Promise<BankInstitution[]> {
    return this.mockInstitutions;
  }
  
  async searchInstitutions(query: string): Promise<BankInstitution[]> {
    const lowerQuery = query.toLowerCase();
    return this.mockInstitutions.filter(inst =>
      inst.name.toLowerCase().includes(lowerQuery)
    );
  }
}
