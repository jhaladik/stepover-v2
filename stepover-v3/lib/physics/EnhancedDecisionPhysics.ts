/**
 * Enhanced Decision Physics Engine v3.5
 * With validation-adjusted vectors and anti-bias processing
 */

import { EntropyVector, Verdict, Pattern, DecisionResult } from './DecisionPhysics';

export interface ValidationScore {
  dimension: string;
  originalValue: number;
  validationScore: number;
  adjustedValue: number;
  contradiction: boolean;
}

export interface EnhancedDecisionResult extends DecisionResult {
  validationScores: ValidationScore[];
  cleanFacts?: any;
  frames?: any;
  narratives?: any;
}

export class EnhancedDecisionPhysics {
  private readonly weights = {
    lossFrame: 0.25,
    uncertainty: 0.15,
    timeHorizon: 0.20,
    optionValue: 0.15,
    identityFit: 0.10,
    socialDimension: 0.05,
    cognitiveLoad: 0.10
  };

  private readonly dimensionIds = [
    'lossFrame',
    'uncertainty',
    'timeHorizon',
    'optionValue',
    'identityFit',
    'socialDimension',
    'cognitiveLoad'
  ];

  /**
   * Adjust vector values based on validation scores
   */
  adjustVectorWithValidation(
    originalVector: EntropyVector,
    validationScores: number[]
  ): { adjustedVector: EntropyVector; validationDetails: ValidationScore[] } {
    const adjustedVector: number[] = [];
    const validationDetails: ValidationScore[] = [];

    for (let i = 0; i < 7; i++) {
      const originalValue = originalVector[i];
      const validationScore = validationScores[i];
      let adjustedValue: number;
      let actualValidationScore: number;

      // Handle unvalidated case (-1 or undefined)
      if (validationScore === -1 || validationScore === undefined) {
        // No validation performed - keep original value
        adjustedValue = originalValue;
        actualValidationScore = -1; // Mark as unvalidated
      } else if (validationScore < 0.3) {
        // Major contradiction detected - heavily reduce confidence
        adjustedValue = originalValue * 0.5;
        actualValidationScore = validationScore;
      } else if (validationScore < 0.5) {
        // Mild contradiction - moderate reduction
        adjustedValue = originalValue * 0.75;
        actualValidationScore = validationScore;
      } else if (validationScore > 0.7) {
        // Strong confirmation - slight boost
        adjustedValue = Math.min(originalValue * 1.1, 1.0);
        actualValidationScore = validationScore;
      } else {
        // Neutral - keep original
        adjustedValue = originalValue;
        actualValidationScore = validationScore;
      }

      adjustedVector.push(adjustedValue);
      validationDetails.push({
        dimension: this.dimensionIds[i],
        originalValue,
        validationScore: actualValidationScore,
        adjustedValue,
        contradiction: actualValidationScore !== -1 && actualValidationScore < 0.3
      });
    }

    return {
      adjustedVector: adjustedVector as EntropyVector,
      validationDetails
    };
  }

  /**
   * Enhanced verdict determination with validation awareness
   */
  determineEnhancedVerdict(
    adjustedVector: EntropyVector,
    validationDetails: ValidationScore[]
  ): Verdict {
    const [loss, uncertain, time, options, identity, social, cognitive] = adjustedVector;

    // Count significant contradictions
    const contradictions = validationDetails.filter(v => v.contradiction).length;

    // If too many contradictions, lean toward stepOver (unreliable decision-making)
    if (contradictions >= 3) {
      console.log('Multiple contradictions detected - suggesting stepOver');
      return 'stepOver';
    }

    // Enhanced rules accounting for validation
    // PICK UP conditions (with validation confidence)
    if (loss > 0.6 && time > 0.6 && !validationDetails[0].contradiction) {
      return 'pickUp'; // High stakes + permanent (validated)
    }
    if (options < 0.3 && uncertain < 0.3 && !validationDetails[3].contradiction) {
      return 'pickUp'; // Opens doors + clear (validated)
    }
    if (identity < 0.3 && cognitive < 0.3) {
      return 'pickUp'; // Aligned + clear mind
    }

    // STEP OVER conditions (with validation awareness)
    if (cognitive > 0.6 && uncertain > 0.6) {
      return 'stepOver'; // Rumination + unknown
    }
    if (identity > 0.6 && validationDetails[4].contradiction) {
      return 'stepOver'; // Identity confusion detected
    }
    if (loss < 0.3 && time < 0.3) {
      return 'stepOver'; // Low stakes + temporary
    }

    // Weighted scoring for edge cases
    const score = this.calculateWeightedScore(adjustedVector);
    return score > 0.5 ? 'pickUp' : 'stepOver';
  }

