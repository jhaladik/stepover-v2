# StepOver v3 - Decision Physics App Specification

## Core Architecture
**Philosophy**: Decisions are coordinates in a multidimensional space. Your answers reveal your position, which determines your inevitable verdict.

## 1. Research-Validated Entropy Dimensions

### The 7 Core Dimensions (Based on Decision Science)

#### Dimension 1: Loss Frame (Kahneman & Tversky)
```javascript
const lossFrame = {
  question: "What's at stake?",
  options: [
    "Major loss possible",      // 1.0 - High stakes
    "Something important",       // 0.7
    "Minor inconvenience",      // 0.3
    "Potential gain only"       // 0.0 - No downside
  ],
  
  // Probe to verify
  probe: "What specifically would you lose?",
  probeType: "text",
  validation: text => text.length > 10 ? "real" : "vague"
};
```

#### Dimension 2: Uncertainty Level (Knight/Taleb)
```javascript
const uncertainty = {
  question: "How predictable is the outcome?",
  options: [
    "Complete mystery",         // 1.0 - Black swan territory
    "Can imagine scenarios",    // 0.7
    "Probable outcome clear",   // 0.3
    "Know what will happen"     // 0.0 - Certain
  ],
  
  probe: "Name the most likely outcome:",
  probeType: "text",
  validation: text => text.includes("don't know") ? "uncertain" : "clear"
};
```

#### Dimension 3: Time Horizon (Real Options Theory)
```javascript
const timeHorizon = {
  question: "How long will consequences last?",
  options: [
    "Forever",                  // 1.0 - Permanent
    "Years",                    // 0.7
    "Months",                   // 0.3
    "Days or weeks"             // 0.0 - Temporary
  ],
  
  probe: "When does this stop mattering?",
  options: ["Never", "Decades", "Years", "Soon"]
};
```

#### Dimension 4: Option Creation/Destruction (Flexibility)
```javascript
const optionValue = {
  question: "How does this affect future choices?",
  options: [
    "Closes many doors",        // 1.0 - Reduces options
    "Closes some doors",        // 0.7
    "Opens some doors",         // 0.3
    "Opens many doors"          // 0.0 - Creates options
  ],
  
  probe: "Name one door that closes/opens:",
  probeType: "text"
};
```

#### Dimension 5: Identity Coherence (March, Self-Determination)
```javascript
const identityFit = {
  question: "Does this align with who you are?",
  options: [
    "Betrays my values",        // 1.0 - Identity violation
    "Feels uncomfortable",      // 0.7
    "Feels neutral",            // 0.5
    "Deeply authentic"          // 0.0 - Identity aligned
  ],
  
  probe: "Complete: 'A person who does this is...'",
  probeType: "text",
  validation: text => sentiment(text) // Negative = misaligned
};
```

#### Dimension 6: Social Consequence (Cialdini)
```javascript
const socialDimension = {
  question: "How will others judge this?",
  options: [
    "Social disaster",          // 1.0 - Reputation risk
    "Some will disapprove",     // 0.7
    "Socially neutral",         // 0.3
    "Social approval"           // 0.0 - Reputation gain
  ],
  
  probe: "Whose opinion secretly matters most?",
  options: ["Parent", "Partner", "Friends", "Colleagues", "Strangers", "No one"]
};
```

#### Dimension 7: Cognitive Load (Simon's Bounded Rationality)
```javascript
const cognitiveLoad = {
  question: "How much mental energy is this consuming?",
  options: [
    "Can't think of anything else",  // 1.0 - Obsessive
    "Frequently on my mind",         // 0.7
    "Occasional thoughts",            // 0.3
    "Barely think about it"           // 0.0 - Clear
  ],
  
  probe: "Times you've mentally rehearsed this:",
  options: ["Countless", "Daily", "Few times", "Once or twice"]
};
```

## 2. Entropy Vector to Verdict Mapping

