# Production Service Activation

This guide covers the manual steps required to activate production services for SaverFlow.

## Overview

SaverFlow currently uses **sandbox/test modes** for:
- 🏦 **Plaid** (Banking connections) - Sandbox mode
- 💳 **Stripe** (Payments) - Test mode

Before launching to real users, you must activate production mode for both services.

## 1. Plaid Production Access

### What is Plaid Production Access?

- **Sandbox Mode** (current): Test credentials only, fake banks, limited to 100 test users
- **Production Mode** (required): Real banks, real user accounts, unlimited users

### Timeline

⏱️ **2-4 weeks** (average 3 weeks)

### Requirements

Before applying:

- [ ] Business registered and verified
- [ ] Privacy policy published
- [ ] Terms of service published
- [ ] App fully functional in sandbox mode
- [ ] Screenshots of app UI prepared
- [ ] Business details ready (address, EIN/tax ID, contact info)

### Step-by-Step Process

#### Step 1: Complete Plaid Application

1. Go to [Plaid Dashboard](https://dashboard.plaid.com)
2. Click **"Request Production Access"**
3. Fill out application:

**Company Information:**
- Legal business name
- Business address
- Tax ID (EIN for US companies)
- Business type (LLC, Corporation, etc.)
- Website URL

**Product Details:**
- Products requesting: `Auth`, `Transactions`
- Use case: Personal financial management
- Expected monthly active users: (your estimate)
- Expected transaction volume: (your estimate)

**Compliance:**
- Privacy policy URL: `https://your-app.com/privacy`
- Terms of service URL: `https://your-app.com/terms`
- Data deletion process: How users can delete their data

**Technical Details:**
- Redirect URIs: `https://your-app.replit.app`
- Webhook URL: `https://your-app.replit.app/api/banking/plaid/webhook`

#### Step 2: Provide App Screenshots

Upload screenshots showing:

1. **Plaid Link integration** - Bank connection flow
2. **Account list** - Display of connected accounts
3. **Transaction history** - User viewing transactions
4. **Data deletion** - How users remove bank connections
5. **Privacy controls** - Where users see data usage

**Tip:** Use sandbox mode to capture these screenshots.

#### Step 3: Verification Process

Plaid will review your application:

1. **Initial Review** (1-3 days)
   - Plaid checks application completeness
   - May request additional information

2. **Security Review** (1-2 weeks)
   - Code review of Plaid implementation
   - Security assessment
   - Compliance verification

3. **Final Approval** (1-3 days)
   - Production credentials issued
   - Access enabled

You'll receive emails at each stage. Respond promptly to speed up the process.

#### Step 4: Switch to Production Keys

Once approved:

1. In [Plaid Dashboard](https://dashboard.plaid.com), go to **Keys**
2. Copy **Production** credentials:
   - Client ID
   - Secret (Production)

3. Update Replit Secrets:
   - `PLAID_CLIENT_ID`: Your production client ID
   - `PLAID_SECRET`: Your production secret
   - `PLAID_ENV`: Change from `sandbox` to `production`

4. Restart application

5. Test with a real bank account (your own)

### Production Checklist

After activation:

- [ ] Production keys added to secrets
- [ ] `PLAID_ENV` set to `production`
- [ ] Tested bank connection with real account
- [ ] Verified transactions syncing correctly
- [ ] Webhook endpoint configured
- [ ] Monitoring active (Sentry)
- [ ] Rate limits appropriate for production

### Plaid Production Costs

| Plan | Cost | Limits |
|------|------|--------|
| **Free** | $0/month | First 100 live Items (connected accounts) |
| **Launch** | $250/month | 100-2,500 Items |
| **Scale** | Custom | 2,500+ Items |

**Item** = One user's connection to one financial institution.

**Estimate:**
- 100 users with 1 bank each: Free
- 1,000 users with 1 bank each: $250/month
- 5,000 users with 2 banks each (10,000 Items): Custom pricing

### Common Issues

#### "Application Rejected"

**Reasons:**
- Incomplete business verification
- Missing privacy policy/terms
- Security concerns in code
- Unsupported use case

**Solution:**
Address feedback from Plaid, resubmit with corrections.

#### "Verification Delayed"

**Reasons:**
- Additional documentation needed
- High application volume
- Compliance review backlog

**Solution:**
Check email for Plaid requests, respond immediately.

#### "Production Access Revoked"

**Reasons:**
- Terms violation
- High error rates
- Customer complaints
- Non-payment

**Solution:**
Contact Plaid support immediately, resolve underlying issue.

---

## 2. Stripe Live Mode

### What is Stripe Live Mode?

- **Test Mode** (current): Fake payments, test cards only
- **Live Mode** (required): Real payments, real credit cards, real money

### Timeline

⏱️ **1-2 days** (usually < 24 hours for complete applications)

### Requirements

Before activating:

- [ ] Business information verified
- [ ] Bank account linked (for payouts)
- [ ] Tax details submitted
- [ ] Pricing configured
- [ ] Payment flows tested in test mode

### Step-by-Step Process

#### Step 1: Complete Business Profile

1. Go to [Stripe Dashboard](https://dashboard.stripe.com)
2. Click **"Activate Payments"**
3. Complete business details:

**Business Information:**
- Legal business name
- Business address
- Business type (individual, company, etc.)
- Tax ID (SSN or EIN for US)
- Industry: Financial Services / Personal Finance
- Website: `https://your-app.replit.app`

**Representatives:**
- Name
- Date of birth
- Address
- Last 4 of SSN

**Business Description:**
- "SaverFlow provides personal financial management tools including cash flow forecasting, savings goals, and AI-powered financial insights. Users pay subscription fees to access premium features."

#### Step 2: Link Bank Account

For receiving payouts:

1. Click **"Add Bank Account"**
2. Enter:
   - Account holder name
   - Routing number
   - Account number
3. Verify micro-deposits (Stripe will send 2 small deposits, you confirm amounts)

**Timeline:** 1-2 business days for verification.

#### Step 3: Complete Identity Verification

Stripe may require:

- Photo of government-issued ID
- Proof of address (utility bill, bank statement)
- Business registration documents

Upload documents in dashboard under **Settings** → **Business Settings** → **Verification**.

#### Step 4: Configure Products & Pricing

1. Go to **Products** → **Add Product**
2. Set up subscription tiers:

**Free Tier:**
- Name: SaverFlow Free
- Price: $0
- Features: Basic features

**Pro Tier:**
- Name: SaverFlow Pro
- Price: $9.99/month
- Features: Full feature set

#### Step 5: Activate Live Mode

Once verification complete:

1. Stripe will email confirmation
2. In dashboard, toggle from **Test mode** to **Live mode**
3. Copy Live API keys:
   - **Publishable key** (starts with `pk_live_`)
   - **Secret key** (starts with `sk_live_`)

4. Update Replit Secrets:
   - `VITE_STRIPE_PUBLIC_KEY`: Live publishable key
   - `STRIPE_SECRET_KEY`: Live secret key

5. Restart application

6. Test with real payment (use your own card, then refund)

### Production Checklist

After activation:

- [ ] Live keys added to secrets
- [ ] Bank account verified and linked
- [ ] Test payment successful
- [ ] Webhook endpoint configured
- [ ] Subscriptions working correctly
- [ ] Refund process tested
- [ ] Tax handling configured (if applicable)
- [ ] PCI compliance understood

### Stripe Costs

| Pricing | Cost |
|---------|------|
| **Per transaction** | 2.9% + $0.30 |
| **Subscriptions** | Same as above |
| **Failed payments** | No charge |
| **Refunds** | Fees are returned |

**No monthly fees** - You only pay when you process payments.

**Example Revenue:**
- 100 users × $9.99/month = $999/month revenue
- Stripe fees: $999 × 2.9% + (100 × $0.30) = $28.97 + $30 = $58.97
- Net revenue: $940.03

### Common Issues

#### "Account Under Review"

**Reasons:**
- High-risk industry
- Unusual business model
- Incomplete information

**Solution:**
Provide additional documentation explaining business model.

#### "Payouts Delayed"

**Reasons:**
- New account (first 7-30 days)
- High dispute rate
- Verification needed

**Solution:**
Wait for initial period to complete, keep dispute rate low.

#### "Payment Failed"

**Reasons:**
- Insufficient funds
- Card declined
- Bank flagged as suspicious

**Solution:**
Ask customer to use different payment method.

---

## 3. Testing Production Services

### Plaid Production Testing

**Test with your own bank:**

```bash
# In production environment
1. Click "Link Bank Account"
2. Select YOUR bank
3. Enter YOUR credentials
4. Verify accounts appear
5. Check transactions sync
6. Test unlinking account
7. Verify data deleted
```

**Important:** Only test with your own accounts!

### Stripe Live Testing

**Test with real card (then refund):**

```bash
# In production environment
1. Select "Pro" plan
2. Enter real credit card
3. Complete payment
4. Verify subscription active
5. Go to Stripe dashboard
6. Find payment, click "Refund"
7. Verify refund processed
```

**Use a card you control** to avoid real charges.

---

## 4. Monitoring Production

### Plaid Monitoring

**Monitor these metrics:**

1. **Link Success Rate**
   - Target: > 90%
   - Check: Plaid Dashboard → Analytics

2. **Transaction Sync Errors**
   - Target: < 1%
   - Check: Application logs, Sentry

3. **User Complaints**
   - Watch for: "Can't connect bank", "Transactions missing"

4. **Webhook Health**
   - Target: 100% delivery
   - Check: Plaid Dashboard → Webhooks

### Stripe Monitoring

**Monitor these metrics:**

1. **Payment Success Rate**
   - Target: > 95%
   - Check: Stripe Dashboard → Payments

2. **Dispute Rate**
   - Target: < 0.5%
   - Check: Stripe Dashboard → Disputes

3. **Churn Rate**
   - Track: Subscription cancellations
   - Check: Stripe Dashboard → Subscriptions

4. **Failed Renewals**
   - Target: < 10%
   - Action: Send payment update reminders

---

## 5. Compliance Requirements

### Data Protection

Both services require:

- [ ] HTTPS enabled (Replit provides automatically)
- [ ] Encryption at rest (implemented via `server/encryption.ts`)
- [ ] Secure credential storage (environment secrets)
- [ ] Access logging (implemented)

### Privacy Policy

Must include:

- [ ] Data collection practices
- [ ] Third-party sharing (Plaid, Stripe)
- [ ] User rights (access, deletion)
- [ ] Cookie usage
- [ ] Contact information

### Terms of Service

Must include:

- [ ] Service description
- [ ] User responsibilities
- [ ] Payment terms
- [ ] Cancellation policy
- [ ] Limitation of liability

### Financial Compliance

SaverFlow is **not** a:
- Bank
- Investment advisor
- Credit provider

Disclosures required:

- [ ] "Not financial advice" disclaimer
- [ ] "Educational purposes only" for AI insights
- [ ] "Past performance doesn't guarantee future results"

---

## 6. Timeline Summary

### Week 1-2: Preparation

- [ ] Complete app development
- [ ] Test thoroughly in sandbox/test modes
- [ ] Write privacy policy and terms
- [ ] Prepare screenshots and documentation

### Week 2-3: Applications

- [ ] Submit Plaid production application
- [ ] Submit Stripe activation
- [ ] Respond to verification requests

### Week 3-4: Approval & Testing

- [ ] Receive Plaid production access
- [ ] Activate Stripe live mode
- [ ] Test both services with real data
- [ ] Monitor initial production usage

### Week 4-5: Launch

- [ ] Final testing complete
- [ ] Monitoring configured
- [ ] Support processes ready
- [ ] Launch to real users! 🚀

---

## 7. Support Contacts

### Plaid Support

- **Email:** support@plaid.com
- **Dashboard:** https://dashboard.plaid.com
- **Status:** https://status.plaid.com
- **Docs:** https://plaid.com/docs

### Stripe Support

- **Email:** support@stripe.com
- **Dashboard:** https://dashboard.stripe.com
- **Status:** https://status.stripe.com
- **Docs:** https://stripe.com/docs

---

## 8. Emergency Procedures

### If Plaid Goes Down

1. Display user message: "Bank connections temporarily unavailable"
2. Disable "Link Bank" button
3. Queue sync requests for later
4. Check: https://status.plaid.com

### If Stripe Goes Down

1. Display message: "Payments temporarily unavailable"
2. Allow existing subscribers to continue using app
3. Queue new subscriptions
4. Check: https://status.stripe.com

### If Both Go Down

Very rare, but:

1. App continues to work with existing data
2. Disable new connections/payments
3. Notify users via email/in-app banner
4. Monitor status pages

---

## Completion Checklist

Before considering production services "active":

### Plaid ✅

- [ ] Production application approved
- [ ] Production keys configured
- [ ] Test bank connection successful
- [ ] Transactions syncing correctly
- [ ] Webhook configured and tested
- [ ] Error monitoring active
- [ ] Support contact saved

### Stripe ✅

- [ ] Live mode activated
- [ ] Bank account verified
- [ ] Live keys configured
- [ ] Test payment successful
- [ ] Subscription flow working
- [ ] Refund tested
- [ ] Webhook configured
- [ ] Dispute process understood

### Legal ✅

- [ ] Privacy policy published
- [ ] Terms of service published
- [ ] Disclaimers added to app
- [ ] Cookie consent implemented
- [ ] Data deletion process documented

**Once all items checked:** You're ready for production launch! 🎉