  /**
   * Calculate weighted score from adjusted vector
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
   * Enhanced pattern detection considering validation
   */
  getEnhancedPattern(
    vector: EntropyVector,
    validationDetails: ValidationScore[]
  ): Pattern {
    const [loss, uncertain, time, options, identity, social, cognitive] = vector;

    // Check for self-deception pattern
    const selfDeceptionCount = validationDetails.filter(v => v.contradiction).length;
    if (selfDeceptionCount >= 3) {
      return 'complex'; // Too much self-deception to identify clear pattern
    }

    const patterns: Record<Pattern, boolean> = {
      'analysis_paralysis': cognitive > 0.6 && uncertain > 0.5 && !validationDetails[6].contradiction,
      'sunk_cost_trap': loss > 0.5 && time > 0.6 && cognitive > 0.4,
      'fomo': options > 0.6 && time > 0.5 && social > 0.4,
      'status_quo_bias': Math.max(loss, uncertain, time, options, identity, social, cognitive) < 0.4,
      'social_proof': social > 0.6 || validationDetails[5].contradiction,
      'identity_threat': identity > 0.6 || validationDetails[4].contradiction,
      'opportunity_cost': options > 0.6 && uncertain > 0.3 && uncertain < 0.7,
      'risk_aversion': loss > 0.6 && uncertain > 0.6,
      'complex': false
    };

    for (const [pattern, matches] of Object.entries(patterns)) {
      if (matches) {
        return pattern as Pattern;
      }
    }

    return 'complex';
  }

  /**
   * Generate enhanced interpretation with validation insights
   */
  interpretWithValidation(
    vector: EntropyVector,
    validationDetails: ValidationScore[]
  ): string {
    const [loss, uncertain, time, options, identity, social, cognitive] = vector;
    const factors = [];

    // Add standard factors
    if (loss > 0.6) factors.push('high stakes');
    if (uncertain > 0.6) factors.push('deep uncertainty');
    if (time > 0.6) factors.push('permanent consequences');
    if (options < 0.3) factors.push('opens opportunities');
    if (identity > 0.6) factors.push('values conflict');
    if (social > 0.6) factors.push('social pressure');
    if (cognitive > 0.6) factors.push('mental overload');

    // Add validation insights
    const contradictions = validationDetails.filter(v => v.contradiction);
    if (contradictions.length > 0) {
      factors.push(`self-deception in ${contradictions.map(c => c.dimension).join(', ')}`);
    }

    if (factors.length === 0) {
      factors.push('balanced considerations');
    }

    return `Decision characterized by ${factors.join(', ')}`;
  }

  /**
   * Complete enhanced analysis
   */
  analyzeEnhancedDecision(
    originalVector: EntropyVector,
    validationScores: number[],
    cleanFacts?: any,
    frames?: any,
    narratives?: any
  ): EnhancedDecisionResult {
    const { adjustedVector, validationDetails } = this.adjustVectorWithValidation(
      originalVector,
      validationScores
    );

    const verdict = this.determineEnhancedVerdict(adjustedVector, validationDetails);
    const pattern = this.getEnhancedPattern(adjustedVector, validationDetails);
    const score = this.calculateWeightedScore(adjustedVector);
    const interpretation = this.interpretWithValidation(adjustedVector, validationDetails);

    return {
      verdict,
      pattern,
      score,
      vector: adjustedVector,
      interpretation,
      validationScores: validationDetails,
      cleanFacts,
      frames,
      narratives
    };
  }

  /**
   * Get validation-aware advice
   */
  getEnhancedAdvice(
    pattern: Pattern,
    verdict: Verdict,
    validationDetails: ValidationScore[]
  ): string {
    const contradictions = validationDetails.filter(v => v.contradiction);

    if (contradictions.length >= 3) {
      return verdict === 'stepOver'
        ? "Your conflicting responses reveal deep uncertainty. Step back until clarity emerges."
        : "Despite internal contradictions, the core pattern demands attention. Proceed with awareness.";
    }

    // Use standard advice with validation awareness
    const baseAdvice = this.getPatternAdvice(pattern, verdict);

    if (contradictions.length > 0) {
      const contradictedDimensions = contradictions.map(c => c.dimension).join(', ');
      return `${baseAdvice} Note: Your responses show uncertainty in ${contradictedDimensions}.`;
    }

    return baseAdvice;
  }

  private getPatternAdvice(pattern: Pattern, verdict: Verdict): string {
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
        stepOver: "Multiple forces at play. Break it down to the essential question.",
        pickUp: "Embrace the complexity. Simple answers to complex problems are usually wrong."
      }
    };

    return advice[pattern][verdict];
  }
}