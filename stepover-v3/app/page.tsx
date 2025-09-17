'use client';

import { useState } from 'react';
import { DecisionFlow } from '@/components/DecisionFlow';
import { LandingScreen } from '@/components/LandingScreen';
import { EntropyVector } from '@/lib/physics/DecisionPhysics';

export default function Home() {
  const [started, setStarted] = useState(false);
  const [query, setQuery] = useState('');
  const [vector, setVector] = useState<EntropyVector | null>(null);

  const handleStart = (decisionQuery: string) => {
    setQuery(decisionQuery);
    setStarted(true);
  };

  const handleReset = () => {
    setStarted(false);
    setQuery('');
    setVector(null);
  };

  return (
    <main className="min-h-screen bg-gradient-to-b from-stepover-darker to-stepover-dark">
      {!started ? (
        <LandingScreen onStart={handleStart} />
      ) : (
        <DecisionFlow
          query={query}
          onComplete={(v) => setVector(v)}
          onReset={handleReset}
        />
      )}
    </main>
  );
}