// Automated API Smoke Test (uses Node's built-in fetch)
const BASE_URL = 'http://localhost:5000/api';

const runTests = async () => {
  const tests = [
    {
      name: 'GET /health returns 200',
      url: `${BASE_URL}/health`,
      expectedStatus: 200,
    },
    {
      name: 'GET /products returns 200',
      url: `${BASE_URL}/products`,
      expectedStatus: 200,
    },
    {
      name: 'GET /categories returns 200',
      url: `${BASE_URL}/categories`,
      expectedStatus: 200,
    },
    {
      name: 'GET /auth/me without token is blocked (401)',
      url: `${BASE_URL}/auth/me`,
      expectedStatus: 401,
    },
    {
      name: 'GET /orders without token is blocked (401)',
      url: `${BASE_URL}/orders`,
      expectedStatus: 401,
    },
    {
      name: 'GET unknown route returns 404 JSON',
      url: `${BASE_URL}/unknown-route`,
      expectedStatus: 404,
    },
  ];

  let passed = 0;

  for (const t of tests) {
    try {
      const res = await fetch(t.url);
      const data = await res.json();

      if (res.status === t.expectedStatus && typeof data.success === 'boolean') {
        console.log(`PASS: ${t.name}`);
        passed++;
      } else {
        console.error(
          `FAIL: ${t.name} (expected ${t.expectedStatus}, got ${res.status})`
        );
      }
    } catch (err) {
      console.error(`ERROR: ${t.name} -> ${err.message}`);
    }
  }

  console.log(`\nResult: ${passed}/${tests.length} tests passed.`);
  process.exit(passed === tests.length ? 0 : 1);
};

runTests();