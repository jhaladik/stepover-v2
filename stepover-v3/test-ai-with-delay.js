/**
 * Cloudflare AI Integration Test with Rate Limiting
 * Tests AI features with delays to respect API limits
 */

const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

const BASE_URL = process.env.TEST_URL || 'http://localhost:3003';
const DELAY_MS = 1000; // 1 second delay between API calls

// Colors
const colors = {
  reset: '\x1b[0m',
  bright: '\x1b[1m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m'
};

// Helper function to add delay
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Test validation API with delays
async function testValidationWithDelay() {
  console.log(`\n${colors.cyan}${colors.bright}Testing Cloudflare AI Validation (with rate limiting)...${colors.reset}`);

  const testCases = [
    {
      name: 'Strong Contradiction - Loss Frame',
      dimension: 'lossFrame',
      userChoice: 'Major loss possible',
      validationText: 'Just my parking spot for a day',
      expectedRange: [0.1, 0.4]
    },
    {
      name: 'Confirmation - Loss Frame',
      dimension: 'lossFrame',
      userChoice: 'Major loss possible',
      validationText: 'I would lose my entire career, savings, and family relationships',
      expectedRange: [0.7, 1.0]
    },
    {
      name: 'Contradiction - Identity',
      dimension: 'identityFit',
      userChoice: 'Betrays my values',
      validationText: 'brave and following their dreams',
      expectedRange: [0.1, 0.4]
    }
  ];

  let passed = 0;
  let failed = 0;

  for (const test of testCases) {
    console.log(`\n  Testing: ${test.name}`);
    console.log(`  Waiting ${DELAY_MS}ms to avoid rate limit...`);
    await delay(DELAY_MS);

    try {
      const response = await fetch(`${BASE_URL}/api/validate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          dimension: test.dimension,
          userChoice: test.userChoice,
          validationText: test.validationText
        })
      });

      const data = await response.json();

      if (response.ok) {
        if (data.validationScore === null) {
          console.log(`  ${colors.yellow}⚠${colors.reset} Validation unavailable (${data.error || 'unknown error'})`);
          failed++;
        } else if (data.validationScore !== undefined) {
          const score = data.validationScore;
          const inRange = score >= test.expectedRange[0] && score <= test.expectedRange[1];

          if (inRange) {
            console.log(`  ${colors.green}✓${colors.reset} Score: ${score.toFixed(2)} (expected ${test.expectedRange[0]}-${test.expectedRange[1]})`);
            passed++;
          } else {
            console.log(`  ${colors.red}✗${colors.reset} Score: ${score.toFixed(2)} (expected ${test.expectedRange[0]}-${test.expectedRange[1]})`);
            failed++;
          }
        }
      } else {
        console.log(`  ${colors.red}✗${colors.reset} HTTP error: ${response.status}`);
        failed++;
      }
    } catch (error) {
      console.log(`  ${colors.red}✗${colors.reset} ${error.message}`);
      failed++;
    }
  }

  console.log(`\n  Results: ${colors.green}${passed} passed${colors.reset}, ${colors.red}${failed} failed${colors.reset}`);
  return passed > 0;
}

// Test single debiasing call
async function testSingleDebias() {
  console.log(`\n${colors.cyan}${colors.bright}Testing Cloudflare AI Debiasing (single call)...${colors.reset}`);

  const testQuery = 'My toxic narcissistic ex who destroyed my life wants to meet';

  console.log(`\n  Query: "${testQuery}"`);
  console.log(`  Waiting ${DELAY_MS}ms before API call...`);
  await delay(DELAY_MS);

  try {
    const response = await fetch(`${BASE_URL}/api/debias`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        query: testQuery,
        probeAnswers: {}
      })
    });

    const data = await response.json();

    if (response.ok && data.cleanFacts) {
      console.log(`  ${colors.green}✓ Response received${colors.reset}`);
      console.log(`  Clean Facts:`, data.cleanFacts);
      console.log(`  Frames:`, data.frames);

      // Check if emotional words were removed
      const allFactsText = JSON.stringify(data.cleanFacts).toLowerCase();
      const emotionalWords = ['toxic', 'narcissistic', 'destroyed'];
      const emotionalWordsRemoved = emotionalWords.every(word => !allFactsText.includes(word));

      if (emotionalWordsRemoved) {
        console.log(`  ${colors.green}✓ Emotional language successfully removed${colors.reset}`);
      } else {
        console.log(`  ${colors.yellow}⚠ Some emotional language remains${colors.reset}`);
      }

      return true;
    } else {
      console.log(`  ${colors.red}✗ API error${colors.reset}`);
      return false;
    }
  } catch (error) {
    console.log(`  ${colors.red}✗ ${error.message}${colors.reset}`);
    return false;
  }
}

// Main test runner
async function runAITestsWithDelay() {
  console.log(`${colors.bright}${colors.cyan}
╔══════════════════════════════════════╗
║   Cloudflare AI Test (Rate Limited)  ║
╚══════════════════════════════════════╝${colors.reset}`);

  console.log(`\nTesting against: ${colors.yellow}${BASE_URL}${colors.reset}`);
  console.log(`Rate limit delay: ${colors.yellow}${DELAY_MS}ms${colors.reset} between API calls`);
  console.log(`\nNote: Cloudflare Workers AI has the following limits:`);
  console.log(`  - Free tier: 10,000 requests/day`);
  console.log(`  - Rate limit: ~10-50 requests/minute (varies by model)`);
  console.log(`  - Llama models may have stricter limits\n`);

  const results = {
    validation: false,
    debiasing: false
  };

  // Run tests with delays
  results.validation = await testValidationWithDelay();
  results.debiasing = await testSingleDebias();

  // Summary
  console.log(`\n${colors.bright}${colors.cyan}
╔══════════════════════════════════════╗
║           Test Summary               ║
╚══════════════════════════════════════╝${colors.reset}`);

  const tests = [
    { name: 'AI Validation (Llama)', result: results.validation },
    { name: 'AI Debiasing (Llama)', result: results.debiasing }
  ];

  tests.forEach(test => {
    const icon = test.result ? `${colors.green}✓` : `${colors.red}✗`;
    console.log(`  ${icon}${colors.reset} ${test.name}`);
  });

  if (results.validation && results.debiasing) {
    console.log(`\n${colors.green}${colors.bright}✨ Cloudflare AI is working!${colors.reset}`);
    console.log(`${colors.green}Rate limiting helps avoid API errors.${colors.reset}`);
  } else if (results.validation || results.debiasing) {
    console.log(`\n${colors.yellow}⚠ Partial AI functionality.${colors.reset}`);
    console.log(`${colors.yellow}Some API calls may be hitting rate limits.${colors.reset}`);
  } else {
    console.log(`\n${colors.red}❌ Cloudflare AI issues detected.${colors.reset}`);
    console.log(`${colors.yellow}Check API token permissions and rate limits.${colors.reset}`);
  }

  console.log(`\n${colors.cyan}Tip: For production, implement exponential backoff and request queuing.${colors.reset}`);
}

// Run tests
runAITestsWithDelay().catch(error => {
  console.error(`${colors.red}Fatal error: ${error.message}${colors.reset}`);
  process.exit(1);
});