# Comprehensive API Audit Report
## Date: 2025-01-06
## Files Audited: server/routes.ts, shared/validation.ts, shared/schema.ts

---

## CRITICAL BUGS FOUND

### BUG #1: Missing Validation Schema for Subscribe Endpoint
**ENDPOINT**: POST /api/subscribe
**LINE**: 1076-1286
**SEVERITY**: High
**ISSUE**: Uses manual validation instead of Zod schema for tier, billingCycle, organizationName
**FIX**: Create subscribeSchema in validation.ts and use it

### BUG #2: Weak Amount Validation in Goal Contribution
**ENDPOINT**: POST /api/goals/:id/contribute
**LINE**: 2007
**SEVERITY**: High
**ISSUE**: `parseFloat(amount)` doesn't validate if amount is actually numeric. Can accept NaN.
```typescript
// BAD:
if (!amount || parseFloat(amount) <= 0) {
```
**FIX**: Use Zod schema with z.number().positive()

### BUG #3: Missing Validation Schema for Weekly Summary Preferences
**ENDPOINT**: POST /api/user/weekly-summary/preferences
**LINE**: 686-722
**SEVERITY**: Medium
**ISSUE**: No validation schema for request body - directly uses destructured req.body
**FIX**: Create weeklySummaryPreferencesSchema

### BUG #4: Missing Validation Schema for Payment Method Update
**ENDPOINT**: POST /api/user/subscription/payment-method
**LINE**: 1054-1072
**SEVERITY**: Medium
**ISSUE**: Only checks if last4 and brand exist, no type/format validation
```typescript
if (!last4 || !brand) {
```
**FIX**: Create paymentMethodSchema with proper validation

### BUG #5: Inefficient Transaction Lookup
**ENDPOINT**: POST /api/transactions/:id/categorize
**LINE**: 2555
**SEVERITY**: Medium (Performance)
**ISSUE**: Loads ALL user transactions just to find one by ID
```typescript
const transactions = await storage.getTransactionsByUserId(userId);
const transaction = transactions.find(t => t.id === id);
```
**FIX**: Use `storage.getTransaction(id)` directly and verify ownership

### BUG #6: Same Inefficiency in Transaction Review
**ENDPOINT**: PATCH /api/transactions/:id/review
**LINE**: 2584
**SEVERITY**: Medium (Performance)
**ISSUE**: Same as BUG #5 - loads all transactions
**FIX**: Same as BUG #5

### BUG #7: Missing Validation for Savings Challenge Enroll
**ENDPOINT**: POST /api/savings-challenges/:challengeId/enroll
**LINE**: 3421-3446
**SEVERITY**: Medium
**ISSUE**: No validation schema for targetAmount in req.body
**FIX**: Create challengeEnrollSchema

### BUG #8: Missing Validation for Challenge Save Amount
**ENDPOINT**: POST /api/savings-challenges/:id/save
**LINE**: 3449-3532
**SEVERITY**: High
**ISSUE**: No validation for amount - directly uses req.body.amount
```typescript
const { amount } = req.body;
```
**FIX**: Create challengeSaveSchema with amount validation

### BUG #9: Missing Validation for Scenario Creation
**ENDPOINT**: POST /api/scenarios
**LINE**: (scenarioCreateSchema exists but need to verify usage)
**SEVERITY**: Low
**ISSUE**: Schema exists but need to verify it's being used
**FIX**: Verify usage

### BUG #10: No Validation for Nudge Update
**ENDPOINT**: PATCH /api/nudges/:id/status
**LINE**: 2956-2975
**SEVERITY**: Medium
**ISSUE**: Uses nudgeStatusUpdateSchema.parse but no check for ownership before parsing
**FIX**: Move ownership check before parsing for efficiency

### BUG #11: Missing Validation for Account Sync
**ENDPOINT**: POST /api/banking/sync
**LINE**: 3933-4007
**SEVERITY**: Medium
**ISSUE**: Only checks if accountId exists, no type validation
```typescript
if (!accountId) {
  return res.status(400).json({ error: "accountId is required" });
}
```
**FIX**: Create accountSyncSchema

### BUG #12: Missing Validation for Bank Account Link
**ENDPOINT**: POST /api/banking/link
**LINE**: 3848-3930
**SEVERITY**: High
**ISSUE**: No validation for provider, authCode, redirectUri
```typescript
const { provider, authCode, redirectUri } = req.body;
```
**FIX**: Create bankLinkSchema