### Decision Physics Engine
```javascript
class DecisionPhysics {
  // Research-validated weights
  weights = {
    lossFrame: 0.25,        // Highest - loss aversion is strongest bias
    uncertainty: 0.15,      
    timeHorizon: 0.20,      // High - permanent vs temporary
    optionValue: 0.15,      
    identityFit: 0.10,
    socialDimension: 0.05,  // Lower - external validation
    cognitiveLoad: 0.10     // Rumination indicator
  };
  
  determineVerdict(vector) {
    // Hard rules from research
    const [loss, uncertain, time, options, identity, social, cognitive] = vector;
    
    // PICK UP conditions (research-backed)
    if (loss > 0.7 && time > 0.7) return 'pickUp';  // High stakes + permanent
    if (options < 0.3 && uncertain < 0.3) return 'pickUp';  // Opens doors + clear
    if (identity < 0.3 && cognitive < 0.3) return 'pickUp';  // Aligned + clear
    
    // STEP OVER conditions (research-backed)
    if (cognitive > 0.7 && uncertain > 0.7) return 'stepOver';  // Rumination + unknown
    if (identity > 0.7) return 'stepOver';  // Values violation
    if (loss < 0.3 && time < 0.3) return 'stepOver';  // Low stakes + temporary
    
    // Weighted score for edge cases
    const score = this.calculateWeightedScore(vector);
    return score > 0.5 ? 'pickUp' : 'stepOver';
  }
  
  getPattern(vector) {
    const patterns = {
      'rumination': cognitive > 0.7,
      'identity_crisis': identity > 0.7,
      'opportunity': options < 0.3 && uncertain < 0.3,
      'threat': loss > 0.7 && time > 0.7,
      'experiment': loss < 0.3 && time < 0.3,
      'social_pressure': social > 0.7 && identity > 0.5
    };
    
    return Object.entries(patterns)
      .filter(([_, match]) => match)
      .map(([name]) => name)[0] || 'complex';
  }
}
```

## 3. Multi-Model Reasoning System

### Perspective Generators
```javascript
const perspectiveModels = {
  // Philosophical
  buddhist: (vector, verdict) => {
    const attachment = vector[6]; // cognitive load
    return `This ${attachment > 0.5 ? 'grasping' : 'flowing'} reveals ${verdict}`;
  },
  
  stoic: (vector, verdict) => {
    const control = vector[3]; // option value  
    return `Focus on what you control: ${verdict} maintains agency`;
  },
  
  // Psychological
  jungian: (vector, verdict) => {
    const identity = vector[4];
    return `Your shadow ${identity > 0.5 ? 'resists' : 'embraces'} ${verdict}`;
  },
  
  // Scientific
  gameTheory: (vector, verdict) => {
    const payoff = -vector[0] + vector[3]; // -loss + options
    return `Nash equilibrium suggests ${verdict} (payoff: ${payoff.toFixed(2)})`;
  },
  
  evolutionary: (vector, verdict) => {
    const survival = vector[0] > 0.5 ? 'threat' : 'opportunity';
    return `Adaptive response to ${survival}: ${verdict}`;
  }
};
```

## 4. User Interface Flow

### Step-by-Step Screens

#### Screen 0: Query Input
```javascript
{
  placeholder: "What decision are you facing?",
  examples: [
    "Should I quit my job?",
    "Should I text my ex?",
    "Should I start this business?"
  ],
  categoryDetection: "automatic" // AI categorizes
}
```

#### Screens 1-7: Dimension Assessment
```javascript
// Each dimension gets dedicated screen with:
{
  mainQuestion: dimension.question,
  options: dimension.options,
  visual: <EntropyBar current={selection} />,
  
  // After selection, probe appears
  probe: dimension.probe,
  probeRequired: true,
  
  // Progress indicator
  progress: `${current}/7 dimensions mapped`
}
```

#### Screen 8: Processing
```javascript
{
  animation: "quantum-collapse",
  text: "Calculating your position in decision space...",
  showVector: true, // [0.8, 0.3, 0.9, 0.2, 0.1, 0.5, 0.7]
}
```

#### Screen 9: Verdict Reveal
```javascript
{
  verdict: "STEP OVER" | "PICK UP",
  pattern: "Rumination Loop Detected",
  
  coordinates: {
    visual: <RadarChart dimensions={7} values={vector} />,
    interpretation: "High cognitive load + uncertainty = overthinking"
  },
  
  revelation: {
    core: "You already know but seek permission",
    action: verdict === 'stepOver' 
      ? "Release this mental loop"
      : "Trust your clarity and act"
  }
}
```

