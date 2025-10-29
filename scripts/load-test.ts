import http from 'http';

const BASE_URL = process.env.BASE_URL || 'http://localhost:5000';
const CONCURRENT_USERS = parseInt(process.env.CONCURRENT_USERS || '10');
const DURATION_SECONDS = parseInt(process.env.DURATION_SECONDS || '30');
const ENDPOINT = process.env.ENDPOINT || '/api/health';

interface RequestResult {
  status: number;
  duration: number;
  error?: string;
}

interface WorkerResults {
  requests: number;
  successes: number;
  failures: number;
  responseTimes: number[];
  errors: Map<string, number>;
}

function makeRequest(url: string): Promise<RequestResult> {
  return new Promise((resolve) => {
    const startTime = Date.now();
    const urlObj = new URL(url);

    const req = http.request(
      {
        hostname: urlObj.hostname,
        port: urlObj.port || 80,
        path: urlObj.pathname + urlObj.search,
        method: 'GET',
        headers: {
          'User-Agent': 'LoadTest/1.0',
        },
      },
      (res) => {
        let data = '';

        res.on('data', (chunk) => {
          data += chunk;
        });

        res.on('end', () => {
          const duration = Date.now() - startTime;
          resolve({
            status: res.statusCode || 0,
            duration,
          });
        });
      }
    );

    req.on('error', (err) => {
      const duration = Date.now() - startTime;
      resolve({
        status: 0,
        duration,
        error: err.message,
      });
    });

    req.on('timeout', () => {
      req.destroy();
      const duration = Date.now() - startTime;
      resolve({
        status: 0,
        duration,
        error: 'Request timeout',
      });
    });

    req.setTimeout(10000);
    req.end();
  });
}

async function worker(workerId: number, url: string, endTime: number): Promise<WorkerResults> {
  const results: WorkerResults = {
    requests: 0,
    successes: 0,
    failures: 0,
    responseTimes: [],
    errors: new Map(),
  };

  while (Date.now() < endTime) {
    const result = await makeRequest(url);

    results.requests++;
    results.responseTimes.push(result.duration);

    if (result.status >= 200 && result.status < 400) {
      results.successes++;
    } else {
      results.failures++;
      const errorKey = result.error || `HTTP ${result.status}`;
      results.errors.set(errorKey, (results.errors.get(errorKey) || 0) + 1);
    }
  }

  return results;
}

function mergeResults(workerResults: WorkerResults[]): WorkerResults {
  const merged: WorkerResults = {
    requests: 0,
    successes: 0,
    failures: 0,
    responseTimes: [],
    errors: new Map(),
  };

  for (const result of workerResults) {
    merged.requests += result.requests;
    merged.successes += result.successes;
    merged.failures += result.failures;
    merged.responseTimes.push(...result.responseTimes);

    for (const [error, count] of result.errors.entries()) {
      merged.errors.set(error, (merged.errors.get(error) || 0) + count);
    }
  }

  return merged;
}

async function runLoadTest() {
  console.log('\n═══════════════════════════════════════════════════════');
  console.log('  SaverFlow Load Testing Suite');
  console.log('═══════════════════════════════════════════════════════\n');
  console.log(`📊 Configuration:`);
  console.log(`   • Endpoint: ${ENDPOINT}`);
  console.log(`   • Base URL: ${BASE_URL}`);
  console.log(`   • Concurrent Users: ${CONCURRENT_USERS}`);
  console.log(`   • Duration: ${DURATION_SECONDS} seconds`);
  console.log('\n🚀 Starting load test...\n');

  const url = `${BASE_URL}${ENDPOINT}`;
  const startTime = Date.now();
  const endTime = startTime + DURATION_SECONDS * 1000;

  let totalRequests = 0;
  const progressInterval = setInterval(() => {
    const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
    const rps = (totalRequests / (Date.now() - startTime) * 1000).toFixed(1);
    process.stdout.write(`\r⏱️  Progress: ${elapsed}s | ${totalRequests} requests | ${rps} req/s`);
  }, 100);

  const workers: Promise<WorkerResults>[] = [];

  for (let i = 0; i < CONCURRENT_USERS; i++) {
    workers.push(
      worker(i, url, endTime).then((result) => {
        totalRequests += result.requests;
        return result;
      })
    );
  }

  const workerResults = await Promise.all(workers);
  clearInterval(progressInterval);

  const results = mergeResults(workerResults);
  const actualDuration = (Date.now() - startTime) / 1000;

  console.log('\n\n═══════════════════════════════════════════════════════');
  console.log('  Test Results');
  console.log('═══════════════════════════════════════════════════════\n');

  console.log('📈 Summary:');
  console.log(`   • Total Requests: ${results.requests}`);
  console.log(`   • Successful: ${results.successes} (${((results.successes / results.requests) * 100).toFixed(2)}%)`);
  console.log(`   • Failed: ${results.failures} (${((results.failures / results.requests) * 100).toFixed(2)}%)`);
  console.log(`   • Duration: ${actualDuration.toFixed(2)}s`);
  console.log(`   • Requests/sec: ${(results.requests / actualDuration).toFixed(2)}`);

  const sortedTimes = [...results.responseTimes].sort((a, b) => a - b);
  const p50 = sortedTimes[Math.floor(sortedTimes.length * 0.5)];
  const p90 = sortedTimes[Math.floor(sortedTimes.length * 0.9)];
  const p95 = sortedTimes[Math.floor(sortedTimes.length * 0.95)];
  const p99 = sortedTimes[Math.floor(sortedTimes.length * 0.99)];
  const totalResponseTime = results.responseTimes.reduce((sum, t) => sum + t, 0);
  const avgResponseTime = totalResponseTime / results.requests;
  const minResponseTime = sortedTimes[0];
  const maxResponseTime = sortedTimes[sortedTimes.length - 1];

  console.log('\n⚡ Response Times:');
  console.log(`   • Average: ${avgResponseTime.toFixed(2)}ms`);
  console.log(`   • Minimum: ${minResponseTime}ms`);
  console.log(`   • Maximum: ${maxResponseTime}ms`);
  console.log(`   • P50 (median): ${p50}ms`);
  console.log(`   • P90: ${p90}ms`);
  console.log(`   • P95: ${p95}ms`);
  console.log(`   • P99: ${p99}ms`);

  if (results.errors.size > 0) {
    console.log('\n❌ Errors:');
    const sortedErrors = Array.from(results.errors.entries()).sort((a, b) => b[1] - a[1]);
    sortedErrors.forEach(([error, count]) => {
      console.log(`   • ${error}: ${count} occurrences`);
    });
  }

  console.log('\n📊 Performance Assessment:');

  const rps = results.requests / actualDuration;
  const successRate = (results.successes / results.requests) * 100;

  if (successRate < 95) {
    console.log('   🔴 POOR - Success rate below 95%');
  } else if (p95 > 1000) {
    console.log('   🟡 FAIR - P95 response time > 1000ms');
  } else if (p95 > 500) {
    console.log('   🟢 GOOD - Response times acceptable');
  } else {
    console.log('   🟢 EXCELLENT - Fast response times and high success rate');
  }

  console.log('\n═══════════════════════════════════════════════════════\n');

  process.exit(results.failures > 0 ? 1 : 0);
}

runLoadTest().catch((error) => {
  console.error('Load test failed:', error);
  process.exit(1);
});
