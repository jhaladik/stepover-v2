'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';

interface LandingScreenProps {
  onStart: (query: string) => void;
}

const examples = [
  "Should I quit my job?",
  "Should I text my ex?",
  "Should I start this business?",
  "Should I move to a new city?",
  "Should I confront them about it?",
  "Should I take this risk?"
];

export function LandingScreen({ onStart }: LandingScreenProps) {
  const [query, setQuery] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim().length > 3) {
      onStart(query);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="max-w-2xl w-full"
      >
        <h1 className="text-6xl font-bold text-center mb-4 bg-gradient-to-r from-stepover-accent to-stepover-info bg-clip-text text-transparent">
          StepOver v3
        </h1>
        <p className="text-xl text-gray-400 text-center mb-12">
          Decision Physics: Your position in 7-dimensional space reveals your verdict
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="relative">
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="What decision are you facing?"
              className="w-full p-6 bg-stepover-dark border border-gray-700 rounded-2xl text-white text-lg resize-none h-32 focus:outline-none focus:border-stepover-accent transition-all"
              autoFocus
            />
            <div className="absolute bottom-2 right-2 text-xs text-gray-500">
              {query.length}/500
            </div>
          </div>

          <motion.button
            type="submit"
            disabled={query.trim().length <= 3}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            className={`w-full py-4 rounded-xl font-semibold text-lg transition-all ${
              query.trim().length > 3
                ? 'bg-gradient-to-r from-stepover-accent to-stepover-info text-black hover:shadow-lg hover:shadow-stepover-accent/25'
                : 'bg-gray-800 text-gray-500 cursor-not-allowed'
            }`}
          >
            Begin Entropy Assessment
          </motion.button>
        </form>

        <div className="mt-12">
          <p className="text-sm text-gray-500 text-center mb-4">Example decisions:</p>
          <div className="flex flex-wrap gap-2 justify-center">
            {examples.map((example) => (
              <button
                key={example}
                onClick={() => setQuery(example)}
                className="px-4 py-2 bg-stepover-dark border border-gray-700 rounded-lg text-sm text-gray-400 hover:text-white hover:border-stepover-accent transition-all"
              >
                {example}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-16 text-center">
          <p className="text-xs text-gray-600">
            Based on research from Kahneman, Tversky, Taleb, March, Cialdini, and Simon
          </p>
        </div>
      </motion.div>
    </div>
  );
}