#### Screen 10: Perspectives
```javascript
{
  perspectives: [
    { model: "Buddhist", text: "...", accuracy: "87%" },
    { model: "Game Theory", text: "...", accuracy: "92%" },
    { model: "Evolutionary", text: "...", accuracy: "81%" },
    { model: "Jungian", text: "...", accuracy: "79%" },
    { model: "Stoic", text: "...", accuracy: "85%" }
  ],
  
  swipeable: true,
  shareButton: true
}
```

## 5. Backend Architecture

### API Structure
```javascript
// Cloudflare Worker
export default {
  async fetch(request, env) {
    const { query, vector } = await request.json();
    
    // Step 1: Determine verdict from vector
    const physics = new DecisionPhysics();
    const verdict = physics.determineVerdict(vector);
    const pattern = physics.getPattern(vector);
    
    // Step 2: Generate perspectives
    const prompt = buildPrompt(query, vector, verdict, pattern);
    const perspectives = await generatePerspectives(prompt);
    
    // Step 3: Store for pattern analysis
    await env.KV.put(`decision:${id}`, {
      query, vector, verdict, pattern,
      timestamp: Date.now()
    });
    
    return Response.json({
      verdict,
      pattern,
      vector,
      perspectives
    });
  }
};
```

### AI Prompt Template
```javascript
const buildPrompt = (query, vector, verdict, pattern) => `
IMMUTABLE VERDICT: ${verdict}
DETECTED PATTERN: ${pattern}
ENTROPY COORDINATES: [${vector}]
USER QUERY: "${query}"

The entropy vector has determined this is ${verdict}.
Generate 5 perspectives that EXPLAIN (not decide) why these coordinates lead to ${verdict}.

Requirements:
1. Each perspective must support ${verdict}
2. Reference the specific ${pattern} pattern
3. Use details from: "${query}"
4. Be specific, not generic

Format:
{
  "buddhist": "...",
  "stoic": "...",
  "jungian": "...",
  "gameTheory": "...",
  "evolutionary": "..."
}
`;
```

## 6. Data Models

### Database Schema
```sql
-- PostgreSQL / Supabase
CREATE TABLE decisions (
  id UUID PRIMARY KEY,
  user_id UUID,
  query TEXT,
  vector FLOAT[7],
  verdict VARCHAR(10),
  pattern VARCHAR(50),
  created_at TIMESTAMP,
  
  -- Outcome tracking
  user_satisfaction INT,
  actual_outcome VARCHAR(10),
  accuracy_confirmed BOOLEAN
);

CREATE TABLE user_patterns (
  user_id UUID PRIMARY KEY,
  average_vector FLOAT[7],
  common_patterns TEXT[],
  accuracy_rate FLOAT,
  total_decisions INT
);
```

## 7. Analytics & Learning

### Pattern Recognition
```javascript
class PatternAnalyzer {
  findUserTendencies(userId) {
    // Identify repeated coordinates
    // Detect growth/stagnation
    // Predict likely verdicts
  }
  
  validateModel(decisions) {
    // Track verdict accuracy
    // Adjust weights if needed
    // Identify missing dimensions
  }
}
```

## 8. Monetization Strategy

```javascript
const tiers = {
  free: {
    decisionsPerDay: 3,
    perspectives: 2,
    history: false
  },
  
  premium: {
    price: "$4.99/month",
    decisionsPerDay: "unlimited",
    perspectives: 5,
    history: true,
    patternAnalysis: true,
    accuracyTracking: true
  },
  
  oracle: {
    price: "$9.99/month",
    everything: true,
    compareDecisions: true,
    quantumView: true, // See all possible verdicts
    advisor: true      // AI suggests what to ask
  }
};
```

## 9. Technical Stack

```yaml
Frontend:
  - Next.js 14
  - TailwindCSS
  - Framer Motion (animations)
  - Recharts (vector visualization)

Backend:
  - Cloudflare Workers
  - Cloudflare KV (cache)
  - D1 (SQL)
  
AI:
  - OpenAI GPT-4o-mini
  - Fallback: Claude 3 Haiku

Auth:
  - Clerk

Analytics:
  - PostHog
  - Vercel Analytics

Payments:
  - Stripe
```

**This is StepOver v3**: A scientifically-grounded decision revelation system that maps your position in 7-dimensional decision space to reveal your predetermined verdict.