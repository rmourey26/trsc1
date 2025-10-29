# Load Testing Guide

Performance testing ensures SaverFlow can handle expected user load without slowdowns or crashes.

## Quick Start

```bash
# Test health check endpoint
tsx scripts/load-test.ts

# Test specific endpoint
ENDPOINT=/api/user tsx scripts/load-test.ts

# Simulate 50 concurrent users for 60 seconds
CONCURRENT_USERS=50 DURATION_SECONDS=60 tsx scripts/load-test.ts

# Test production deployment
BASE_URL=https://your-app.replit.app ENDPOINT=/api/accounts tsx scripts/load-test.ts
```

## What is Load Testing?

Load testing simulates real-world traffic to identify:

- **Performance Bottlenecks**: Slow database queries, API calls
- **Scalability Limits**: How many users before performance degrades
- **Error Rates**: Do errors increase under load?
- **Resource Usage**: Memory leaks, CPU spikes

## Configuration

Set these environment variables:

| Variable | Default | Description |
|----------|---------|-------------|
| `BASE_URL` | `http://localhost:5000` | Server to test |
| `ENDPOINT` | `/api/health` | API endpoint to test |
| `CONCURRENT_USERS` | `10` | Simultaneous users |
| `DURATION_SECONDS` | `30` | Test duration |

## Test Scenarios

### 1. Health Check (Baseline)

Tests the simplest endpoint to establish baseline performance:

```bash
tsx scripts/load-test.ts
```

**Expected Results:**
- Requests/sec: > 1000
- P95 response time: < 50ms
- Success rate: 100%

**What it tests:**
- Server overhead
- Network latency
- Basic routing

### 2. Authentication Endpoint

Tests login performance (critical for user experience):

```bash
ENDPOINT=/api/auth/me CONCURRENT_USERS=20 DURATION_SECONDS=30 tsx scripts/load-test.ts
```

**Expected Results:**
- Requests/sec: > 100
- P95 response time: < 200ms
- Success rate: > 95% (some 401s expected for unauthenticated requests)

**What it tests:**
- Session lookup
- Database queries
- Authentication middleware

### 3. Dashboard Endpoint

Tests the main user dashboard (most common route):

```bash
ENDPOINT=/api/accounts CONCURRENT_USERS=50 DURATION_SECONDS=60 tsx scripts/load-test.ts
```

**Expected Results:**
- Requests/sec: > 50
- P95 response time: < 500ms
- Success rate: > 99%

**What it tests:**
- Multiple database queries
- Data aggregation
- Complex business logic

### 4. Transactions List

Tests endpoint that returns large datasets:

```bash
ENDPOINT=/api/transactions CONCURRENT_USERS=30 DURATION_SECONDS=45 tsx scripts/load-test.ts
```

**Expected Results:**
- Requests/sec: > 30
- P95 response time: < 800ms
- Success rate: > 98%

**What it tests:**
- Database pagination
- JSON serialization
- Memory efficiency

### 5. Plaid Link Token

Tests external API integration:

```bash
ENDPOINT=/api/banking/plaid/link-token CONCURRENT_USERS=10 DURATION_SECONDS=30 tsx scripts/load-test.ts
```

**Expected Results:**
- Requests/sec: > 5 (limited by Plaid API)
- P95 response time: < 2000ms
- Success rate: > 90%

**What it tests:**
- External API performance
- Timeout handling
- Rate limiting

### 6. Stress Test (Maximum Load)

Push the server to its limits to find breaking point:

```bash
CONCURRENT_USERS=200 DURATION_SECONDS=120 tsx scripts/load-test.ts
```

**What to watch:**
- When does success rate drop below 95%?
- When do response times exceed 1000ms?
- Does the server recover after load decreases?

## Interpreting Results

### Response Time Percentiles

