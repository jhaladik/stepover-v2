/**
 * Utility functions for downloading decision analysis results
 */

import { EntropyVector } from '@/lib/physics/DecisionPhysics';
import { dimensions } from '@/lib/dimensions/dimensions';

interface DownloadData {
  query: string;
  verdict: string;
  pattern: string;
  score: number;
  vector: EntropyVector;
  probeAnswers: Record<string, string>;
  enhancedResult?: any;
  perspectives?: any[];
  timestamp: string;
}

export function generateJSONContent(data: DownloadData): string {
  const output = {
    metadata: {
      timestamp: data.timestamp,
      version: 'StepOver v3.5',
      exportDate: new Date().toISOString()
    },
    decision: {
      query: data.query,
      verdict: data.verdict,
      pattern: data.pattern,
      weightedScore: data.score
    },
    dimensions: dimensions.map((dim, i) => ({
      name: dim.name,
      id: dim.id,
      originalValue: data.enhancedResult?.validationScores?.[i]?.originalValue ?? data.vector[i],
      adjustedValue: data.vector[i],
      userChoice: dim.options.find(o =>
        Math.abs(o.value - (data.enhancedResult?.validationScores?.[i]?.originalValue ?? data.vector[i])) < 0.01
      )?.label || 'Unknown',
      probeAnswer: data.probeAnswers[dim.id] || '',
      validation: data.enhancedResult?.validationScores?.[i] ? {
        score: data.enhancedResult.validationScores[i].validationScore,
        contradiction: data.enhancedResult.validationScores[i].contradiction,
        adjustment: data.enhancedResult.validationScores[i].adjustedValue -
                   data.enhancedResult.validationScores[i].originalValue
      } : null
    })),
    analysis: {
      interpretation: data.enhancedResult?.interpretation || '',
      validationSummary: data.enhancedResult?.validationScores ? {
        totalContradictions: data.enhancedResult.validationScores.filter((v: any) => v.contradiction).length,
        contradictedDimensions: data.enhancedResult.validationScores
          .filter((v: any) => v.contradiction)
          .map((v: any) => v.dimension),
        averageValidation: data.enhancedResult.validationScores
          .filter((v: any) => v.validationScore !== -1)
          .reduce((sum: number, v: any, _: any, arr: any[]) =>
            sum + v.validationScore / arr.length, 0)
      } : null
    },
    aiFeatures: {
      debiasing: data.enhancedResult?.cleanFacts ? {
        cleanFacts: data.enhancedResult.cleanFacts,
        frames: data.enhancedResult.frames,
        narratives: data.enhancedResult.narratives
      } : null,
      philosophicalPerspectives: data.perspectives?.map(p => ({
        philosophy: p.name,
        icon: p.icon,
        interpretation: p.text,
        verdictAlignment: p.accuracy,
        scientificBasis: p.scientificBasis
      })) || null
    }
  };

  return JSON.stringify(output, null, 2);
}

