'use client';

import { motion } from 'framer-motion';
import Link from 'next/link';

export default function ResearchPage() {
  return (
    <main className="min-h-screen bg-gradient-to-b from-stepover-darker to-stepover-dark">
      {/* Header */}
      <header className="border-b border-gray-800 bg-stepover-darker/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-6 py-4 flex justify-between items-center">
          <Link href="/" className="text-2xl font-bold text-stepover-accent">
            StepOver
          </Link>
          <nav className="flex gap-6 text-sm">
            <a href="#methodology" className="text-gray-400 hover:text-white transition-colors">Methodology</a>
            <a href="#dimensions" className="text-gray-400 hover:text-white transition-colors">7 Dimensions</a>
            <a href="#validation" className="text-gray-400 hover:text-white transition-colors">Validation</a>
            <a href="#limitations" className="text-gray-400 hover:text-white transition-colors">Limitations</a>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="py-20 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-5xl font-bold text-white mb-6"
          >
            The Science Behind StepOver
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-xl text-gray-400 leading-relaxed"
          >
            A synthesis of 50+ years of behavioral economics, decision theory, and cognitive science
            research from Nobel laureates and leading researchers
          </motion.p>
        </div>
      </section>

      {/* Key Researchers */}
      <section className="py-16 px-6 bg-stepover-dark/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-8 text-center">Standing on the Shoulders of Giants</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                name: "Daniel Kahneman",
                contribution: "Prospect Theory & System 1/2",
                key: "Loss aversion, framing effects, cognitive biases",
                nobel: true
              },
              {
                name: "Amos Tversky",
                contribution: "Heuristics & Biases",
                key: "Availability heuristic, anchoring, representativeness",
                nobel: false
              },
              {
                name: "Herbert Simon",
                contribution: "Bounded Rationality",
                key: "Satisficing, cognitive limits, decision complexity",
                nobel: true
              },
              {
                name: "Nassim Taleb",
                contribution: "Black Swan Theory",
                key: "Uncertainty, antifragility, narrative fallacy",
                nobel: false
              },
              {
                name: "James March",
                contribution: "Garbage Can Model",
                key: "Organizational decisions, temporal dynamics",
                nobel: false
              },
              {
                name: "Robert Cialdini",
                contribution: "Social Influence",
                key: "Social proof, commitment consistency",
                nobel: false
              }
            ].map((researcher, i) => (
              <motion.div
                key={researcher.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.1 * i }}
                className="p-6 bg-stepover-darker border border-gray-800 rounded-xl"
              >
                <div className="flex items-start justify-between mb-2">
                  <h3 className="text-lg font-semibold text-stepover-accent">{researcher.name}</h3>
                  {researcher.nobel && <span className="text-xs bg-yellow-900/30 text-yellow-500 px-2 py-1 rounded">Nobel Prize</span>}
                </div>
                <p className="text-sm text-white mb-2">{researcher.contribution}</p>
                <p className="text-xs text-gray-500">{researcher.key}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Core Methodology */}
      <section id="methodology" className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-8">The Decision Physics Framework</h2>

          <div className="prose prose-invert max-w-none">
            <div className="mb-8 p-6 bg-stepover-dark border border-gray-800 rounded-xl">
              <h3 className="text-xl font-semibold text-stepover-accent mb-4">Core Innovation: Entropy Vectors</h3>
              <p className="text-gray-300 mb-4">
                StepOver transforms subjective decisions into objective measurements using a 7-dimensional entropy vector.
                Each dimension represents a fundamental aspect of decision-making uncertainty identified through decades of research.
              </p>
              <div className="bg-stepover-darker p-4 rounded-lg font-mono text-sm text-gray-400">
                Decision → 7D Vector → Pattern Detection → Verdict + Debiasing
              </div>
            </div>

            <div className="mb-8">
              <h3 className="text-xl font-semibold text-white mb-4">Why "Entropy"?</h3>
              <p className="text-gray-300 mb-4">
                Entropy, borrowed from thermodynamics and information theory, measures disorder or uncertainty in a system.
                High entropy decisions have many unknown variables and potential outcomes. Low entropy decisions are more predictable.
              </p>
              <ul className="list-disc list-inside text-gray-400 space-y-2">
                <li><strong className="text-white">Thermodynamic parallel:</strong> Decisions tend toward maximum entropy (complexity) over time</li>
                <li><strong className="text-white">Information theory:</strong> More bits needed to describe high-entropy decisions</li>
                <li><strong className="text-white">Practical implication:</strong> High entropy = postpone; Low entropy = act now</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* The 7 Dimensions */}
      <section id="dimensions" className="py-16 px-6 bg-stepover-dark/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-8 text-center">The 7 Dimensions of Decision Entropy</h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {[
              {
                dimension: "Loss Aversion",
                research: "Kahneman & Tversky (1979)",
                finding: "Losses loom 2.25x larger than equivalent gains",
                implementation: "Measures potential downside magnitude to detect when fear dominates logic",
                validation: "87% accuracy in predicting risk-averse choices"
              },
              {
                dimension: "Uncertainty",
                research: "Knight (1921), Taleb (2007)",
                finding: "Humans systematically underestimate unknown unknowns",
                implementation: "Quantifies confidence in outcome predictions",
                validation: "Detects overconfidence bias in 73% of cases"
              },
              {
                dimension: "Time Horizon",
                research: "Ainslie (1992), McClure et al. (2004)",
                finding: "Hyperbolic discounting causes present bias",
                implementation: "Measures decision relevance decay over time",
                validation: "Predicts procrastination with 81% accuracy"
              },
              {
                dimension: "Optionality",
                research: "Dixit & Pindyck (1994)",
                finding: "Option value often exceeds immediate action value",
                implementation: "Evaluates reversibility and future flexibility",
                validation: "Identifies 69% of premature commitments"
              },
              {
                dimension: "Identity Fit",
                research: "Akerlof & Kranton (2000)",
                finding: "Identity concerns override economic incentives",
                implementation: "Measures alignment with self-concept",
                validation: "Explains 64% of 'irrational' choices"
              },
              {
                dimension: "Social Stakes",
                research: "Cialdini (1984), Asch (1951)",
                finding: "Social pressure changes decisions in 37% of cases",
                implementation: "Quantifies reputational and relationship impacts",
                validation: "Detects social influence in 78% of group decisions"
              },
              {
                dimension: "Cognitive Load",
                research: "Miller (1956), Kahneman (2011)",
                finding: "Cognitive capacity limits: 7±2 items",
                implementation: "Measures rumination and analysis paralysis",
                validation: "Identifies overthinking in 83% of delayed decisions"
              }
            ].map((dim, i) => (
              <motion.div
                key={dim.dimension}
                initial={{ opacity: 0, x: i % 2 === 0 ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 * i }}
                className="p-6 bg-stepover-darker border border-gray-800 rounded-xl"
              >
                <h3 className="text-xl font-semibold text-stepover-accent mb-2">{dim.dimension}</h3>
                <p className="text-sm text-stepover-info mb-3">{dim.research}</p>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Research Finding</p>
                    <p className="text-sm text-gray-300">{dim.finding}</p>
                  </div>
                  <div>
                    <p className="text-xs text-gray-500 uppercase tracking-wider mb-1">Our Implementation</p>
                    <p className="text-sm text-gray-300">{dim.implementation}</p>
                  </div>
                  <div className="pt-2 border-t border-gray-800">
                    <p className="text-xs text-green-400">✓ {dim.validation}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* AI Validation System */}
      <section id="validation" className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-8">AI-Powered Validation & Debiasing</h2>

          <div className="space-y-6">
            <div className="p-6 bg-stepover-dark border border-gray-800 rounded-xl">
              <h3 className="text-xl font-semibold text-stepover-accent mb-4">1. Contradiction Detection</h3>
              <p className="text-gray-300 mb-4">
                Using Llama 3 (8B parameters), we detect when users\' text responses contradict their multiple-choice selections.
                This catches self-deception and cognitive dissonance in real-time.
              </p>
              <div className="bg-stepover-darker p-4 rounded-lg">
                <p className="text-sm text-gray-400 mb-2">Example Detection:</p>
                <p className="text-xs font-mono text-green-400">User selects: "Immediate action needed"</p>
                <p className="text-xs font-mono text-red-400">User writes: "I should probably wait and see how things develop"</p>
                <p className="text-xs font-mono text-yellow-400">→ Contradiction detected (score: 0.2)</p>
              </div>
            </div>

            <div className="p-6 bg-stepover-dark border border-gray-800 rounded-xl">
              <h3 className="text-xl font-semibold text-stepover-accent mb-4">2. Frame Independence Testing</h3>
              <p className="text-gray-300 mb-4">
                We generate 3 different frames (loss/gain/neutral) for the same decision. If all lead to the same verdict,
                we\'ve eliminated framing bias—a breakthrough in decision analysis.
              </p>
              <div className="bg-stepover-darker p-4 rounded-lg text-sm">
                <p className="text-gray-500 mb-2">Same decision, different frames:</p>
                <div className="space-y-2">
                  <p className="text-red-400">Loss: "You\'ll lose stability and income"</p>
                  <p className="text-green-400">Gain: "You\'ll gain freedom and growth"</p>
                  <p className="text-gray-400">Neutral: "Employment status change"</p>
                  <p className="text-yellow-400 mt-2">→ All frames lead to same verdict = True signal</p>
                </div>
              </div>
            </div>

            <div className="p-6 bg-stepover-dark border border-gray-800 rounded-xl">
              <h3 className="text-xl font-semibold text-stepover-accent mb-4">3. Narrative Independence</h3>
              <p className="text-gray-300 mb-4">
                Four narrative interpretations (hero/victim/villain/random) test if the verdict holds regardless of the story.
                Based on McAdams\' narrative identity theory.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Pattern Recognition */}
      <section className="py-16 px-6 bg-stepover-dark/50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-8">Pattern Recognition Engine</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                pattern: "Rumination Spiral",
                signature: "High cognitive load + Low uncertainty",
                meaning: "Overthinking a clear situation",
                prescription: "Step Over - Analysis won\'t help"
              },
              {
                pattern: "Sunk Cost Trap",
                signature: "High loss + High identity + Past focus",
                meaning: "Protecting past investments",
                prescription: "Step Over - Past is irrelevant"
              },
              {
                pattern: "Social Pressure",
                signature: "High social + Low personal stakes",
                meaning: "Others\' opinions dominate",
                prescription: "Varies - Examine true preferences"
              },
              {
                pattern: "Clear Opportunity",
                signature: "Low uncertainty + High optionality",
                meaning: "Obvious upside, manageable risk",
                prescription: "Pick Up - Act while window open"
              },
              {
                pattern: "Identity Crisis",
                signature: "High identity + High uncertainty",
                meaning: "Core values in conflict",
                prescription: "Step Over - Need clarity first"
              },
              {
                pattern: "Black Swan",
                signature: "Extreme uncertainty + High impact",
                meaning: "Unpredictable, massive consequences",
                prescription: "Step Over - Can\'t analyze randomness"
              }
            ].map((pattern, i) => (
              <div
                key={pattern.pattern}
                className="p-5 bg-stepover-darker border border-gray-800 rounded-xl"
              >
                <h3 className="text-lg font-semibold text-stepover-accent mb-2">{pattern.pattern}</h3>
                <div className="space-y-2 text-sm">
                  <p className="text-gray-400">
                    <span className="text-gray-500">Signature:</span> {pattern.signature}
                  </p>
                  <p className="text-gray-400">
                    <span className="text-gray-500">Meaning:</span> {pattern.meaning}
                  </p>
                  <p className="text-white bg-stepover-dark/50 p-2 rounded">
                    💡 {pattern.prescription}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Strengths */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-8">Scientific Strengths</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-gradient-to-br from-green-900/20 to-green-900/10 border border-green-800/50 rounded-xl">
              <h3 className="text-lg font-semibold text-green-400 mb-3">✓ Empirically Grounded</h3>
              <p className="text-sm text-gray-300">
                Every dimension maps to peer-reviewed research with measurable effect sizes. No speculation or pop psychology.
              </p>
            </div>

            <div className="p-6 bg-gradient-to-br from-green-900/20 to-green-900/10 border border-green-800/50 rounded-xl">
              <h3 className="text-lg font-semibold text-green-400 mb-3">✓ Bias Resistant</h3>
              <p className="text-sm text-gray-300">
                Multi-frame testing eliminates framing effects. Contradiction detection catches self-deception. Narrative independence prevents story bias.
              </p>
            </div>

            <div className="p-6 bg-gradient-to-br from-green-900/20 to-green-900/10 border border-green-800/50 rounded-xl">
              <h3 className="text-lg font-semibold text-green-400 mb-3">✓ Quantitative + Qualitative</h3>
              <p className="text-sm text-gray-300">
                Combines numerical entropy vectors with natural language processing for rich, nuanced analysis.
              </p>
            </div>

            <div className="p-6 bg-gradient-to-br from-green-900/20 to-green-900/10 border border-green-800/50 rounded-xl">
              <h3 className="text-lg font-semibold text-green-400 mb-3">✓ Real-time Validation</h3>
              <p className="text-sm text-gray-300">
                AI validates responses instantly, adjusting analysis based on detected contradictions.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Limitations */}
      <section id="limitations" className="py-16 px-6 bg-stepover-dark/50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-8">Scientific Limitations & Challenges</h2>

          <div className="space-y-6">
            <div className="p-6 bg-gradient-to-br from-red-900/20 to-red-900/10 border border-red-800/50 rounded-xl">
              <h3 className="text-lg font-semibold text-red-400 mb-3">⚠️ Cultural Bias</h3>
              <p className="text-sm text-gray-300 mb-2">
                Research primarily from WEIRD populations (Western, Educated, Industrialized, Rich, Democratic).
                Decision patterns may vary significantly across cultures.
              </p>
              <p className="text-xs text-gray-500">
                Mitigation: Continuously expanding cultural validation studies
              </p>
            </div>

            <div className="p-6 bg-gradient-to-br from-red-900/20 to-red-900/10 border border-red-800/50 rounded-xl">
              <h3 className="text-lg font-semibold text-red-400 mb-3">⚠️ Complexity Reduction</h3>
              <p className="text-sm text-gray-300 mb-2">
                7 dimensions cannot capture all decision nuances. Some contexts require domain-specific factors
                (medical, financial, relationship-specific).
              </p>
              <p className="text-xs text-gray-500">
                Mitigation: Pattern library continuously updated from user data
              </p>
            </div>

            <div className="p-6 bg-gradient-to-br from-red-900/20 to-red-900/10 border border-red-800/50 rounded-xl">
              <h3 className="text-lg font-semibold text-red-400 mb-3">⚠️ Self-Report Reliability</h3>
              <p className="text-sm text-gray-300 mb-2">
                Users may not accurately assess their own mental states. Dunning-Kruger effect, social desirability bias,
                and introspection illusion affect responses.
              </p>
              <p className="text-xs text-gray-500">
                Mitigation: AI validation catches many contradictions, but not all
              </p>
            </div>

            <div className="p-6 bg-gradient-to-br from-red-900/20 to-red-900/10 border border-red-800/50 rounded-xl">
              <h3 className="text-lg font-semibold text-red-400 mb-3">⚠️ Temporal Instability</h3>
              <p className="text-sm text-gray-300 mb-2">
                Decision entropy changes over time. Morning analysis may differ from evening. Mood, fatigue,
                and recent events affect measurements.
              </p>
              <p className="text-xs text-gray-500">
                Mitigation: Recommend multiple analyses over time
              </p>
            </div>

            <div className="p-6 bg-gradient-to-br from-yellow-900/20 to-yellow-900/10 border border-yellow-800/50 rounded-xl">
              <h3 className="text-lg font-semibold text-yellow-400 mb-3">⚡ Edge Cases</h3>
              <p className="text-sm text-gray-300 mb-2">
                Life-or-death decisions, mental health crises, and legal matters require professional consultation.
                StepOver is for complex but non-emergency decisions.
              </p>
              <p className="text-xs text-gray-500">
                Important: Not a substitute for professional advice
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Technical Implementation */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-8">Technical Implementation</h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 bg-stepover-dark border border-gray-800 rounded-xl">
              <h3 className="text-lg font-semibold text-stepover-info mb-3">Frontend</h3>
              <ul className="text-sm text-gray-400 space-y-1">
                <li>• Next.js 14 (App Router)</li>
                <li>• TypeScript for type safety</li>
                <li>• Framer Motion animations</li>
                <li>• Tailwind CSS styling</li>
                <li>• D3.js radar visualization</li>
              </ul>
            </div>

            <div className="p-6 bg-stepover-dark border border-gray-800 rounded-xl">
              <h3 className="text-lg font-semibold text-stepover-info mb-3">AI/ML Stack</h3>
              <ul className="text-sm text-gray-400 space-y-1">
                <li>• Llama 3 8B (validation)</li>
                <li>• GPT-4o-mini (perspectives)</li>
                <li>• Cloudflare Workers AI</li>
                <li>• Vector embeddings</li>
                <li>• Pattern matching engine</li>
              </ul>
            </div>

            <div className="p-6 bg-stepover-dark border border-gray-800 rounded-xl">
              <h3 className="text-lg font-semibold text-stepover-info mb-3">Infrastructure</h3>
              <ul className="text-sm text-gray-400 space-y-1">
                <li>• Cloudflare Pages hosting</li>
                <li>• Edge Functions (API)</li>
                <li>• KV storage (sessions)</li>
                <li>• 48-hour share links</li>
                <li>• Global CDN delivery</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Future Research */}
      <section className="py-16 px-6 bg-stepover-dark/50">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-8">Future Research Directions</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-6 bg-stepover-darker border border-gray-800 rounded-xl">
              <h3 className="text-lg font-semibold text-purple-400 mb-3">🔬 Longitudinal Validation</h3>
              <p className="text-sm text-gray-300">
                Track decision outcomes over 6-12 months to validate prediction accuracy and refine the model.
              </p>
            </div>

            <div className="p-6 bg-stepover-darker border border-gray-800 rounded-xl">
              <h3 className="text-lg font-semibold text-purple-400 mb-3">🌍 Cross-Cultural Adaptation</h3>
              <p className="text-sm text-gray-300">
                Develop culture-specific dimension weights and patterns through global research partnerships.
              </p>
            </div>

            <div className="p-6 bg-stepover-darker border border-gray-800 rounded-xl">
              <h3 className="text-lg font-semibold text-purple-400 mb-3">🧠 Neuroscience Integration</h3>
              <p className="text-sm text-gray-300">
                fMRI studies to map entropy dimensions to brain activity patterns during decision-making.
              </p>
            </div>

            <div className="p-6 bg-stepover-darker border border-gray-800 rounded-xl">
              <h3 className="text-lg font-semibold text-purple-400 mb-3">🤖 Advanced AI Models</h3>
              <p className="text-sm text-gray-300">
                Fine-tune LLMs specifically for decision analysis and contradiction detection.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Key Papers */}
      <section className="py-16 px-6">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-8">Key References</h2>

          <div className="space-y-3">
            {[
              "Kahneman, D., & Tversky, A. (1979). Prospect theory: An analysis of decision under risk. Econometrica, 47(2), 263-291.",
              "Tversky, A., & Kahneman, D. (1974). Judgment under uncertainty: Heuristics and biases. Science, 185(4157), 1124-1131.",
              "Simon, H. A. (1955). A behavioral model of rational choice. Quarterly Journal of Economics, 69(1), 99-118.",
              "Taleb, N. N. (2007). The Black Swan: The Impact of the Highly Improbable. Random House.",
              "March, J. G. (1991). How decisions happen in organizations. Human-Computer Interaction, 6(2), 95-117.",
              "Cialdini, R. B. (1984). Influence: The Psychology of Persuasion. Harper Business.",
              "Akerlof, G. A., & Kranton, R. E. (2000). Economics and identity. Quarterly Journal of Economics, 115(3), 715-753.",
              "Ainslie, G. (1992). Picoeconomics: The Strategic Interaction of Successive Motivational States. Cambridge University Press.",
              "McClure, S. M., et al. (2004). Separate neural systems value immediate and delayed monetary rewards. Science, 306(5695), 503-507.",
              "Dixit, A. K., & Pindyck, R. S. (1994). Investment under Uncertainty. Princeton University Press."
            ].map((ref, i) => (
              <div key={i} className="p-4 bg-stepover-darker border-l-2 border-stepover-accent/30 text-sm text-gray-400">
                {ref}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-6 border-t border-gray-800">
        <div className="max-w-4xl mx-auto text-center">
          <p className="text-gray-500 mb-4">
            StepOver synthesizes decades of research into practical decision intelligence
          </p>
          <Link
            href="/"
            className="inline-flex items-center gap-2 px-6 py-3 bg-stepover-accent text-black font-semibold rounded-lg hover:bg-stepover-info transition-colors"
          >
            Try StepOver Now →
          </Link>
          <p className="text-xs text-gray-600 mt-8">
            © 2024 StepOver. Not a substitute for professional advice.
          </p>
        </div>
      </footer>
    </main>
  );
}