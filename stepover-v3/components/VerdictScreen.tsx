'use client';

import { motion } from 'framer-motion';
import { DecisionPhysics, EntropyVector } from '@/lib/physics/DecisionPhysics';
import { RadarChart } from './RadarChart';
import { PerspectivesView } from './PerspectivesView';

interface VerdictScreenProps {
  query: string;
  vector: EntropyVector;
  probeAnswers: Record<string, string>;
  onReset: () => void;
}

export function VerdictScreen({ query, vector, probeAnswers, onReset }: VerdictScreenProps) {
  const physics = new DecisionPhysics();
  const result = physics.analyzeDecision(vector);
  const advice = physics.getPatternAdvice(result.pattern, result.verdict);

  const verdictColors = {
    stepOver: 'text-stepover-danger',
    pickUp: 'text-stepover-accent'
  };

  const verdictIcons = {
    stepOver: '🚶',
    pickUp: '💎'
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen p-8"
    >
      <div className="max-w-6xl mx-auto">
        {/* Verdict Reveal */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <div className="text-8xl mb-4">{verdictIcons[result.verdict]}</div>
          <h1 className={`text-6xl font-bold mb-4 ${verdictColors[result.verdict]}`}>
            {result.verdict === 'stepOver' ? 'STEP OVER' : 'PICK UP'}
          </h1>

          <p className="text-xl text-gray-400 mb-2">
            Pattern Detected: <span className="text-white font-semibold">{result.pattern}</span>
          </p>

          <p className="text-lg text-gray-500 max-w-2xl mx-auto">
            {result.interpretation}
          </p>
        </motion.div>

        {/* Decision Query Reminder */}
        <div className="mb-8 p-6 bg-stepover-dark border border-gray-700 rounded-xl">
          <p className="text-sm text-gray-500 mb-2">Your decision:</p>
          <p className="text-xl text-white">{query}</p>
        </div>

        {/* Core Advice */}
        <motion.div
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3 }}
          className="mb-12 p-8 bg-gradient-to-r from-stepover-dark to-stepover-darker border border-stepover-accent rounded-xl"
        >
          <h3 className="text-2xl font-bold text-stepover-accent mb-4">Core Revelation</h3>
          <p className="text-xl text-white mb-4">{advice}</p>
          <p className="text-lg text-gray-400">
            {result.verdict === 'stepOver'
              ? "Release this mental loop and focus on what's concrete and actionable."
              : "Trust your clarity and take action. The path is clearer than you think."}
          </p>
        </motion.div>

        {/* Visualization and Data */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Radar Chart */}
          <motion.div
            initial={{ x: -20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-stepover-dark border border-gray-700 rounded-xl p-6"
          >
            <h3 className="text-xl font-bold text-white mb-4">Decision Coordinates</h3>
            <RadarChart vector={vector} />
            <div className="mt-4 text-sm text-gray-500">
              Weighted Score: {result.score.toFixed(3)}
            </div>
          </motion.div>

          {/* Vector Details */}
          <motion.div
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-stepover-dark border border-gray-700 rounded-xl p-6"
          >
            <h3 className="text-xl font-bold text-white mb-4">Entropy Breakdown</h3>
            <div className="space-y-3">
              {['Loss Frame', 'Uncertainty', 'Time Horizon', 'Option Value', 'Identity Fit', 'Social', 'Cognitive Load'].map((label, i) => (
                <div key={label} className="flex justify-between items-center">
                  <span className="text-gray-400">{label}:</span>
                  <div className="flex items-center gap-2">
                    <div className="w-32 bg-gray-800 rounded-full h-2">
                      <div
                        className="h-2 rounded-full bg-gradient-to-r from-stepover-accent to-stepover-info"
                        style={{ width: `${vector[i] * 100}%` }}
                      />
                    </div>
                    <span className="text-white font-mono w-12 text-right">
                      {vector[i].toFixed(1)}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Philosophical Perspectives */}
        <PerspectivesView
          query={query}
          verdict={result.verdict}
          pattern={result.pattern}
          vector={vector}
        />

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="flex gap-4 justify-center mt-12"
        >
          <button
            onClick={onReset}
            className="px-8 py-3 bg-stepover-dark border border-gray-700 rounded-lg text-white hover:border-stepover-accent transition-all"
          >
            Analyze Another Decision
          </button>
          <button
            onClick={() => {
              // TODO: Implement sharing
              console.log('Share result');
            }}
            className="px-8 py-3 bg-gradient-to-r from-stepover-accent to-stepover-info rounded-lg text-black font-semibold hover:shadow-lg hover:shadow-stepover-accent/25 transition-all"
          >
            Share Result
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}