export function generateTextContent(data: DownloadData): string {
  const lines: string[] = [];

  lines.push('STEPOVER DECISION ANALYSIS REPORT');
  lines.push('=' .repeat(50));
  lines.push(`Generated: ${new Date().toLocaleString()}`);
  lines.push('');

  lines.push('YOUR DECISION:');
  lines.push(`"${data.query}"`);
  lines.push('');

  lines.push('VERDICT:');
  lines.push(`${data.verdict === 'stepOver' ? 'STEP OVER' : 'PICK UP'}`);
  lines.push(`Pattern: ${data.pattern}`);
  lines.push(`Weighted Score: ${data.score.toFixed(3)}`);
  lines.push('');

  lines.push('INTERPRETATION:');
  lines.push(data.enhancedResult?.interpretation || 'Standard analysis applied');
  lines.push('');

  // Validation Summary
  if (data.enhancedResult?.validationScores) {
    const contradictions = data.enhancedResult.validationScores.filter((v: any) => v.contradiction);
    if (contradictions.length > 0) {
      lines.push('⚠ SELF-DECEPTION WARNING:');
      lines.push(`Contradictions detected in: ${contradictions.map((v: any) => v.dimension).join(', ')}`);
      lines.push('');
    }
  }

  lines.push('DIMENSIONAL ANALYSIS:');
  lines.push('-'.repeat(50));

  dimensions.forEach((dim, i) => {
    const validation = data.enhancedResult?.validationScores?.[i];
    const originalValue = validation?.originalValue ?? data.vector[i];
    const adjustedValue = data.vector[i];

    lines.push('');
    lines.push(`${i + 1}. ${dim.name.toUpperCase()}`);

    // Find user's choice
    const userChoice = dim.options.find(o => Math.abs(o.value - originalValue) < 0.01)?.label || 'Unknown';
    lines.push(`   Choice: ${userChoice}`);
    lines.push(`   Response: ${data.probeAnswers[dim.id] || 'No response'}`);
    lines.push(`   Entropy: ${originalValue.toFixed(2)}`);

    if (validation && validation.validationScore !== -1) {
      lines.push(`   Validation: ${(validation.validationScore * 100).toFixed(0)}%`);
      if (validation.contradiction) {
        lines.push(`   ⚠ Contradiction detected - value adjusted to ${adjustedValue.toFixed(2)}`);
      } else if (Math.abs(adjustedValue - originalValue) > 0.01) {
        lines.push(`   Adjusted to: ${adjustedValue.toFixed(2)}`);
      }
    }
  });

  // AI Features
  if (data.enhancedResult?.cleanFacts) {
    lines.push('');
    lines.push('');
    lines.push('AI DEBIASING ANALYSIS:');
    lines.push('-'.repeat(50));

    lines.push('');
    lines.push('CLEAN FACTS:');
    lines.push(JSON.stringify(data.enhancedResult.cleanFacts, null, 2));

    if (data.enhancedResult.frames) {
      lines.push('');
      lines.push('ALTERNATIVE FRAMES:');
      lines.push(`Loss Frame: ${data.enhancedResult.frames.loss}`);
      lines.push(`Gain Frame: ${data.enhancedResult.frames.gain}`);
      lines.push(`Neutral Frame: ${data.enhancedResult.frames.neutral}`);
    }

    if (data.enhancedResult.narratives) {
      lines.push('');
      lines.push('NARRATIVE INTERPRETATIONS:');
      lines.push(`Hero: ${data.enhancedResult.narratives.hero}`);
      lines.push(`Victim: ${data.enhancedResult.narratives.victim}`);
      lines.push(`Villain: ${data.enhancedResult.narratives.villain}`);
      lines.push(`Random: ${data.enhancedResult.narratives.random}`);
    }
  }

  // Philosophical Perspectives
  if (data.perspectives && data.perspectives.length > 0) {
    lines.push('');
    lines.push('');
    lines.push('PHILOSOPHICAL PERSPECTIVES:');
    lines.push('-'.repeat(50));

    data.perspectives.forEach(p => {
      lines.push('');
      lines.push(`${p.icon} ${p.name.toUpperCase()}:`);
      lines.push(p.text);
      if (p.accuracy !== undefined) {
        lines.push(`Verdict alignment: ${p.accuracy}%`);
      }
      if (p.scientificBasis) {
        lines.push(`Scientific basis: ${p.scientificBasis}`);
      }
    });
  }

  lines.push('');
  lines.push('-'.repeat(50));
  lines.push('End of Report');

  return lines.join('\n');
}

export function downloadResults(
  data: DownloadData,
  format: 'json' | 'txt' = 'json'
): void {
  const content = format === 'json'
    ? generateJSONContent(data)
    : generateTextContent(data);

  const blob = new Blob([content], {
    type: format === 'json' ? 'application/json' : 'text/plain'
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-').slice(0, -5);
  link.download = `stepover-decision-${timestamp}.${format}`;

  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);

  URL.revokeObjectURL(url);
}