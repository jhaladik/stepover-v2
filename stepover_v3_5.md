# StepOver v3.5 - Complete Anti-Bias Decision Engine

## Core Enhancement: Multi-Stage Validation & Debiasing Pipeline

### Architecture Overview
```
User Input → Llama Validation → Llama Debiasing → True Entropy → Verdict → OpenAI Perspectives
```

## 1. Enhanced Validation System

### Dimension 1: Loss Frame Validation

```javascript
const lossFrameValidation = {
  question: "What's at stake?",
  options: ["Major loss", "Something important", "Minor inconvenience", "Potential gain only"],
  
  validationProbe: "What specifically would you lose? Be concrete:",
  
  llamaValidation: async (userChoice, validationText) => {
    const prompt = `
      User claims: "${userChoice}"
      User writes: "${validationText}"
      
      Analyze for contradictions:
      
      If they claim "Major loss" but write about minor things, return 0.3
      If they claim "Minor" but describe career/relationship/health, return 0.3
      If their text confirms their choice, return 1.0
      
      Examples:
      Choice: "Major loss"
      Text: "I'd lose my parking spot"
      RETURN: 0.3 (contradiction - not major)
      
      Choice: "Major loss"  
      Text: "My marriage would end, kids would hate me"
      RETURN: 1.0 (confirmed - truly major)
      
      Return ONLY a number 0-1.
    `;
    
    return await llama(prompt);
  }
};
```

### Dimension 2: Uncertainty Validation

```javascript
const uncertaintyValidation = {
  question: "How predictable is the outcome?",
  options: ["Complete mystery", "Can imagine scenarios", "Probable outcome clear", "Know what will happen"],
  
  validationProbe: "Name the most likely outcome:",
  
  llamaValidation: async (userChoice, validationText) => {
    const prompt = `
      User claims: "${userChoice}"
      User predicts: "${validationText}"
      
      Check consistency:
      
      If they claim "Complete mystery" but give specific prediction, return 0.2
      If they claim "Know what will happen" but write "not sure" or "maybe", return 0.3
      If they write "I don't know" but claimed certainty, return 0.1
      
      Examples:
      Choice: "Complete mystery"
      Text: "She'll probably say yes and we'll get married"
      RETURN: 0.2 (contradiction - has clear expectation)
      
      Choice: "Know what will happen"
      Text: "They'll reject it, always do, 100% certain"
      RETURN: 1.0 (confirmed - certain)
      
      Return number 0-1.
    `;
    
    return await llama(prompt);
  }
};
```

### Dimension 3: Time Horizon Validation

```javascript
const timeValidation = {
  question: "How long will consequences last?",
  options: ["Forever", "Years", "Months", "Days or weeks"],
  
  validationProbe: "When will this stop mattering to you?",
  
  llamaValidation: async (userChoice, validationText) => {
    const prompt = `
      Choice: "${userChoice}"
      When stops mattering: "${validationText}"
      
      Detect self-deception:
      
      If they say "Forever" but write "next year", return 0.2
      If they say "Days" but write "I'll never forget", return 0.2
      
      Examples:
      Choice: "Forever"
      Text: "When I get a new job"
      RETURN: 0.3 (contradiction - not forever)
      
      Choice: "Forever"
      Text: "This will haunt me till I die"
      RETURN: 1.0 (confirmed)
      
      Return 0-1.
    `;
    
    return await llama(prompt);
  }
};
```

### Dimension 4: Option Value Validation

