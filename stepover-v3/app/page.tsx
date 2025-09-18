'use client';

import { useState, useEffect, Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { DecisionFlow } from '@/components/DecisionFlow';
import { LandingScreen } from '@/components/LandingScreen';
import { VerdictScreen } from '@/components/VerdictScreen';
import { EntropyVector } from '@/lib/physics/DecisionPhysics';

function HomeContent() {
  const searchParams = useSearchParams();
  const shareId = searchParams.get('share');

  const [started, setStarted] = useState(false);
  const [query, setQuery] = useState('');
  const [vector, setVector] = useState<EntropyVector | null>(null);
  const [sharedData, setSharedData] = useState<any>(null);
  const [loadingShare, setLoadingShare] = useState(false);

  useEffect(() => {
    if (shareId) {
      loadSharedDecision(shareId);
    }
  }, [shareId]);

  const loadSharedDecision = async (id: string) => {
    setLoadingShare(true);
    try {
      const response = await fetch(`/api/share/${id}`);
      const data = await response.json();

      if (data.success && data.data) {
        // Ensure perspectives are in enhancedResult for proper display
        const sharedDecision = data.data;
        if (sharedDecision.perspectives && sharedDecision.enhancedResult) {
          sharedDecision.enhancedResult.perspectives = sharedDecision.perspectives;
        }
        setSharedData(sharedDecision);
      }
    } catch (error) {
      console.error('Failed to load shared decision:', error);
    } finally {
      setLoadingShare(false);
    }
  };

  const handleStart = (decisionQuery: string) => {
    setQuery(decisionQuery);
    setStarted(true);
  };

  const handleReset = () => {
    // Clear share parameter from URL
    if (shareId) {
      window.history.pushState({}, '', '/');
    }
    setStarted(false);
    setQuery('');
    setVector(null);
    setSharedData(null);
  };

  // Show loading while fetching shared data
  if (loadingShare) {
    return (
      <div className="flex-grow bg-gradient-to-b from-stepover-darker to-stepover-dark flex items-center justify-center min-h-[calc(100vh-5rem)]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-stepover-accent mx-auto mb-4"></div>
          <p className="text-white">Loading shared decision...</p>
        </div>
      </div>
    );
  }

  // Show shared decision if available
  if (sharedData) {
    return (
      <div className="flex-grow bg-gradient-to-b from-stepover-darker to-stepover-dark">
        <div className="bg-stepover-dark border-b border-gray-700 p-4">
          <div className="max-w-6xl mx-auto flex items-center justify-between">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🔗</span>
              <div>
                <h3 className="text-sm font-semibold text-stepover-accent">Shared Decision Analysis</h3>
                <p className="text-xs text-gray-400">
                  Created {new Date(sharedData.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
            <button
              onClick={handleReset}
              className="px-4 py-2 bg-stepover-darker border border-gray-700 rounded-lg text-sm text-white hover:border-stepover-accent transition-all"
            >
              Analyze Your Decision
            </button>
          </div>
        </div>
        <VerdictScreen
          query={sharedData.query}
          vector={sharedData.vector}
          probeAnswers={sharedData.probeAnswers}
          enhancedResult={sharedData.enhancedResult}
          onReset={handleReset}
        />
      </div>
    );
  }

  return (
    <div className="flex-grow bg-gradient-to-b from-stepover-darker to-stepover-dark">
      {!started ? (
        <LandingScreen onStart={handleStart} />
      ) : (
        <DecisionFlow
          query={query}
          onComplete={(v) => setVector(v)}
          onReset={handleReset}
        />
      )}
    </div>
  );
}

export default function Home() {
  return (
    <Suspense fallback={
      <div className="flex-grow bg-gradient-to-b from-stepover-darker to-stepover-dark flex items-center justify-center min-h-[calc(100vh-5rem)]">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-stepover-accent"></div>
      </div>
    }>
      <HomeContent />
    </Suspense>
  );
}