### BUG #13: SMS Request Code Missing IP Validation
**ENDPOINT**: POST /api/auth/request-code
**LINE**: 4131-4203
**SEVERITY**: Low
**ISSUE**: IP address fallback to 'unknown' could bypass rate limiting
```typescript
const ipAddress = req.ip || req.connection.remoteAddress || 'unknown';
```
**FIX**: Fail if IP cannot be determined to prevent abuse

### BUG #14: Missing Validation for Conversation Message
**ENDPOINT**: POST /api/insights/conversation
**LINE**: 4330-4420
**SEVERITY**: Medium
**ISSUE**: Only checks if message is string, no length limits
```typescript
if (!message || typeof message !== 'string') {
```
**FIX**: Create conversationMessageSchema with max length

### BUG #15: Missing Validation for Alert Creation
**ENDPOINT**: POST /api/insights/alerts
**LINE**: 4434-4459
**SEVERITY**: Medium
**ISSUE**: No validation schema for alertData
```typescript
const alert = await storage.createPredictiveAlert({
  userId,
  ...alertData,
});
```
**FIX**: Create alertSchema

### BUG #16: Missing Validation for Suggestion Creation
**ENDPOINT**: POST /api/insights/suggestions
**LINE**: 4491-4516
**SEVERITY**: Medium
**ISSUE**: Same as BUG #15 - no validation for suggestionData
**FIX**: Create suggestionSchema

### BUG #17: Incomplete Nudge Ownership Checks
**ENDPOINT**: PATCH /api/nudges/:id/act
**LINE**: 2935-2953
**SEVERITY**: Medium (Performance)
**ISSUE**: Loads all user nudges to find one
```typescript
const nudges = await storage.getNudgesByUserId(userId);
const nudge = nudges.find(n => n.id === id);
```
**FIX**: Direct lookup with ownership verification

### BUG #18: Scenario Update Missing Ownership Check
**ENDPOINT**: PATCH /api/scenarios/:id
**LINE**: Need to find this endpoint
**SEVERITY**: Critical
**ISSUE**: Need to verify ownership check exists
**FIX**: Add ownership verification

### BUG #19: MicroGoal Update Missing Validation
**ENDPOINT**: PATCH /api/microgoals/:id
**LINE**: Need to locate
**SEVERITY**: High
**ISSUE**: Need to verify validation and ownership
**FIX**: Add schema validation and ownership check

### BUG #20: Missing ID Format Validation
**ENDPOINT**: Multiple endpoints with :id params
**LINE**: Throughout routes.ts
**SEVERITY**: Low
**ISSUE**: Path params like :id not validated for UUID format
**FIX**: Create idParamSchema and validate all ID params

---

## VALIDATION SCHEMA GAPS IN shared/validation.ts

### Missing Schemas:
1. subscribeSchema (tier, billingCycle, organizationName)
2. goalContributeSchema (amount)
3. weeklySummaryPreferencesSchema
4. paymentMethodSchema (last4, brand)
5. challengeEnrollSchema (targetAmount)
6. challengeSaveSchema (amount)
7. accountSyncSchema (accountId)
8. bankLinkSchema (provider, authCode, redirectUri)
9. conversationMessageSchema (message with max length)
10. alertSchema
11. suggestionSchema
12. idParamSchema (UUID validation)

---

## SECURITY ISSUES

### SEC-1: Potential DoS via Large Messages
**ENDPOINT**: POST /api/insights/conversation
**LINE**: 4334
**ISSUE**: No max length on message input
**FIX**: Add max length validation (e.g., 1000 chars)

### SEC-2: IP Spoofing Risk in SMS Rate Limiting
**ENDPOINT**: POST /api/auth/request-code
**LINE**: 4143
**ISSUE**: Fallback to 'unknown' IP allows bypassing rate limits
**FIX**: Reject request if IP cannot be determined

---

## PERFORMANCE ISSUES

### PERF-1: Inefficient Transaction Lookups
**ENDPOINTS**: Multiple transaction routes
**ISSUE**: Loading all transactions to find one
**FIX**: Use direct lookups with getTransaction(id)

### PERF-2: Inefficient Nudge Lookups
**ENDPOINTS**: Multiple nudge routes
**ISSUE**: Loading all nudges to find one
**FIX**: Use direct lookups with getNudge(id)

---

## SUMMARY

- **Total Bugs Found**: 20
- **Critical**: 1
- **High**: 5
- **Medium**: 12
- **Low**: 2
- **Missing Validation Schemas**: 12
- **Security Issues**: 2
- **Performance Issues**: 2

## NEXT STEPS
1. Create all missing validation schemas in shared/validation.ts
2. Update all affected endpoints to use validation schemas
3. Fix inefficient database lookups
4. Add ownership checks where missing
5. Test all fixes
