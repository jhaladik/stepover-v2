'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { Dimension } from '@/lib/dimensions/dimensions';

interface DimensionAssessmentProps {
  dimension: Dimension;
  stepNumber: number;
  totalSteps: number;
  query: string;
  onComplete: (value: number, probeAnswer: string, validationScore?: number) => void;
  onBack?: () => void;
}

export function DimensionAssessment({
  dimension,
  stepNumber,
  totalSteps,
  query,
  onComplete,
  onBack
}: DimensionAssessmentProps) {
  const [selectedValue, setSelectedValue] = useState<number | null>(null);
  const [showProbe, setShowProbe] = useState(false);
  const [probeAnswer, setProbeAnswer] = useState('');
  const [validating, setValidating] = useState(false);
  const [validationScore, setValidationScore] = useState<number | null>(null);
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleOptionSelect = (value: number) => {
    setSelectedValue(value);
    setShowProbe(true);
  };

  const handleProbeSubmit = async () => {
    if (selectedValue !== null && probeAnswer) {
      setValidating(true);

      try {
        // Get the selected option label for validation
        const selectedOption = dimension.options.find(o => o.value === selectedValue);
        const userChoice = selectedOption?.label || '';

        // Call validation API with query for session management
        const response = await fetch('/api/validate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            dimension: dimension.id,
            userChoice,
            validationText: probeAnswer,
            query // Include query for session context
          })
        });

        if (response.ok) {
          const data = await response.json();

          if (data.validationScore === null) {
            // Validation service failed - proceed without validation
            setValidationError(data.error || 'Validation service unavailable');
            setValidationScore(null);
            // Use -1 to indicate unvalidated (not 0.5 which implies neutral)
            onComplete(selectedValue, probeAnswer, -1);
          } else {
            setValidationScore(data.validationScore);
            setValidationError(null);
            onComplete(selectedValue, probeAnswer, data.validationScore);
          }
        } else {
          // HTTP error - proceed without validation
          setValidationError('Validation service error');
          onComplete(selectedValue, probeAnswer, -1);
        }
      } catch (error) {
        console.error('Validation error:', error);
        // Network error - proceed without validation
        setValidationError('Network error during validation');
        onComplete(selectedValue, probeAnswer, -1);
      } finally {
        setValidating(false);
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="min-h-screen flex flex-col items-center justify-center p-8"
    >
      <div className="max-w-3xl w-full">
        {/* Header */}
        <div className="mb-8">
          <p className="text-sm text-gray-500 mb-2">
            Dimension {stepNumber} of {totalSteps}
          </p>
          <h2 className="text-3xl font-bold text-stepover-accent mb-2">
            {dimension.name}
          </h2>
          <p className="text-sm text-gray-400">{dimension.research}</p>
        </div>

        {/* User's Query Reminder */}
        <div className="mb-8 p-4 bg-stepover-dark border border-gray-700 rounded-lg">
          <p className="text-sm text-gray-500">Your decision:</p>
          <p className="text-white">{query}</p>
        </div>

        {/* Main Question */}
        <h3 className="text-2xl font-semibold mb-8 text-white">
          {dimension.question}
        </h3>

        {/* Options */}
        {!showProbe && (
          <div className="space-y-4">
            {dimension.options.map((option) => (
              <motion.button
                key={option.value}
                onClick={() => handleOptionSelect(option.value)}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`w-full p-6 text-left rounded-xl border transition-all ${
                  selectedValue === option.value
                    ? 'bg-stepover-accent border-stepover-accent text-black'
                    : 'bg-stepover-dark border-gray-700 hover:border-stepover-accent text-white'
                }`}
              >
                <div className="font-semibold mb-1">{option.label}</div>
                {option.description && (
                  <div className="text-sm opacity-80">{option.description}</div>
                )}
              </motion.button>
            ))}
          </div>
        )}

        {/* Probe Question */}
        {showProbe && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
          >
            <div className="p-4 bg-stepover-dark border border-stepover-accent rounded-lg">
              <p className="text-sm text-stepover-accent mb-1">You selected:</p>
              <p className="text-white font-semibold">
                {dimension.options.find(o => o.value === selectedValue)?.label}
              </p>
            </div>

            <h4 className="text-xl font-semibold text-white">
              {dimension.probe.question}
            </h4>

            {dimension.probe.type === 'text' ? (
              <textarea
                value={probeAnswer}
                onChange={(e) => setProbeAnswer(e.target.value)}
                className="w-full p-4 bg-stepover-dark border border-gray-700 rounded-lg text-white resize-none h-24 focus:outline-none focus:border-stepover-accent"
                placeholder="Be specific..."
                autoFocus
              />
            ) : (
              <div className="space-y-3">
                {dimension.probe.options?.map((option) => (
                  <button
                    key={option}
                    onClick={() => setProbeAnswer(option)}
                    className={`w-full p-4 rounded-lg border transition-all ${
                      probeAnswer === option
                        ? 'bg-stepover-accent border-stepover-accent text-black'
                        : 'bg-stepover-dark border-gray-700 hover:border-stepover-accent text-white'
                    }`}
                  >
                    {option}
                  </button>
                ))}
              </div>
            )}

            <motion.button
              onClick={handleProbeSubmit}
              disabled={!probeAnswer || validating}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className={`w-full py-4 rounded-xl font-semibold transition-all ${
                probeAnswer && !validating
                  ? 'bg-gradient-to-r from-stepover-accent to-stepover-info text-black'
                  : 'bg-gray-800 text-gray-500 cursor-not-allowed'
              }`}
            >
              {validating ? 'Validating Response...' : 'Continue to Next Dimension'}
            </motion.button>

            {(validationScore !== null || validationError) && (
              <div className="mt-4 p-3 bg-stepover-dark border border-gray-700 rounded-lg">
                {validationError ? (
                  <p className="text-sm text-yellow-400">
                    ⚠ Validation unavailable - proceeding without AI verification
                  </p>
                ) : validationScore !== null && (
                  <p className="text-sm text-gray-400">
                    Validation Score: {(validationScore * 100).toFixed(0)}%
                    {validationScore < 0.3 && ' - Contradiction detected'}
                    {validationScore > 0.7 && ' - Strong confirmation'}
                  </p>
                )}
              </div>
            )}
          </motion.div>
        )}

        {/* Navigation */}
        <div className="mt-8 flex justify-between">
          {onBack && (
            <button
              onClick={onBack}
              className="text-gray-500 hover:text-white transition-colors"
            >
              ← Previous
            </button>
          )}
        </div>
      </div>
    </motion.div>
  );
}