```javascript
const optionValidation = {
  question: "How does this affect future choices?",
  options: ["Closes many doors", "Closes some doors", "Opens some doors", "Opens many doors"],
  
  validationProbe: "Name ONE specific door that opens or closes:",
  
  llamaValidation: async (userChoice, validationText) => {
    const prompt = `
      Choice: "${userChoice}"
      Door mentioned: "${validationText}"
      
      Validate specificity:
      
      If they can't name specific door, return 0.4
      If door contradicts choice (opens when they said closes), return 0.2
      
      Examples:
      Choice: "Closes many doors"
      Text: "Can't really think of any"
      RETURN: 0.3 (can't specify)
      
      Choice: "Opens many doors"
      Text: "Could start my own business, travel, go back to school"
      RETURN: 1.0 (specific doors)
      
      Return 0-1.
    `;
    
    return await llama(prompt);
  }
};
```

### Dimension 5: Identity Validation

```javascript
const identityValidation = {
  question: "Does this align with who you are?",
  options: ["Betrays my values", "Feels uncomfortable", "Feels neutral", "Deeply authentic"],
  
  validationProbe: "Complete: A person who does this is...",
  
  llamaValidation: async (userChoice, validationText) => {
    const prompt = `
      Choice: "${userChoice}"
      They complete: "A person who does this is ${validationText}"
      
      Analyze identity coherence:
      
      If choice is "Betrays values" but they write positive traits, return 0.3
      If choice is "Authentic" but they write negative traits, return 0.3
      
      Examples:
      Choice: "Betrays my values"
      Text: "brave and following their dreams"
      RETURN: 0.2 (contradiction)
      
      Choice: "Deeply authentic"
      Text: "true to themselves"
      RETURN: 1.0 (aligned)
      
      Return 0-1.
    `;
    
    return await llama(prompt);
  }
};
```

### Dimension 6: Social Validation

```javascript
const socialValidation = {
  question: "How will others judge this?",
  options: ["Social disaster", "Some will disapprove", "Socially neutral", "Social approval"],
  
  validationProbe: "Whose opinion secretly matters most?",
  
  llamaValidation: async (userChoice, validationText) => {
    const prompt = `
      Choice: "${userChoice}"
      Who matters: "${validationText}"
      
      Detect hidden stakes:
      
      If they say "Social disaster" but write "no one really", return 0.3
      If they say "Neutral" but name specific important person, return 0.5
      
      Examples:
      Choice: "Social disaster"
      Text: "My mother would never speak to me again"
      RETURN: 1.0 (confirmed high stakes)
      
      Choice: "Socially neutral"
      Text: "Well, my boss would fire me"
      RETURN: 0.2 (not neutral at all)
      
      Return 0-1.
    `;
    
    return await llama(prompt);
  }
};
```

### Dimension 7: Cognitive Load Validation

```javascript
const cognitiveValidation = {
  question: "How much mental energy is this consuming?",
  options: ["Can't think of anything else", "Frequently on mind", "Occasional thoughts", "Barely think about it"],
  
  validationProbe: "How many people have you asked about this?",
  
  llamaValidation: async (userChoice, validationText) => {
    const prompt = `
      Choice: "${userChoice}"
      People asked: "${validationText}"
      
      Detect rumination:
      
      If they say "Barely think" but asked 5+ people, return 0.1
      If they say "Obsessed" but asked nobody, return 0.7
      
      Examples:
      Choice: "Barely think about it"
      Text: "Asked my mom, dad, therapist, best friend, coworker, reddit"
      RETURN: 0.1 (major contradiction)
      
      Choice: "Can't think of anything else"
      Text: "Posted on 3 forums, asked 10 friends"
      RETURN: 1.0 (confirmed obsession)
      
      Return 0-1.
    `;
    
    return await llama(prompt);
  }
};
```

## 2. Anti-Bias Pipeline

### Stage 1: Narrative Extraction & Cleaning

```javascript
const extractCleanFacts = async (userStory) => {
  const prompt = `
    Extract ONLY verifiable facts from this text.
    Remove ALL emotional language, interpretations, and judgments.
    
    Text: "${userStory}"
    
    Return JSON:
    {
      "actors": [roles without adjectives],
      "actions": [what happened, not why],
      "numbers": [all quantities, times, amounts],
      "timeline": [when things happened],
      "current_state": [what IS, not what SHOULD BE]
    }
    
    Examples:
    
    Input: "My toxic narcissistic ex who destroyed my life texted 'hey' at 2am"
    Output: {
      "actors": ["ex"],
      "actions": ["sent text"],
      "numbers": ["2am"],
      "timeline": ["recently"],
      "current_state": ["received message"]
    }
    
    Input: "My amazing boss unfairly rejected my brilliant proposal after 2 weeks"
    Output: {
      "actors": ["boss"],
      "actions": ["rejected proposal"],
      "numbers": ["2 weeks"],
      "timeline": ["after 2 weeks"],
      "current_state": ["proposal rejected"]
    }
    
    REMOVE all adjectives: toxic, amazing, unfair, brilliant
    REMOVE all interpretations: destroyed my life, unfairly
    KEEP only facts.
  `;
  
  return JSON.parse(await llama(prompt));
};
```

### Stage 2: Anti-Framing (Kahneman & Tversky)

```javascript
const generateOppositeFrames = async (facts) => {
  const prompt = `
    Facts: ${JSON.stringify(facts)}
    
    Generate THREE different framings of the same facts:
    
    1. LOSS FRAME: Focus on what's being lost/threatened
    2. GAIN FRAME: Focus on what's being gained/freed
    3. NEUTRAL FRAME: Just the facts without emotion
    
    Example Facts: {"actors": ["partner"], "actions": ["ended relationship"], "timeline": ["yesterday"]}
    
    Returns:
    {
      "loss": "Partner abandoned you, lost relationship and future together",
      "gain": "Freed from incompatible relationship, gained independence",
      "neutral": "Relationship ended yesterday"
    }
    
    This proves the same facts can be interpreted opposite ways.
    Return all three frames.
  `;
  
  return JSON.parse(await llama(prompt));
};
```

### Stage 3: Anti-Narrative Fallacy (Taleb)

```javascript
const destroyNarrativeCausation = async (facts) => {
  const prompt = `
    Facts: ${JSON.stringify(facts)}
    
    Generate FOUR different causal stories for the same facts:
    
    1. HERO NARRATIVE: User is protagonist overcoming challenge
    2. VICTIM NARRATIVE: User is suffering from others' actions
    3. VILLAIN NARRATIVE: User caused this situation
    4. RANDOM NARRATIVE: No causation, just things happening
    
    Example Facts: {"actors": ["boss"], "actions": ["rejected proposal"]}
    
    Returns:
    {
      "hero": "You boldly proposed innovation despite conservative culture",
      "victim": "Boss rejected your work due to politics",
      "villain": "Your poor preparation led to rejection",
      "random": "Proposal rejected, happens sometimes, no deeper meaning"
    }
    
    This proves narrative is arbitrary projection.
    Return all four narratives.
  `;
  
  return JSON.parse(await llama(prompt));
};
```

### Stage 4: Anti-Self-Serving Bias (Miller & Ross)

```javascript
const revealHiddenFactors = async (userStory, facts) => {
  const prompt = `
    Original story: "${userStory}"
    Extracted facts: ${JSON.stringify(facts)}
    
    Find what user is NOT saying:
    
    1. MISSING ACTOR: Who else is involved but unmentioned?
    2. MISSING HISTORY: What happened before this?
    3. MISSING ATTEMPTS: What did they already try?
    4. MISSING RESPONSIBILITY: What's their role in creating this?
    5. MISSING PATTERN: Have they been here before?
    
    Example:
    Story: "Boss rejected my proposal"
    Hidden factors: {
      "missing_actor": "Team members who didn't support",
      "missing_history": "Previous 3 proposals also rejected",
      "missing_attempts": "Never asked for feedback first",
      "missing_responsibility": "Submitted last minute",
      "missing_pattern": "Always conflicts with authority"
    }
    
    Return what's hidden.
  `;
  
  return JSON.parse(await llama(prompt));
};
```

## 3. Complete Decision Pipeline

```javascript
class StepOverV35Engine {
  async processDecision(userInput) {
    // 1. COLLECT RAW INPUT
    const {
      query,           // "Should I take the buyout?"
      answers,         // ["A", "B", "A", "C", "B", "A", "B"]
      validations      // ["Text for each validation probe"]
    } = userInput;
    
    // 2. VALIDATE EACH DIMENSION
    const validatedVector = await this.validateAllDimensions(answers, validations);
    
    // 3. EXTRACT CLEAN FACTS
    const cleanFacts = await extractCleanFacts(query);
    
    // 4. GENERATE ANTI-BIAS FRAMES
    const frames = await this.generateAllFrames(cleanFacts);
    
    // 5. CALCULATE VERDICT FROM VALIDATED VECTOR
    const verdict = this.calculateVerdict(validatedVector);
    
    // 6. BUILD OPENAI PROMPT
    const finalPrompt = this.buildAntibiasPrompt(
      verdict,
      validatedVector,
      cleanFacts,
      frames
    );
    
    // 7. GET PERSPECTIVES
    const perspectives = await this.getOpenAIPerspectives(finalPrompt);
    
    return {
      verdict,
      vector: validatedVector,
      facts: cleanFacts,
      frames,
      perspectives
    };
  }
  
  async validateAllDimensions(answers, validations) {
    const vector = [];
    const dimensions = [
      lossFrameValidation,
      uncertaintyValidation,
      timeValidation,
      optionValidation,
      identityValidation,
      socialValidation,
      cognitiveValidation
    ];
    
    for (let i = 0; i < 7; i++) {
      const baseValue = this.answerToValue(answers[i]);
      const validationScore = await dimensions[i].llamaValidation(
        answers[i],
        validations[i]
      );
      
      // Adjust based on validation
      if (validationScore < 0.3) {
        // Major contradiction detected
        vector[i] = baseValue * 0.5;
        console.log(`Dimension ${i}: Contradiction detected, reducing confidence`);
      } else if (validationScore > 0.7) {
        // Strong confirmation
        vector[i] = Math.min(baseValue * 1.1, 1.0);
      } else {
        // Neutral or weak
        vector[i] = baseValue * validationScore;
      }
    }
    
    return vector;
  }
  
  async generateAllFrames(cleanFacts) {
    const [oppositeFrames, narratives, hiddenFactors] = await Promise.all([
      generateOppositeFrames(cleanFacts),
      destroyNarrativeCausation(cleanFacts),
      revealHiddenFactors(userStory, cleanFacts)
    ]);
    
    return {
      oppositeFrames,
      narratives,
      hiddenFactors
    };
  }
  
  buildAntibiasPrompt(verdict, vector, facts, frames) {
    return `
      IMMUTABLE VERDICT FROM ENTROPY: ${verdict}
      VALIDATED VECTOR: [${vector}]
      
      CLEAN FACTS (bias removed):
      ${JSON.stringify(facts)}
      
      ALTERNATIVE FRAMINGS (all equally valid):
      Loss frame: ${frames.oppositeFrames.loss}
      Gain frame: ${frames.oppositeFrames.gain}
      Neutral: ${frames.oppositeFrames.neutral}
      
      ALTERNATIVE NARRATIVES (all equally valid):
      Hero story: ${frames.narratives.hero}
      Victim story: ${frames.narratives.victim}
      Villain story: ${frames.narratives.villain}
      Random: ${frames.narratives.random}
      
      HIDDEN FACTORS (what user didn't mention):
      ${JSON.stringify(frames.hiddenFactors)}
      
      YOUR TASK:
      1. Explain why vector [${vector}] NECESSARILY leads to ${verdict}
      2. Show that ALL framings/narratives lead to same verdict
      3. Use ONLY clean facts, not emotional interpretations
      4. If any framing suggests opposite verdict, explain why entropy overrides
      
      The verdict is ${verdict} because of the entropy coordinates,
      NOT because of any particular story or framing.
      
      Generate 5 perspectives that ALL support ${verdict}.
    `;
  }
}
```

## 4. Validation Scoring Logic

```javascript
const validationScoringRules = {
  // Strong contradictions (return 0.1-0.3)
  strongContradiction: [
    {
      pattern: /says "forever" but mentions specific end date/,
      score: 0.2
    },
    {
      pattern: /says "certain" but uses "maybe", "probably", "might"/,
      score: 0.2
    },
    {
      pattern: /says "never done" but mentions previous times/,
      score: 0.1
    }
  ],
  
  // Mild contradictions (return 0.4-0.6)
  mildContradiction: [
    {
      pattern: /vague when claiming certainty/,
      score: 0.5
    },
    {
      pattern: /specific when claiming mystery/,
      score: 0.4
    }
  ],
  
  // Confirmations (return 0.7-1.0)
  strongConfirmation: [
    {
      pattern: /specific examples matching choice/,
      score: 0.9
    },
    {
      pattern: /emotional coherence with choice/,
      score: 0.8
    }
  ]
};
```

## 5. Implementation Notes

### Why This Works

1. **Validation catches self-deception**: People lie in multiple choice but reveal truth in text
2. **Multi-framing proves verdict is frame-independent**: Same facts → Same verdict regardless of story
3. **Hidden factors prevent self-serving bias**: Forces complete picture
4. **Clean facts prevent emotional contamination**: Decisions based on structure, not feelings

### Data Flow

```
User Input
    ↓
[7 Answers + 7 Validation Texts]
    ↓
Llama Validation (7 calls)
    ↓
Adjusted Vector [0.8, 0.3, 0.9, 0.2, 0.1, 0.5, 0.7]
    ↓
Llama Debiasing (3-4 calls)
    ↓
Clean Facts + Alternative Frames
    ↓
Verdict Calculation
    ↓
OpenAI Perspectives (facts-only)
    ↓
Final Result
```

### Cost Analysis

- Llama calls: FREE (10-11 calls per decision)
- OpenAI: ~$0.001 per decision (500 tokens)
- Total cost: Essentially free with massive validation improvement

### Key Innovation

**The validation text is MORE important than the multiple choice answer.** It reveals:
- What they really think
- Where they're lying to themselves
- What they're not saying
- How clearly they understand

This makes StepOver v3.5 a true psychological X-ray machine that sees through self-deception to reveal predetermined decisions.

---

**StepOver v3.5**: Where your words reveal more than your choices, and every story leads to the same destiny.