/**
 * Production Environment Configuration
 * 
 * Centralizes environment-specific configuration to make production deployment safer.
 */

export interface AppConfig {
  environment: 'development' | 'production';
  plaid: {
    clientId: string;
    secret: string;
    env: 'sandbox' | 'development' | 'production';
  };
  stripe: {
    secretKey: string;
    publicKey: string;
  };
  openai: {
    apiKey: string;
    baseUrl?: string;
  };
  database: {
    url: string;
  };
  session: {
    secret: string;
  };
  encryption: {
    key: string;
  };
  rateLimit: {
    enabled: boolean;
    windowMs: number;
    maxRequests: number;
  };
}

/**
 * Load and validate configuration from environment variables
 */
export function loadConfig(): AppConfig {
  const nodeEnv = process.env.NODE_ENV || 'development';
  const isProduction = nodeEnv === 'production';

  // Validate required secrets (needed for basic operation)
  const requiredSecrets = [
    'DATABASE_URL',
    'SESSION_SECRET',
    'ENCRYPTION_KEY',
  ];

  const missing = requiredSecrets.filter(key => !process.env[key]);
  if (missing.length > 0) {
    throw new Error(`Missing required environment variables: ${missing.join(', ')}`);
  }

  // In production, warn about missing optional integrations but don't fail
  // This allows the app to start and display proper health check status
  if (isProduction) {
    const optionalSecrets = ['PLAID_CLIENT_ID', 'PLAID_SECRET', 'STRIPE_SECRET_KEY', 'AI_INTEGRATIONS_OPENAI_API_KEY'];
    const missingOptional = optionalSecrets.filter(key => !process.env[key]);
    if (missingOptional.length > 0) {
      console.warn(`[CONFIG] Missing optional integrations in production: ${missingOptional.join(', ')}`);
    }
  }

  // Determine Plaid environment
  let plaidEnv: 'sandbox' | 'development' | 'production' = 'sandbox';
  if (isProduction) {
    plaidEnv = process.env.PLAID_ENV === 'production' ? 'production' : 'development';
  }

  return {
    environment: isProduction ? 'production' : 'development',
    
    plaid: {
      clientId: process.env.PLAID_CLIENT_ID || '',
      secret: process.env.PLAID_SECRET || '',
      env: plaidEnv,
    },
    
    stripe: {
      secretKey: isProduction 
        ? (process.env.STRIPE_SECRET_KEY || '')
        : (process.env.TESTING_STRIPE_SECRET_KEY || process.env.STRIPE_SECRET_KEY || ''),
      publicKey: isProduction
        ? (process.env.VITE_STRIPE_PUBLIC_KEY || '')
        : (process.env.TESTING_VITE_STRIPE_PUBLIC_KEY || process.env.VITE_STRIPE_PUBLIC_KEY || ''),
    },
    
    openai: {
      apiKey: process.env.AI_INTEGRATIONS_OPENAI_API_KEY || '',
      baseUrl: process.env.AI_INTEGRATIONS_OPENAI_BASE_URL,
    },
    
    database: {
      url: process.env.DATABASE_URL || '',
    },
    
    session: {
      secret: process.env.SESSION_SECRET || '',
    },
    
    encryption: {
      key: process.env.ENCRYPTION_KEY || '',
    },
    
    rateLimit: {
      enabled: isProduction,
      windowMs: 15 * 60 * 1000, // 15 minutes
      maxRequests: isProduction ? 100 : 1000, // Stricter in production
    },
  };
}

/**
 * Get current configuration
 */
export const config = loadConfig();

/**
 * Check if running in production
 */
export const isProduction = config.environment === 'production';

/**
 * Check if all required integrations are configured
 */
export function checkIntegrations(): { ready: boolean; missing: string[] } {
  const missing: string[] = [];

  if (!config.plaid.clientId || !config.plaid.secret) {
    missing.push('Plaid');
  }

  if (!config.stripe.secretKey) {
    missing.push('Stripe');
  }

  if (!config.openai.apiKey) {
    missing.push('OpenAI');
  }

  return {
    ready: missing.length === 0,
    missing,
  };
}
