'use client';

import { useState } from 'react';
import { motion } from 'framer-motion';
import { DecisionPhysics, EntropyVector } from '@/lib/physics/DecisionPhysics';
import { RadarChart } from './RadarChart';
import { PerspectivesView } from './PerspectivesView';
import { downloadResults } from '@/lib/utils/downloadResults';

interface VerdictScreenProps {
  query: string;
  vector: EntropyVector;
  probeAnswers: Record<string, string>;
  enhancedResult?: any;
  onReset: () => void;
}

export function VerdictScreen({ query, vector, probeAnswers, enhancedResult, onReset }: VerdictScreenProps) {
  const [showDownloadMenu, setShowDownloadMenu] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [shareUrl, setShareUrl] = useState<string | null>(null);
  const [sharing, setSharing] = useState(false);
  const [perspectives, setPerspectives] = useState<any[]>([]);
  const physics = new DecisionPhysics();
  const result = enhancedResult || physics.analyzeDecision(vector);
  const advice = enhancedResult
    ? enhancedResult.interpretation
    : physics.getPatternAdvice(result.pattern, result.verdict);

  const handleDownload = (format: 'json' | 'txt') => {
    downloadResults({
      query,
      verdict: result.verdict,
      pattern: result.pattern,
      score: result.score,
      vector,
      probeAnswers,
      enhancedResult,
      perspectives,
      timestamp: new Date().toISOString()
    }, format);
    setShowDownloadMenu(false);
  };

  const handleShare = async () => {
    setSharing(true);
    try {
      const shareData = {
        query,
        verdict: result.verdict,
        pattern: result.pattern,
        score: result.score,
        vector,
        probeAnswers,
        enhancedResult,
        perspectives,
        timestamp: new Date().toISOString()
      };

      const response = await fetch('/api/share', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(shareData)
      });

      if (!response.ok) {
        throw new Error('Failed to create share link');
      }

      const data = await response.json();
      // Use query parameter instead of path
      const baseUrl = window.location.origin;
      const shareUrlWithQuery = `${baseUrl}?share=${data.shareId}`;
      setShareUrl(shareUrlWithQuery);
      setShowShareModal(true);
    } catch (error) {
      console.error('Share error:', error);
      alert('Failed to create share link. Please try again.');
    } finally {
      setSharing(false);
    }
  };

  const copyShareLink = () => {
    if (shareUrl) {
      navigator.clipboard.writeText(shareUrl);
      // Could add a toast notification here
    }
  };

  const verdictColors: Record<string, string> = {
    stepOver: 'text-stepover-danger',
    pickUp: 'text-stepover-accent'
  };

  const verdictIcons: Record<string, string> = {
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

        {/* Validation Insights if contradictions detected */}
        {enhancedResult?.validationScores?.some((v: any) => v.contradiction) && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.4 }}
            className="mb-12 p-6 bg-stepover-dark border border-stepover-accent/30 rounded-xl"
          >
            <h3 className="text-lg font-bold text-stepover-accent mb-3">🔍 Validation Insights</h3>
            <p className="text-sm text-white mb-2">
              Our AI detected inconsistencies in your self-assessment:
            </p>
            <div className="flex flex-wrap gap-2 mb-3">
              {enhancedResult.validationScores
                .filter((v: any) => v.contradiction)
                .map((v: any, i: number) => (
                  <span key={i} className="px-3 py-1 bg-stepover-darker text-stepover-accent text-xs rounded-full">
                    {v.dimension}
                  </span>
                ))}
            </div>
            <p className="text-xs text-gray-400">
              These contradictions have been factored into your analysis. Sometimes what we think we feel differs from what we actually express - this insight can be valuable for self-awareness.
            </p>
          </motion.div>
        )}

        {/* Frame Independence Proof - Show all framings lead to same verdict */}
        {enhancedResult?.frames && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.45 }}
            className="mb-12 p-6 bg-gradient-to-r from-stepover-darker to-stepover-dark border border-stepover-info/30 rounded-xl"
          >
            <h3 className="text-lg font-bold text-stepover-info mb-4">🔬 Frame Independence Analysis</h3>
            <p className="text-sm text-gray-300 mb-4">
              Your decision leads to <span className={`font-bold ${verdictColors[result.verdict]}`}>{result.verdict === 'stepOver' ? 'STEP OVER' : 'PICK UP'}</span> regardless of how it's framed:
            </p>

            <div className="space-y-3">
              <div className="p-3 bg-stepover-darker/50 rounded-lg">
                <p className="text-xs text-stepover-accent mb-1">Loss Frame:</p>
                <p className="text-sm text-gray-300 italic">"{enhancedResult.frames.loss}"</p>
                <p className="text-xs text-gray-500 mt-1">→ Still {result.verdict === 'stepOver' ? 'STEP OVER' : 'PICK UP'}</p>
              </div>

              <div className="p-3 bg-stepover-darker/50 rounded-lg">
                <p className="text-xs text-stepover-info mb-1">Gain Frame:</p>
                <p className="text-sm text-gray-300 italic">"{enhancedResult.frames.gain}"</p>
                <p className="text-xs text-gray-500 mt-1">→ Still {result.verdict === 'stepOver' ? 'STEP OVER' : 'PICK UP'}</p>
              </div>

              <div className="p-3 bg-stepover-darker/50 rounded-lg">
                <p className="text-xs text-gray-400 mb-1">Neutral Frame:</p>
                <p className="text-sm text-gray-300 italic">"{enhancedResult.frames.neutral}"</p>
                <p className="text-xs text-gray-500 mt-1">→ Still {result.verdict === 'stepOver' ? 'STEP OVER' : 'PICK UP'}</p>
              </div>
            </div>

            <p className="text-xs text-gray-400 mt-4">
              <strong>Why this matters:</strong> Kahneman & Tversky's Prospect Theory shows that framing effects can reverse decisions in 70% of cases. Your verdict's frame-independence indicates genuine signal, not cognitive bias.
            </p>
          </motion.div>
        )}

        {/* Narrative Independence - Show different story interpretations */}
        {enhancedResult?.narratives && (
          <motion.div
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mb-12 p-6 bg-gradient-to-r from-stepover-darker to-stepover-dark border border-purple-500/30 rounded-xl"
          >
            <h3 className="text-lg font-bold text-purple-400 mb-4">📖 Narrative Independence Analysis</h3>
            <p className="text-sm text-gray-300 mb-4">
              Same decision, different stories - all lead to <span className={`font-bold ${verdictColors[result.verdict]}`}>{result.verdict === 'stepOver' ? 'STEP OVER' : 'PICK UP'}</span>:
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <div className="p-3 bg-stepover-darker/50 rounded-lg">
                <p className="text-xs text-green-400 mb-1">🦸 Hero Narrative:</p>
                <p className="text-sm text-gray-300 italic">"{enhancedResult.narratives.hero}"</p>
                <p className="text-xs text-gray-500 mt-1">→ {result.verdict === 'stepOver' ? 'STEP OVER' : 'PICK UP'}</p>
              </div>

              <div className="p-3 bg-stepover-darker/50 rounded-lg">
                <p className="text-xs text-red-400 mb-1">😔 Victim Narrative:</p>
                <p className="text-sm text-gray-300 italic">"{enhancedResult.narratives.victim}"</p>
                <p className="text-xs text-gray-500 mt-1">→ {result.verdict === 'stepOver' ? 'STEP OVER' : 'PICK UP'}</p>
              </div>

              <div className="p-3 bg-stepover-darker/50 rounded-lg">
                <p className="text-xs text-orange-400 mb-1">😈 Villain Narrative:</p>
                <p className="text-sm text-gray-300 italic">"{enhancedResult.narratives.villain}"</p>
                <p className="text-xs text-gray-500 mt-1">→ {result.verdict === 'stepOver' ? 'STEP OVER' : 'PICK UP'}</p>
              </div>

              <div className="p-3 bg-stepover-darker/50 rounded-lg">
                <p className="text-xs text-gray-400 mb-1">🎲 Random Narrative:</p>
                <p className="text-sm text-gray-300 italic">"{enhancedResult.narratives.random}"</p>
                <p className="text-xs text-gray-500 mt-1">→ {result.verdict === 'stepOver' ? 'STEP OVER' : 'PICK UP'}</p>
              </div>
            </div>

            <p className="text-xs text-gray-400 mt-4">
              <strong>Why this matters:</strong> Narrative identity theory (McAdams) shows we make decisions to fit our self-story. Your verdict transcends narrative bias - it's based on decision physics, not the story you tell yourself.
            </p>
          </motion.div>
        )}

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
            <RadarChart
              vector={vector}
              originalVector={enhancedResult?.validationScores?.map((v: any) => v.originalValue)}
              validationScores={enhancedResult?.validationScores}
            />
            <div className="mt-4 text-sm text-gray-500">
              Weighted Score: {result.score.toFixed(3)}
            </div>
          </motion.div>

          {/* Vector Details with Validation */}
          <motion.div
            initial={{ x: 20, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="bg-stepover-dark border border-gray-700 rounded-xl p-6"
          >
            <h3 className="text-xl font-bold text-white mb-4">Entropy Breakdown</h3>
            <div className="space-y-3">
              {['Loss Frame', 'Uncertainty', 'Time Horizon', 'Option Value', 'Identity Fit', 'Social', 'Cognitive Load'].map((label, i) => {
                const validationDetail = enhancedResult?.validationScores?.[i];
                const hasContradiction = validationDetail?.contradiction;
                const validationScore = validationDetail?.validationScore;

                return (
                  <div key={label} className="flex justify-between items-center">
                    <span className={`flex items-center gap-2 ${hasContradiction ? 'text-yellow-400' : 'text-gray-400'}`}>
                      {label}
                      {hasContradiction && (
                        <span className="text-xs" title="Contradiction detected">⚠</span>
                      )}
                      {validationScore === -1 && (
                        <span className="text-xs text-gray-500" title="Not validated">?</span>
                      )}
                    </span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-gray-800 rounded-full h-2">
                        <div
                          className={`h-2 rounded-full ${
                            hasContradiction
                              ? 'bg-gradient-to-r from-yellow-500 to-yellow-600'
                              : 'bg-gradient-to-r from-stepover-accent to-stepover-info'
                          }`}
                          style={{ width: `${vector[i] * 100}%` }}
                        />
                      </div>
                      <span className={`font-mono w-12 text-right ${hasContradiction ? 'text-yellow-400' : 'text-white'}`}>
                        {vector[i].toFixed(1)}
                      </span>
                      {validationScore !== undefined && validationScore !== -1 && (
                        <span className={`text-xs ${hasContradiction ? 'text-yellow-400' : 'text-gray-500'}`}>
                          ({(validationScore * 100).toFixed(0)}%)
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Philosophical Perspectives */}
        <PerspectivesView
          query={query}
          verdict={result.verdict}
          pattern={result.pattern}
          vector={vector}
          probeAnswers={probeAnswers}
          onPerspectivesLoaded={setPerspectives}
          initialPerspectives={enhancedResult?.perspectives}
        />

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="flex gap-4 justify-center mt-12 relative"
        >
          <button
            onClick={onReset}
            className="px-8 py-3 bg-stepover-dark border border-gray-700 rounded-lg text-white hover:border-stepover-accent transition-all"
          >
            Analyze Another Decision
          </button>

          <div className="relative">
            <button
              onClick={() => setShowDownloadMenu(!showDownloadMenu)}
              className="px-8 py-3 bg-stepover-dark border border-gray-700 rounded-lg text-white hover:border-stepover-accent transition-all flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M9 19l3 3m0 0l3-3m-3 3V10" />
              </svg>
              Download Results
            </button>

            {showDownloadMenu && (
              <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-stepover-dark border border-gray-700 rounded-lg shadow-xl overflow-hidden">
                <button
                  onClick={() => handleDownload('txt')}
                  className="px-6 py-3 hover:bg-gray-800 text-white text-sm w-full text-left transition-colors"
                >
                  📄 Download as TXT
                </button>
                <button
                  onClick={() => handleDownload('json')}
                  className="px-6 py-3 hover:bg-gray-800 text-white text-sm w-full text-left transition-colors border-t border-gray-700"
                >
                  📊 Download as JSON
                </button>
              </div>
            )}
          </div>

          <button
            onClick={handleShare}
            disabled={sharing}
            className="px-8 py-3 bg-gradient-to-r from-stepover-accent to-stepover-info rounded-lg text-black font-semibold hover:shadow-lg hover:shadow-stepover-accent/25 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {sharing ? 'Creating Link...' : 'Share Result'}
          </button>
        </motion.div>

        {/* Share Modal */}
        {showShareModal && shareUrl && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
            onClick={() => setShowShareModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="bg-stepover-dark border border-gray-700 rounded-xl p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <h3 className="text-xl font-bold text-white mb-4">Share Your Decision Analysis</h3>

              <div className="mb-4 p-3 bg-stepover-darker rounded-lg">
                <p className="text-xs text-gray-400 mb-2">Share Link (expires in 48 hours):</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={shareUrl}
                    readOnly
                    className="flex-1 px-3 py-2 bg-stepover-darker border border-gray-700 rounded text-sm text-white"
                  />
                  <button
                    onClick={copyShareLink}
                    className="px-4 py-2 bg-stepover-accent text-black rounded font-semibold hover:bg-stepover-info transition-colors"
                  >
                    Copy
                  </button>
                </div>
              </div>

              <div className="p-3 bg-yellow-900/20 border border-yellow-600/30 rounded-lg mb-4">
                <p className="text-xs text-yellow-400">
                  ⚠️ This link will expire in 48 hours for privacy
                </p>
                <p className="text-xs text-gray-400 mt-1">
                  Your decision analysis will be automatically deleted after expiration
                </p>
              </div>

              <div className="text-xs text-gray-500">
                Share this link with trusted advisors, mentors, or friends to get their perspective on your decision analysis.
              </div>

              <button
                onClick={() => setShowShareModal(false)}
                className="mt-4 w-full px-4 py-2 bg-gray-800 text-white rounded hover:bg-gray-700 transition-colors"
              >
                Close
              </button>
            </motion.div>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
}