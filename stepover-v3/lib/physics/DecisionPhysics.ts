/**
 * Decision Physics Engine
 * Maps 7-dimensional decision vectors to verdicts using research-validated weights
 */

export type EntropyVector = [number, number, number, number, number, number, number];

export type Verdict = 'stepOver' | 'pickUp';

export type Pattern =
  | 'rumination'
  | 'identity_crisis'
  | 'opportunity'
  | 'threat'
  | 'experiment'
  | 'social_pressure'
  | 'complex';

export interface DecisionResult {
  verdict: Verdict;
  pattern: Pattern;
  score: number;
  vector: EntropyVector;
  interpretation: string;
}

export class DecisionPhysics {
  // Research-validated weights for each dimension
  private readonly weights = {
    lossFrame: 0.25,        // Highest - loss aversion is strongest bias
    uncertainty: 0.15,
    timeHorizon: 0.20,      // High - permanent vs temporary
    optionValue: 0.15,
    identityFit: 0.10,
    socialDimension: 0.05,  // Lower - external validation
    cognitiveLoad: 0.10     // Rumination indicator
  };

  /**
   * Determine verdict from entropy vector using hard rules and weighted scoring
   */
  determineVerdict(vector: EntropyVector): Verdict {
    const [loss, uncertain, time, options, identity, social, cognitive] = vector;

    // PICK UP conditions (research-backed hard rules)
    if (loss > 0.7 && time > 0.7) return 'pickUp';  // High stakes + permanent
    if (options < 0.3 && uncertain < 0.3) return 'pickUp';  // Opens doors + clear
    if (identity < 0.3 && cognitive < 0.3) return 'pickUp';  // Aligned + clear mind

    // STEP OVER conditions (research-backed hard rules)
    if (cognitive > 0.7 && uncertain > 0.7) return 'stepOver';  // Rumination + unknown
    if (identity > 0.7) return 'stepOver';  // Values violation
    if (loss < 0.3 && time < 0.3) return 'stepOver';  // Low stakes + temporary

    // For edge cases, use weighted scoring
    const score = this.calculateWeightedScore(vector);
    return score > 0.5 ? 'pickUp' : 'stepOver';
  }

  /**
   * Calculate weighted score from entropy vector
   */
  calculateWeightedScore(vector: EntropyVector): number {
    const weights = Object.values(this.weights);
    let score = 0;

    for (let i = 0; i < vector.length; i++) {
      score += vector[i] * weights[i];
    }

    return score;
  }

  /**
   * Identify the primary pattern in the decision
   */
  getPattern(vector: EntropyVector): Pattern {
    const [loss, uncertain, time, options, identity, social, cognitive] = vector;

    const patterns: Record<Pattern, boolean> = {
      'rumination': cognitive > 0.7,
      'identity_crisis': identity > 0.7,
      'opportunity': options < 0.3 && uncertain < 0.3,
      'threat': loss > 0.7 && time > 0.7,
      'experiment': loss < 0.3 && time < 0.3,
      'social_pressure': social > 0.7 && identity > 0.5,
      'complex': false  // Default if no pattern matches
    };

    // Return the first matching pattern
    for (const [pattern, matches] of Object.entries(patterns)) {
      if (matches) {
        return pattern as Pattern;
      }
    }

    return 'complex';
  }

  /**
   * Generate human-readable interpretation of the vector
   */
  interpretVector(vector: EntropyVector): string {
    const [loss, uncertain, time, options, identity, social, cognitive] = vector;

    const factors = [];

    if (loss > 0.7) factors.push('high stakes');
    if (uncertain > 0.7) factors.push('deep uncertainty');
    if (time > 0.7) factors.push('permanent consequences');
    if (options < 0.3) factors.push('opens opportunities');
    if (identity > 0.7) factors.push('values conflict');
    if (social > 0.7) factors.push('social pressure');
    if (cognitive > 0.7) factors.push('mental overload');

    if (factors.length === 0) {
      factors.push('balanced considerations');
    }

    return `Decision characterized by ${factors.join(', ')}`;
  }

  /**
   * Complete analysis of a decision vector
   */
  analyzeDecision(vector: EntropyVector): DecisionResult {
    const verdict = this.determineVerdict(vector);
    const pattern = this.getPattern(vector);
    const score = this.calculateWeightedScore(vector);
    const interpretation = this.interpretVector(vector);

    return {
      verdict,
      pattern,
      score,
      vector,
      interpretation
    };
  }

  /**
   * Get pattern-specific advice
   */
  getPatternAdvice(pattern: Pattern, verdict: Verdict): string {
    const advice: Record<Pattern, Record<Verdict, string>> = {
      rumination: {
        stepOver: "You're overthinking. The answer won't come from more analysis.",
        pickUp: "Your mind is processing something important. Give it the attention it needs."
      },
      identity_crisis: {
        stepOver: "This violates who you are. Honor your authentic self.",
        pickUp: "This challenges your identity in a necessary way. Growth requires discomfort."
      },
      opportunity: {
        stepOver: "Not every open door needs to be walked through.",
        pickUp: "Clear opportunities with low uncertainty deserve action."
      },
      threat: {
        stepOver: "Not all threats require response. Some dissipate on their own.",
        pickUp: "High-stakes permanent consequences demand your full attention."
      },
      experiment: {
        stepOver: "Low-stakes experiments can be distractions from what matters.",
        pickUp: "Low-risk experiments are how we learn. Try it."
      },
      social_pressure: {
        stepOver: "Others' opinions are clouding your judgment. Find your own truth.",
        pickUp: "Social consequences are real consequences. Consider them carefully."
      },
      complex: {
        stepOver: "Complexity often masks simpler truths. What's the core issue?",
        pickUp: "Complex decisions require complex thinking. Take your time."
      }
    };

    return advice[pattern][verdict];
  }
}