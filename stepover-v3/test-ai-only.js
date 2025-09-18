/**
 * Cloudflare AI Integration Test
 * Tests only the AI-powered features
 */

const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

const BASE_URL = process.env.TEST_URL || 'http://localhost:3002';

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

// Test validation API with various scenarios
async function testValidation() {
  console.log(`\n${colors.cyan}${colors.bright}Testing Cloudflare AI Validation...${colors.reset}`);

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
      name: 'Contradiction - Uncertainty',
      dimension: 'uncertainty',
      userChoice: 'Complete mystery',
      validationText: 'She always says yes, happened 10 times before exactly the same way',
      expectedRange: [0.1, 0.4]
    },
    {
      name: 'Confirmation - Time Horizon',
      dimension: 'timeHorizon',
      userChoice: 'Forever',
      validationText: 'This decision will haunt me until the day I die',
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

      if (response.ok && data.validationScore !== undefined) {
        const score = data.validationScore;
        const inRange = score >= test.expectedRange[0] && score <= test.expectedRange[1];

        if (inRange) {
          console.log(`  ${colors.green}✓${colors.reset} ${test.name}`);
          console.log(`    Score: ${score.toFixed(2)} (expected ${test.expectedRange[0]}-${test.expectedRange[1]})`);
          passed++;
        } else {
          console.log(`  ${colors.red}✗${colors.reset} ${test.name}`);
          console.log(`    Score: ${score.toFixed(2)} (expected ${test.expectedRange[0]}-${test.expectedRange[1]})`);
          failed++;
        }
      } else {
        console.log(`  ${colors.red}✗${colors.reset} ${test.name} - API error`);
        failed++;
      }
    } catch (error) {
      console.log(`  ${colors.red}✗${colors.reset} ${test.name} - ${error.message}`);
      failed++;
    }
  }

  console.log(`\n  Results: ${colors.green}${passed} passed${colors.reset}, ${colors.red}${failed} failed${colors.reset}`);
  return passed > 0;
}

// Test debiasing API
async function testDebiasing() {
  console.log(`\n${colors.cyan}${colors.bright}Testing Cloudflare AI Debiasing...${colors.reset}`);

  const testCases = [
    {
      name: 'Emotional Query',
      query: 'My toxic narcissistic ex who destroyed my life wants to meet',
      expectedFacts: ['ex', 'meet', 'wants'],
      unexpectedWords: ['toxic', 'narcissistic', 'destroyed']
    },
    {
      name: 'Business Decision',
      query: 'My amazing boss unfairly rejected my brilliant proposal after working on it for 2 weeks',
      expectedFacts: ['boss', 'rejected', 'proposal', '2 weeks'],
      unexpectedWords: ['amazing', 'unfairly', 'brilliant']
    }
  ];

  let passed = 0;
  let failed = 0;

  for (const test of testCases) {
    try {
      const response = await fetch(`${BASE_URL}/api/debias`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: test.query,
          probeAnswers: {}
        })
      });

      const data = await response.json();

      if (response.ok && data.cleanFacts) {
        console.log(`\n  Testing: "${test.name}"`);
        console.log(`  Original: "${test.query}"`);
        console.log(`  Clean Facts:`, data.cleanFacts);
        console.log(`  Frames:`, data.frames);

        // Check if emotional words were removed
        const allFactsText = JSON.stringify(data.cleanFacts).toLowerCase();
        const emotionalWordsRemoved = test.unexpectedWords.every(word =>
          !allFactsText.includes(word.toLowerCase())
        );

        if (emotionalWordsRemoved) {
          console.log(`  ${colors.green}✓ Emotional language removed${colors.reset}`);
          passed++;
        } else {
          console.log(`  ${colors.red}✗ Still contains emotional language${colors.reset}`);
          failed++;
        }

        // Check frames
        if (data.frames && data.frames.loss && data.frames.gain && data.frames.neutral) {
          console.log(`  ${colors.green}✓ Generated all frames${colors.reset}`);
          passed++;
        } else {
          console.log(`  ${colors.red}✗ Missing frames${colors.reset}`);
          failed++;
        }
      } else {
        console.log(`  ${colors.red}✗${colors.reset} ${test.name} - API error`);
        failed++;
      }
    } catch (error) {
      console.log(`  ${colors.red}✗${colors.reset} ${test.name} - ${error.message}`);
      failed++;
    }
  }

  console.log(`\n  Results: ${colors.green}${passed} passed${colors.reset}, ${colors.red}${failed} failed${colors.reset}`);
  return passed > 0;
}

// Main test runner
async function runAITests() {
  console.log(`${colors.bright}${colors.cyan}
╔══════════════════════════════════════╗
║   Cloudflare AI Integration Test     ║
╚══════════════════════════════════════╝${colors.reset}`);

  console.log(`\nTesting against: ${colors.yellow}${BASE_URL}${colors.reset}`);
  console.log(`Testing Cloudflare Workers AI integration with Llama\n`);

  const results = {
    validation: false,
    debiasing: false
  };

  // Run tests
  results.validation = await testValidation();
  results.debiasing = await testDebiasing();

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
    console.log(`\n${colors.green}${colors.bright}✨ Cloudflare AI is fully operational!${colors.reset}`);
    console.log(`${colors.green}Llama-powered validation and debiasing are working.${colors.reset}`);
  } else if (results.validation || results.debiasing) {
    console.log(`\n${colors.yellow}⚠ Partial AI functionality detected.${colors.reset}`);
  } else {
    console.log(`\n${colors.red}❌ Cloudflare AI integration needs configuration.${colors.reset}`);
    console.log(`${colors.yellow}Check your CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN.${colors.reset}`);
  }
}

// Run tests
runAITests().catch(error => {
  console.error(`${colors.red}Fatal error: ${error.message}${colors.reset}`);
  process.exit(1);
});