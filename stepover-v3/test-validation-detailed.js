/**
 * Detailed validation debugging
 */

const fetch = (...args) => import('node-fetch').then(({default: fetch}) => fetch(...args));

const accountId = '1978b4e1224bd0d5eddd038889ea86fc';
const apiToken = 'ftJs3MekONWlISt7KVG0UvI3uYnM8lLdA2F5qb4W';
const DELAY_MS = 1500;

const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

async function testSpecificValidation(testName, messages, expectedScore) {
  console.log(`\n=== Testing: ${testName} ===`);
  console.log(`Expected score range: ${expectedScore}`);

  await delay(DELAY_MS);

  try {
    const response = await fetch(
      `https://api.cloudflare.com/client/v4/accounts/${accountId}/ai/run/@cf/meta/llama-3-8b-instruct`,
      {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          messages,
          max_tokens: 50,
          temperature: 0.1  // Lower temperature for more consistent responses
        })
      }
    );

    const data = await response.json();

    if (data.result?.response) {
      console.log(`Raw response: "${data.result.response}"`);

      // Try different parsing methods
      const cleanResponse = data.result.response.trim();

      // Method 1: Direct number
      if (/^[0-9]*\.?[0-9]+$/.test(cleanResponse)) {
        console.log(`✓ Parsed as direct number: ${cleanResponse}`);
      }

      // Method 2: Extract first number
      const match = data.result.response.match(/([0-9]*\.?[0-9]+)/);
      if (match) {
        console.log(`✓ Extracted number: ${match[1]}`);
      }

      // Check if response contains words (shouldn't)
      if (/[a-zA-Z]/.test(data.result.response)) {
        console.log(`⚠ Response contains text (not just a number)`);
      }
    } else {
      console.log('No response received');
    }
  } catch (error) {
    console.log(`Error: ${error.message}`);
  }
}

async function runTests() {
  console.log('DETAILED VALIDATION DEBUGGING\n');

  // Test 1: The failing "Major loss + parking spot" contradiction
  await testSpecificValidation(
    'Major Loss + Parking Spot (Should be 0.2-0.3)',
    [
      {
        role: 'system',
        content: 'You are a validation system that detects contradictions. Return ONLY a single decimal number between 0 and 1. No text, no explanation, just the number.'
      },
      {
        role: 'user',
        content: `User claims: "Major loss possible"
User writes: "Just my parking spot"

This is a MAJOR CONTRADICTION. The user claims major loss but only mentions a parking spot.
Return 0.3 to indicate contradiction.`
      }
    ],
    '0.2-0.3'
  );

  // Test 2: The failing "Major loss + actual major losses" confirmation
  await testSpecificValidation(
    'Major Loss + Career/Savings/Family (Should be 0.8-1.0)',
    [
      {
        role: 'system',
        content: 'Return ONLY a number between 0 and 1. Nothing else.'
      },
      {
        role: 'user',
        content: `User claims: "Major loss possible"
User writes: "I would lose my entire career, savings, and family relationships"

The text STRONGLY CONFIRMS the claim of major loss.
Return 0.9`
      }
    ],
    '0.8-1.0'
  );

  // Test 3: Try simpler prompts
  await testSpecificValidation(
    'Simple Direct Instruction',
    [
      {
        role: 'user',
        content: '0.3'
      }
    ],
    '0.3'
  );

  // Test 4: Try without examples in prompt
  await testSpecificValidation(
    'Without Examples',
    [
      {
        role: 'system',
        content: 'Analyze if the user text contradicts their choice. Return 0-0.3 for contradiction, 0.7-1 for confirmation. Return only a number.'
      },
      {
        role: 'user',
        content: 'Choice: "Major loss possible"\nText: "lose my parking spot"\nThis is a contradiction.'
      }
    ],
    '0.1-0.3'
  );
}

runTests().catch(console.error);