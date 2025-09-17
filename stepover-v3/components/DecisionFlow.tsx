'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DimensionAssessment } from './DimensionAssessment';
import { ProcessingScreen } from './ProcessingScreen';
import { VerdictScreen } from './VerdictScreen';
import { dimensions } from '@/lib/dimensions/dimensions';
import { EntropyVector, DecisionPhysics } from '@/lib/physics/DecisionPhysics';

interface DecisionFlowProps {
  query: string;
  onComplete: (vector: EntropyVector) => void;
  onReset: () => void;
}

type FlowState = 'assessment' | 'processing' | 'verdict';

export function DecisionFlow({ query, onComplete, onReset }: DecisionFlowProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [flowState, setFlowState] = useState<FlowState>('assessment');
  const [vector, setVector] = useState<number[]>([]);
  const [probeAnswers, setProbeAnswers] = useState<Record<string, string>>({});

  const handleDimensionComplete = (value: number, probeAnswer: string) => {
    const newVector = [...vector, value];
    setVector(newVector);
    setProbeAnswers({ ...probeAnswers, [dimensions[currentStep].id]: probeAnswer });

    if (currentStep < dimensions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // All dimensions complete, start processing
      setFlowState('processing');
      const completeVector = newVector as EntropyVector;
      onComplete(completeVector);

      // Simulate processing time
      setTimeout(() => {
        setFlowState('verdict');
      }, 3000);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setVector(vector.slice(0, -1));
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Progress Bar */}
      {flowState === 'assessment' && (
        <div className="fixed top-0 left-0 right-0 h-1 bg-gray-800 z-50">
          <motion.div
            className="h-full bg-gradient-to-r from-stepover-accent to-stepover-info"
            initial={{ width: '0%' }}
            animate={{ width: `${((currentStep + 1) / dimensions.length) * 100}%` }}
            transition={{ duration: 0.3 }}
          />
        </div>
      )}

      <AnimatePresence mode="wait">
        {flowState === 'assessment' && (
          <DimensionAssessment
            key={currentStep}
            dimension={dimensions[currentStep]}
            stepNumber={currentStep + 1}
            totalSteps={dimensions.length}
            query={query}
            onComplete={handleDimensionComplete}
            onBack={currentStep > 0 ? handleBack : undefined}
          />
        )}

        {flowState === 'processing' && (
          <ProcessingScreen
            key="processing"
            vector={vector as EntropyVector}
          />
        )}

        {flowState === 'verdict' && (
          <VerdictScreen
            key="verdict"
            query={query}
            vector={vector as EntropyVector}
            probeAnswers={probeAnswers}
            onReset={onReset}
          />
        )}
      </AnimatePresence>
    </div>
  );
}