// Test script for the API endpoint
const testData = {
  query: "Should I quit my job?",
  vector: [0.7, 0.8, 0.5, 0.6, 0.7, 0.4, 0.9],
  verdict: "stepOver",
  pattern: "rumination"
};

// Test local API
async function testLocal() {
  console.log('Testing local API at http://localhost:3000/api/analyze');
  try {
    const response = await fetch('http://localhost:3000/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData)
    });

    console.log('Status:', response.status);
    const data = await response.json();
    console.log('Response:', JSON.stringify(data, null, 2));
  } catch (error) {
    console.error('Local test failed:', error);
  }
}

// Test production API
async function testProduction() {
  console.log('\nTesting production API at https://stepover-v3.pages.dev/api/analyze');
  try {
    const response = await fetch('https://stepover-v3.pages.dev/api/analyze', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(testData)
    });

    console.log('Status:', response.status);
    const text = await response.text();
    console.log('Raw response:', text);

    try {
      const data = JSON.parse(text);
      console.log('Parsed response:', JSON.stringify(data, null, 2));
    } catch (e) {
      console.log('Could not parse as JSON');
    }
  } catch (error) {
    console.error('Production test failed:', error);
  }
}

// Run tests
if (process.argv[2] === 'local') {
  testLocal();
} else if (process.argv[2] === 'prod') {
  testProduction();
} else {
  console.log('Usage: node test-api.js [local|prod]');
  console.log('\nOr paste this in browser console for production test:');
  console.log(`
fetch('https://stepover-v3.pages.dev/api/analyze', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    query: "Should I quit my job?",
    vector: [0.7, 0.8, 0.5, 0.6, 0.7, 0.4, 0.9],
    verdict: "stepOver",
    pattern: "rumination"
  })
})
.then(r => r.text())
.then(text => {
  console.log('Raw:', text);
  try {
    console.log('Parsed:', JSON.parse(text));
  } catch(e) {
    console.log('Not JSON');
  }
})
.catch(e => console.error('Error:', e));
  `);
}