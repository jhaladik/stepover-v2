'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { EntropyVector, Verdict, Pattern } from '@/lib/physics/DecisionPhysics';

interface PerspectivesViewProps {
  query: string;
  verdict: Verdict;
  pattern: Pattern;
  vector: EntropyVector;
}

interface Perspective {
  name: string;
  icon: string;
  text: string;
  accuracy?: number;
}

export function PerspectivesView({ query, verdict, pattern, vector }: PerspectivesViewProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [perspectives, setPerspectives] = useState<Perspective[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchPerspectives();
  }, [query, verdict, pattern, vector]);

  const fetchPerspectives = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query,
          vector,
          verdict,
          pattern
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to fetch perspectives');
      }

      const data = await response.json();

      // Transform API response to perspective array
      const formattedPerspectives: Perspective[] = [
        {
          name: 'Buddhist',
          icon: '☸️',
          text: data.perspectives.buddhist.text,
          accuracy: data.perspectives.buddhist.accuracy
        },
        {
          name: 'Stoic',
          icon: '🏛️',
          text: data.perspectives.stoic.text,
          accuracy: data.perspectives.stoic.accuracy
        },
        {
          name: 'Jungian',
          icon: '🎭',
          text: data.perspectives.jungian.text,
          accuracy: data.perspectives.jungian.accuracy
        },
        {
          name: 'Game Theory',
          icon: '🎲',
          text: data.perspectives.gameTheory.text,
          accuracy: data.perspectives.gameTheory.accuracy
        },
        {
          name: 'Evolutionary',
          icon: '🧬',
          text: data.perspectives.evolutionary.text,
          accuracy: data.perspectives.evolutionary.accuracy
        }
      ];

      setPerspectives(formattedPerspectives);
      setError(null);
    } catch (err) {
      console.error('Error fetching perspectives:', err);
      setError('Failed to load AI perspectives');
      // Use fallback perspectives
      setPerspectives(getFallbackPerspectives());
    } finally {
      setLoading(false);
    }
  };

  const getFallbackPerspectives = (): Perspective[] => [
    {
      name: 'Buddhist',
      icon: '☸️',
      text: verdict === 'stepOver'
        ? `This grasping creates suffering. The decision loops because you seek certainty where none exists. Release attachment to the outcome.`
        : `This moment of clarity deserves action. Your awareness of the stakes shows readiness. Move with mindful intention.`,
      accuracy: 87
    },
    {
      name: 'Stoic',
      icon: '🏛️',
      text: verdict === 'stepOver'
        ? `You cannot control the outcome, only your response. This mental energy could serve better purposes. Focus on what's within your power.`
        : `The path of virtue is clear. Act according to your values, accepting whatever follows. Courage is acting despite uncertainty.`,
      accuracy: 85
    },
    {
      name: 'Jungian',
      icon: '🎭',
      text: verdict === 'stepOver'
        ? `Your shadow speaks through this indecision. What you resist persists. The real work lies in understanding why this matters so much.`
        : `This decision represents individuation. Your conscious and unconscious align here. Trust the Self that emerges.`,
      accuracy: 79
    },
    {
      name: 'Game Theory',
      icon: '🎲',
      text: verdict === 'stepOver'
        ? `The expected value is negative. Multiple Nash equilibria exist, but none dominate. Waiting for more information is optimal.`
        : `Clear dominant strategy detected. The payoff matrix favors action. Delaying reduces expected utility.`,
      accuracy: 92
    },
    {
      name: 'Evolutionary',
      icon: '🧬',
      text: verdict === 'stepOver'
        ? `Your threat detection system misfires here. This isn't a survival issue but your brain treats it as one. Override the false alarm.`
        : `Adaptive pressure favors action. This pattern recognition served your ancestors. Trust your evolved intuition.`,
      accuracy: 81
    }
  ];

  const nextPerspective = () => {
    setCurrentIndex((prev) => (prev + 1) % perspectives.length);
  };

  const prevPerspective = () => {
    setCurrentIndex((prev) => (prev - 1 + perspectives.length) % perspectives.length);
  };

  if (loading) {
    return (
      <div className="mb-12 text-center">
        <h3 className="text-2xl font-bold text-white mb-6">
          Generating Philosophical Perspectives...
        </h3>
        <div className="flex justify-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-stepover-accent"></div>
        </div>
      </div>
    );
  }

  if (perspectives.length === 0) {
    return null;
  }

  return (
    <motion.div
      initial={{ y: 20, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 0.7 }}
      className="mb-12"
    >
      <h3 className="text-2xl font-bold text-white mb-6 text-center">
        AI-Generated Philosophical Perspectives
        {error && (
          <span className="text-sm text-yellow-500 block mt-1">
            (Using fallback perspectives)
          </span>
        )}
      </h3>

      <div className="relative bg-stepover-dark border border-gray-700 rounded-xl p-8">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="text-4xl">{perspectives[currentIndex].icon}</span>
                <h4 className="text-xl font-bold text-stepover-accent">
                  {perspectives[currentIndex].name}
                </h4>
              </div>
              {perspectives[currentIndex].accuracy && (
                <div className="text-sm text-gray-500">
                  Confidence: {perspectives[currentIndex].accuracy}%
                </div>
              )}
            </div>

            <p className="text-lg text-white leading-relaxed">
              {perspectives[currentIndex].text}
            </p>
          </motion.div>
        </AnimatePresence>

        {/* Navigation */}
        <div className="flex justify-between mt-6">
          <button
            onClick={prevPerspective}
            className="p-2 text-gray-500 hover:text-white transition-colors"
          >
            ← Previous
          </button>

          <div className="flex gap-2">
            {perspectives.map((_, i) => (
              <button
                key={i}
                onClick={() => setCurrentIndex(i)}
                className={`w-2 h-2 rounded-full transition-all ${
                  i === currentIndex
                    ? 'bg-stepover-accent w-6'
                    : 'bg-gray-600 hover:bg-gray-500'
                }`}
              />
            ))}
          </div>

          <button
            onClick={nextPerspective}
            className="p-2 text-gray-500 hover:text-white transition-colors"
          >
            Next →
          </button>
        </div>
      </div>

      {/* All Perspectives Grid (Optional View) */}
      <details className="mt-4">
        <summary className="cursor-pointer text-sm text-gray-500 hover:text-white transition-colors">
          View all perspectives at once
        </summary>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
          {perspectives.map((perspective) => (
            <div
              key={perspective.name}
              className="p-4 bg-stepover-dark border border-gray-700 rounded-lg"
            >
              <div className="flex items-center gap-2 mb-2">
                <span className="text-2xl">{perspective.icon}</span>
                <h5 className="font-semibold text-stepover-accent">
                  {perspective.name}
                </h5>
                {perspective.accuracy && (
                  <span className="text-xs text-gray-500 ml-auto">
                    {perspective.accuracy}%
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-300">{perspective.text}</p>
            </div>
          ))}
        </div>
      </details>

      <div className="text-center mt-6 text-xs text-gray-600">
        Powered by GPT-4o-mini • Perspectives tailored to your decision context
      </div>
    </motion.div>
  );
}