| Percentile | Meaning | Target |
|------------|---------|--------|
| **P50 (median)** | Half of requests faster | < 200ms |
| **P90** | 90% of requests faster | < 500ms |
| **P95** | 95% of requests faster | < 800ms |
| **P99** | 99% of requests faster | < 2000ms |

### Success Rate

| Rate | Assessment | Action |
|------|------------|--------|
| **100%** | Excellent | No action needed |
| **99-100%** | Good | Monitor for patterns |
| **95-99%** | Fair | Investigate errors |
| **< 95%** | Poor | Fix immediately |

### Requests per Second (RPS)

Varies by endpoint complexity:

| Endpoint Type | Good RPS | Excellent RPS |
|---------------|----------|---------------|
| Simple (health check) | 500+ | 1000+ |
| Database read | 100+ | 300+ |
| Database write | 50+ | 150+ |
| External API | 5+ | 20+ |
| Complex aggregation | 10+ | 50+ |

## Performance Optimization

### Database Optimization

**Problem:** Slow database queries

**Solutions:**
1. Add indexes:
```sql
CREATE INDEX idx_transactions_user_id ON transactions(user_id);
CREATE INDEX idx_transactions_date ON transactions(date);
```

2. Use query limit/pagination:
```typescript
// Bad: Returns all transactions
const transactions = await db.select().from(transactionsTable);

// Good: Limited query
const transactions = await db
  .select()
  .from(transactionsTable)
  .limit(100)
  .offset(page * 100);
```

3. Use select specific columns:
```typescript
// Bad: Returns all columns
const users = await db.select().from(usersTable);

// Good: Only needed columns
const users = await db
  .select({ id: usersTable.id, email: usersTable.email })
  .from(usersTable);
```

### Caching

**Problem:** Repeated expensive queries

**Solution:** Add caching layer

```typescript
import memoizee from 'memoizee';

// Cache for 5 minutes
const getCachedUserStats = memoizee(
  async (userId: number) => {
    return await db.select().from(userStatsTable).where(eq(userStatsTable.userId, userId));
  },
  { maxAge: 5 * 60 * 1000 }
);
```

### Connection Pooling

**Problem:** Database connection overhead

**Solution:** Already configured in Neon PostgreSQL, but verify:

```typescript
// In database connection setup
const pool = new Pool({
  connectionString: DATABASE_URL,
  max: 20, // Maximum 20 concurrent connections
  idleTimeoutMillis: 30000,
});
```

### Response Compression

**Problem:** Large JSON responses

**Solution:** Enable gzip compression

```typescript
import compression from 'compression';

app.use(compression());
```

## Production Load Testing

### Before Testing Production

1. **Notify team:** Coordinate with developers/ops
2. **Check monitoring:** Ensure Sentry/logging is active
3. **Test gradually:** Start with low load, increase slowly
4. **Have rollback plan:** Be ready to stop test if issues arise

### Production Test Procedure

```bash
# 1. Start with low load (10 users, 30 seconds)
BASE_URL=https://your-app.replit.app CONCURRENT_USERS=10 DURATION_SECONDS=30 tsx scripts/load-test.ts

# 2. Increase to moderate load (50 users, 60 seconds)
BASE_URL=https://your-app.replit.app CONCURRENT_USERS=50 DURATION_SECONDS=60 tsx scripts/load-test.ts

# 3. Peak load (100 users, 120 seconds)
BASE_URL=https://your-app.replit.app CONCURRENT_USERS=100 DURATION_SECONDS=120 tsx scripts/load-test.ts

# 4. Stress test (200 users, 120 seconds)
BASE_URL=https://your-app.replit.app CONCURRENT_USERS=200 DURATION_SECONDS=120 tsx scripts/load-test.ts
```

### Monitoring During Tests

Watch these metrics:

1. **Sentry Dashboard**: Error spikes?
2. **Replit Logs**: Server crashes, out-of-memory errors?
3. **Database Logs**: Connection pool exhaustion?
4. **Response Times**: Gradual increase or sudden spikes?

