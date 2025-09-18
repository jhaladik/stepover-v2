/**
 * Decision Physics Engine
 * Maps 7-dimensional decision vectors to verdicts using research-validated weights
 */

export type EntropyVector = [number, number, number, number, number, number, number];

export type Verdict = 'stepOver' | 'pickUp';

export type Pattern =
  | 'analysis_paralysis'  // High cognitive load + high uncertainty
  | 'sunk_cost_trap'      // High loss aversion + past time investment
  | 'fomo'                // High options + time pressure
  | 'status_quo_bias'     // Low all dimensions - inertia
  | 'social_proof'        // High social influence
  | 'identity_threat'     // High identity + loss aversion
  | 'opportunity_cost'    // High options + moderate uncertainty
  | 'risk_aversion'       // High loss + high uncertainty
  | 'complex';            // Mixed signals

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
   * Identify the primary pattern in the decision based on behavioral economics
   */
  getPattern(vector: EntropyVector): Pattern {
    const [loss, uncertain, time, options, identity, social, cognitive] = vector;

    // Calculate pattern scores based on research
    const patternScores: Record<Pattern, number> = {
      'analysis_paralysis': (cognitive * 0.5 + uncertain * 0.3 + options * 0.2),
      'sunk_cost_trap': (loss * 0.4 + time * 0.4 + cognitive * 0.2),
      'fomo': (options * 0.4 + time * 0.3 + social * 0.3),
      'status_quo_bias': (1 - Math.max(loss, uncertain, time, options, identity, social, cognitive)),
      'social_proof': (social * 0.6 + identity * 0.2 + uncertain * 0.2),
      'identity_threat': (identity * 0.5 + loss * 0.3 + social * 0.2),
      'opportunity_cost': (options * 0.5 + uncertain * 0.3 + cognitive * 0.2),
      'risk_aversion': (loss * 0.5 + uncertain * 0.5),
      'complex': 0.5  // Base score for mixed patterns
    };

    // Find the dominant pattern
    let maxScore = 0;
    let dominantPattern: Pattern = 'complex';

    for (const [pattern, score] of Object.entries(patternScores)) {
      if (score > maxScore && score > 0.6) {  // Threshold for pattern detection
        maxScore = score;
        dominantPattern = pattern as Pattern;
      }
    }

    return dominantPattern;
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
      analysis_paralysis: {
        stepOver: "Perfect information doesn't exist. Your overthinking is the decision.",
        pickUp: "Set a deadline. More analysis won't improve the outcome."
      },
      sunk_cost_trap: {
        stepOver: "Past investments are gone. Don't throw good money after bad.",
        pickUp: "Sometimes persistence pays off. Is the original thesis still valid?"
      },
      fomo: {
        stepOver: "Missing out is inevitable. Focus on what you're choosing, not losing.",
        pickUp: "Time-sensitive opportunities require quick action. Trust your instincts."
      },
      status_quo_bias: {
        stepOver: "Inaction is a choice. Is comfort worth stagnation?",
        pickUp: "If it's not broken, maybe it doesn't need fixing."
      },
      social_proof: {
        stepOver: "The crowd isn't always wise. What do YOU think?",
        pickUp: "Social validation matters for social outcomes. Consider the context."
      },
      identity_threat: {
        stepOver: "This threatens who you think you are. That might be necessary.",
        pickUp: "Honor your core values. Authenticity has long-term rewards."
      },
      opportunity_cost: {
        stepOver: "Every yes means multiple no's. Choose deliberately.",
        pickUp: "The best option is clear. Don't let perfect be the enemy of good."
      },
      risk_aversion: {
        stepOver: "Fear of loss is twice as powerful as hope for gain. Adjust accordingly.",
        pickUp: "Some risks are worth taking. Is this one of them?"
      },
      complex: {
        stepOver: "Complexity often masks simpler truths. What's the core issue?",
        pickUp: "Complex decisions require complex thinking. Take your time."
      }
    };

    return advice[pattern][verdict];
  }
}