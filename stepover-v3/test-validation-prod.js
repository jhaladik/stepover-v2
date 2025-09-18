// Test validation API in production
const baseUrl = 'https://9d1022a5.stepover-v3.pages.dev';

async function testValidation() {
  console.log('Testing Cloudflare Workers AI validation in production...\n');

  const testCases = [
    {
      dimension: 'temporal',
      userChoice: 'immediate',
      value: 0.8,
      validationText: 'I need to wait and be patient for the right timing'
    },
    {
      dimension: 'social',
      userChoice: 'alone',
      value: 0.2,
      validationText: 'This decision involves consulting with my team and family'
    },
    {
      dimension: 'uncertainty',
      userChoice: 'known',
      value: 0.3,
      validationText: 'There are many unknowns and unpredictable factors here'
    }
  ];

  for (const test of testCases) {
    console.log(`Testing ${test.dimension} dimension:`);
    console.log(`  Choice: ${test.userChoice} (value: ${test.value})`);
    console.log(`  Text: "${test.validationText}"`);

    try {
      const response = await fetch(`${baseUrl}/api/validate`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(test)
      });

      if (!response.ok) {
        console.log(`  ❌ HTTP Error: ${response.status}`);
        const text = await response.text();
        console.log(`  Response: ${text}`);
      } else {
        const data = await response.json();
        console.log(`  ✅ Validation Score: ${data.validationScore}`);
        console.log(`  Adjusted Value: ${data.adjusted}`);

        // Check if contradiction was properly detected
        if (test.dimension === 'temporal' && data.validationScore < 0.5) {
          console.log('  ✅ Correctly detected contradiction!');
        } else if (test.dimension === 'social' && data.validationScore < 0.5) {
          console.log('  ✅ Correctly detected contradiction!');
        } else if (test.dimension === 'uncertainty' && data.validationScore < 0.5) {
          console.log('  ✅ Correctly detected contradiction!');
        }
      }
    } catch (error) {
      console.log(`  ❌ Error: ${error.message}`);
    }

    console.log('');

    // Add delay to avoid rate limiting
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
}

// Import fetch for Node.js
import('node-fetch').then(module => {
  global.fetch = module.default;
  testValidation();
}).catch(() => {
  // If node-fetch is not available, assume we're in a browser or modern Node
  testValidation();
});