'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { DimensionAssessment } from './DimensionAssessment';
import { ProcessingScreen } from './ProcessingScreen';
import { VerdictScreen } from './VerdictScreen';
import { dimensions } from '@/lib/dimensions/dimensions';
import { EntropyVector, DecisionPhysics } from '@/lib/physics/DecisionPhysics';
import { EnhancedDecisionPhysics } from '@/lib/physics/EnhancedDecisionPhysics';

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
  const [validationScores, setValidationScores] = useState<number[]>([]);
  const [probeAnswers, setProbeAnswers] = useState<Record<string, string>>({});
  const [enhancedResult, setEnhancedResult] = useState<any>(null);

  const handleDimensionComplete = (value: number, probeAnswer: string, validationScore: number = 0.5) => {
    const newVector = [...vector, value];
    const newValidationScores = [...validationScores, validationScore];

    setVector(newVector);
    setValidationScores(newValidationScores);
    setProbeAnswers({ ...probeAnswers, [dimensions[currentStep].id]: probeAnswer });

    if (currentStep < dimensions.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      // All dimensions complete, start processing
      setFlowState('processing');

      // Call debiasing on the original query (in an async IIFE)
      (async () => {
        let debiasData = null;
        try {
          const debiasResponse = await fetch('/api/debias', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              query,
              probeAnswers
            })
          });

          if (debiasResponse.ok) {
            debiasData = await debiasResponse.json();
            console.log('Debiasing complete:', debiasData);
          }
        } catch (error) {
          console.error('Debiasing failed:', error);
        }

        // Use enhanced physics with validation and debiasing
        const enhancedPhysics = new EnhancedDecisionPhysics();
        const result = enhancedPhysics.analyzeEnhancedDecision(
          newVector as EntropyVector,
          newValidationScores,
          debiasData?.cleanFacts,
          debiasData?.frames,
          debiasData?.narratives
        );

        setEnhancedResult(result);
        onComplete(result.vector);

        // Simulate processing time
        setTimeout(() => {
          setFlowState('verdict');
        }, 3000);
      })();
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
      setVector(vector.slice(0, -1));
      setValidationScores(validationScores.slice(0, -1));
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
            vector={enhancedResult?.vector || vector as EntropyVector}
            probeAnswers={probeAnswers}
            enhancedResult={enhancedResult}
            onReset={onReset}
          />
        )}
      </AnimatePresence>
    </div>
  );
}