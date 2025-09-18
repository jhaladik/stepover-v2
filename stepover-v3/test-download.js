/**
 * Test download result generation
 */

const { generateJSONContent, generateTextContent } = require('./lib/utils/downloadResults.ts');

// Mock data similar to what would be in a real decision
const mockData = {
  query: "Should I quit my stable job to start my own business?",
  verdict: "stepOver",
  pattern: "rumination",
  score: 0.687,
  vector: [0.8, 0.7, 0.6, 0.3, 0.5, 0.4, 0.9],
  probeAnswers: {
    lossFrame: "I could lose my savings, health insurance, and steady income",
    uncertainty: "I have no idea if customers will buy my product",
    timeHorizon: "This will affect my family for years",
    optionValue: "Could build something great or fail completely",
    identityFit: "Someone who takes risks and believes in themselves",
    socialDimension: "My partner is worried, parents think I'm crazy",
    cognitiveLoad: "Asked 10 people, read 20 articles, can't sleep"
  },
  enhancedResult: {
    interpretation: "Decision characterized by high stakes, deep uncertainty, mental overload",
    validationScores: [
      { dimension: "lossFrame", originalValue: 0.8, validationScore: 0.9, adjustedValue: 0.8, contradiction: false },
      { dimension: "uncertainty", originalValue: 0.7, validationScore: 0.85, adjustedValue: 0.7, contradiction: false },
      { dimension: "timeHorizon", originalValue: 0.6, validationScore: 0.2, adjustedValue: 0.3, contradiction: true },
      { dimension: "optionValue", originalValue: 0.3, validationScore: 0.8, adjustedValue: 0.33, contradiction: false },
      { dimension: "identityFit", originalValue: 0.5, validationScore: 0.75, adjustedValue: 0.55, contradiction: false },
      { dimension: "socialDimension", originalValue: 0.4, validationScore: 0.9, adjustedValue: 0.44, contradiction: false },
      { dimension: "cognitiveLoad", originalValue: 0.9, validationScore: 1.0, adjustedValue: 0.99, contradiction: false }
    ],
    cleanFacts: {
      actors: ["partner", "parents"],
      actions: ["quit job", "start business"],
      numbers: ["10 people", "20 articles"],
      timeline: [],
      current_state: ["employed", "considering change"]
    },
    frames: {
      loss: "Risk financial security, benefits, and stable career path",
      gain: "Gain autonomy, pursue passion, unlimited growth potential",
      neutral: "Career transition from employment to entrepreneurship"
    }
  },
  timestamp: new Date().toISOString()
};

console.log("=== Testing JSON Generation ===\n");
const jsonContent = generateJSONContent(mockData);
console.log("JSON Preview (first 500 chars):");
console.log(jsonContent.substring(0, 500) + "...\n");

console.log("=== Testing Text Generation ===\n");
const textContent = generateTextContent(mockData);
console.log("Text Preview (first 800 chars):");
console.log(textContent.substring(0, 800) + "...\n");

// Check that content is valid
try {
  JSON.parse(jsonContent);
  console.log("✓ JSON is valid");
} catch (e) {
  console.log("✗ JSON is invalid:", e.message);
}

console.log(`✓ Text report is ${textContent.split('\n').length} lines long`);

console.log("\n=== Download functionality test complete ===");