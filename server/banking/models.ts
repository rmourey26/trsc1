/**
 * Canonical Data Models for Banking Integration
 * 
 * These provider-agnostic models serve as the "common language" across all banking providers.
 * Whether we use Plaid, Tink, Finicity, or Yodlee, all data gets transformed into these canonical formats.
 */

export interface CanonicalAccount {
  id: string;
  name: string;
  type: 'checking' | 'savings' | 'credit';
  balance: string; // Decimal string to avoid floating point issues
  currency: string;
  lastFour: string;
  institution: string;
  institutionId: string;
}

export interface CanonicalTransaction {
  id: string;
  date: Date;
  description: string;
  amount: string; // Decimal string, always positive
  type: 'income' | 'expense';
  category?: string;
  merchantName?: string;
  pending: boolean;
}

export interface TokenResponse {
  accessToken: string;
  refreshToken?: string;
  expiresAt: Date;
  itemId?: string; // Provider-specific account group ID
}

export interface QueryOptions {
  startDate?: string; // YYYY-MM-DD
  endDate?: string; // YYYY-MM-DD
  count?: number;
}

export interface BankInstitution {
  id: string;
  name: string;
  logo?: string;
  primaryColor?: string;
}
