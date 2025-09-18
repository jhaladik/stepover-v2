/**
 * Debug test for Cloudflare AI Validation
 * Shows raw responses from Llama to diagnose issues
 */

const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

const BASE_URL = process.env.TEST_URL || 'http://localhost:3003';
const DELAY_MS = 1000;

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

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Direct Cloudflare API test to see raw response
async function testDirectCloudflareAPI() {
  console.log(`\n${colors.cyan}${colors.bright}Testing Direct Cloudflare API Response...${colors.reset}`);

  const accountId = process.env.CLOUDFLARE_ACCOUNT_ID || '1978b4e1224bd0d5eddd038889ea86fc';
  const apiToken = process.env.CLOUDFLARE_API_TOKEN || 'ftJs3MekONWlISt7KVG0UvI3uYnM8lLdA2F5qb4W';

  const testPrompts = [
    {
      name: 'Simple number request',
      messages: [
        {
          role: 'system',
          content: 'Return only the number 0.2'
        },
        {
          role: 'user',
          content: 'What number should you return?'
        }
      ]
    },
    {
      name: 'Contradiction detection',
      messages: [
        {
          role: 'system',
          content: 'You are a validation system. Return ONLY a number between 0 and 1.'
        },
        {
          role: 'user',
          content: `User claims: "Major loss possible"
User writes: "Just my parking spot"
This is a contradiction. Return 0.3`
        }
      ]
    }
  ];

  for (const test of testPrompts) {
    console.log(`\n  Test: ${test.name}`);
    await delay(DELAY_MS);

    try {
      // Test with different token limits
      const tokenLimits = [10, 50, 100];

      for (const maxTokens of tokenLimits) {
        console.log(`\n  Testing with max_tokens: ${maxTokens}`);
        await delay(DELAY_MS);

        const response = await fetch(
          `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/meta/llama-3-8b-instruct`,
          {
            method: 'POST',
            headers: {
              'Authorization': `Bearer ${apiToken}`,
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              messages: test.messages,
              max_tokens: maxTokens
            })
          }
        );

        const data = await response.json();

        console.log(`    Status: ${response.ok ? colors.green + 'OK' : colors.red + 'ERROR'}${colors.reset}`);
        console.log(`    Raw response:`, JSON.stringify(data, null, 2));

        if (data.result?.response) {
          console.log(`    ${colors.yellow}Parsed text: "${data.result.response}"${colors.reset}`);

          // Try to extract number
          const match = data.result.response.match(/([0-9]*\.?[0-9]+)/);
          if (match) {
            console.log(`    ${colors.green}Extracted number: ${match[1]}${colors.reset}`);
          } else {
            console.log(`    ${colors.red}No number found in response${colors.reset}`);
          }
        }
      }
    } catch (error) {
      console.log(`  ${colors.red}Error: ${error.message}${colors.reset}`);
    }
  }
}

// Test via our API endpoint to see what it returns
async function testViaAPIEndpoint() {
  console.log(`\n${colors.cyan}${colors.bright}Testing Via API Endpoint...${colors.reset}`);

  const testCase = {
    dimension: 'lossFrame',
    userChoice: 'Major loss possible',
    validationText: 'Just my parking spot'
  };

  console.log(`\n  Input:`, testCase);
  await delay(DELAY_MS);

  try {
    const response = await fetch(`${BASE_URL}/api/validate`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(testCase)
    });

    const data = await response.json();

    console.log(`  Status: ${response.ok ? colors.green + 'OK' : colors.red + 'ERROR'}${colors.reset}`);
    console.log(`  Full response:`, JSON.stringify(data, null, 2));

    if (data.validationScore !== undefined) {
      console.log(`  ${colors.yellow}Validation Score: ${data.validationScore}${colors.reset}`);

      // Check if it's the fallback value
      if (data.validationScore === 0.5) {
        console.log(`  ${colors.red}⚠ WARNING: Score is exactly 0.5 (likely fallback)${colors.reset}`);
      }
    }
  } catch (error) {
    console.log(`  ${colors.red}Error: ${error.message}${colors.reset}`);
  }
}

// Main runner
async function runDebugTests() {
  console.log(`${colors.bright}${colors.cyan}
╔══════════════════════════════════════╗
║   Validation Debug Test              ║
╚══════════════════════════════════════╝${colors.reset}`);

  await testDirectCloudflareAPI();
  await testViaAPIEndpoint();

  console.log(`\n${colors.cyan}Debug test complete. Check the raw responses above.${colors.reset}`);
}

runDebugTests().catch(error => {
  console.error(`${colors.red}Fatal error: ${error.message}${colors.reset}`);
  process.exit(1);
});