## Continuous Load Testing

### Scheduled Tests

Run load tests regularly to catch performance regressions:

**Option 1: GitHub Actions (Weekly)**

```yaml
# .github/workflows/load-test.yml
name: Weekly Load Test

on:
  schedule:
    - cron: '0 3 * * 1'  # Every Monday at 3 AM

jobs:
  load-test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      - uses: actions/setup-node@v3
      - run: npm install
      - run: |
          BASE_URL=${{ secrets.PRODUCTION_URL }} \
          CONCURRENT_USERS=50 \
          DURATION_SECONDS=60 \
          tsx scripts/load-test.ts
```

**Option 2: Replit Cron**

```toml
[[workflows]]
name = "Weekly Load Test"
schedule = "0 3 * * 1"
command = "tsx scripts/load-test.ts"
```

## Advanced Tools

For more sophisticated load testing:

### k6 (Recommended)

```bash
# Install k6
npm install -g k6

# Create k6 script
cat > load-test.js << 'EOF'
import http from 'k6/http';
import { check, sleep } from 'k6';

export let options = {
  vus: 50,
  duration: '30s',
};

export default function() {
  let res = http.get('http://localhost:5000/api/health');
  check(res, { 'status was 200': (r) => r.status == 200 });
  sleep(1);
}
EOF

# Run test
k6 run load-test.js
```

### Artillery

```bash
# Install artillery
npm install -g artillery

# Create config
cat > artillery.yml << 'EOF'
config:
  target: 'http://localhost:5000'
  phases:
    - duration: 60
      arrivalRate: 20
scenarios:
  - name: "Health check"
    flow:
      - get:
          url: "/api/health"
EOF

# Run test
artillery run artillery.yml
```

### Apache Bench (ab)

```bash
# Simple test
ab -n 1000 -c 50 http://localhost:5000/api/health

# With reporting
ab -n 10000 -c 100 -g results.tsv http://localhost:5000/api/health
```

## Troubleshooting

### "Error: connect ECONNREFUSED"

Server is not running. Start it first:

```bash
npm run dev
```

### "Too many requests" (429 errors)

Hit rate limit. Either:
1. Increase rate limit in `server/index.ts`
2. Reduce `CONCURRENT_USERS`
3. Expected behavior - load test is working!

### "Timeout" errors

Server is overloaded or queries are too slow:
1. Reduce concurrent users
2. Optimize database queries
3. Add indexes
4. Enable caching

### High P99 but good P95

**Likely cause:** Occasional slow queries

**Solution:**
1. Identify slow queries in logs
2. Add database indexes
3. Optimize specific routes

### Success rate drops over time

**Likely cause:** Memory leak or connection pool exhaustion

**Solution:**
1. Monitor memory usage during test
2. Check database connection pool size
3. Look for unclosed database connections

## Checklist

Before production launch:

- [ ] Run health check load test (baseline)
- [ ] Test all critical endpoints
- [ ] Verify P95 < 500ms for main endpoints
- [ ] Ensure success rate > 99%
- [ ] Test with expected peak load (2-3x normal traffic)
- [ ] Verify server recovers after load
- [ ] No memory leaks observed
- [ ] Database queries indexed properly
- [ ] Rate limiting works as expected
- [ ] Errors handled gracefully

## Resources

- **k6 Documentation:** https://k6.io/docs/
- **Artillery Guide:** https://www.artillery.io/docs
- **PostgreSQL Performance:** https://www.postgresql.org/docs/current/performance-tips.html
- **Express.js Best Practices:** https://expressjs.com/en/advanced/best-practice-performance.html

## Summary

Load testing is essential before production launch. It helps you:

1. **Find bottlenecks** before users do
2. **Plan capacity** for infrastructure needs
3. **Set baselines** for performance monitoring
4. **Prevent outages** under unexpected load

**Minimum recommended testing:** Run load tests on all critical endpoints with 2-3x expected peak traffic before going live.
