'use client';

import { motion } from 'framer-motion';
import { EntropyVector } from '@/lib/physics/DecisionPhysics';

interface ProcessingScreenProps {
  vector: EntropyVector;
}

export function ProcessingScreen({ vector }: ProcessingScreenProps) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="min-h-screen flex flex-col items-center justify-center p-8"
    >
      <div className="max-w-2xl w-full text-center">
        {/* Quantum Animation */}
        <div className="mb-12 relative h-48 flex items-center justify-center">
          <motion.div
            className="absolute w-32 h-32 rounded-full bg-gradient-to-r from-stepover-accent to-stepover-info"
            animate={{
              scale: [1, 1.2, 0.8, 1],
              rotate: [0, 180, 360],
              opacity: [0.8, 0.5, 1, 0.8],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut"
            }}
          />
          <motion.div
            className="absolute w-24 h-24 rounded-full bg-stepover-dark border-2 border-stepover-accent"
            animate={{
              scale: [1, 0.8, 1.3, 1],
              rotate: [0, -180, -360],
            }}
            transition={{
              duration: 2,
              repeat: Infinity,
              ease: "easeInOut",
              delay: 0.2
            }}
          />
        </div>

        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="text-3xl font-bold text-white mb-4"
        >
          Calculating your position in decision space...
        </motion.h2>

        {/* Show Vector */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1 }}
          className="mt-8 p-4 bg-stepover-dark border border-gray-700 rounded-lg"
        >
          <p className="text-sm text-gray-500 mb-2">Entropy Coordinates:</p>
          <div className="flex justify-center gap-2">
            {vector.map((value, index) => (
              <motion.span
                key={index}
                initial={{ opacity: 0, scale: 0 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 1.2 + index * 0.1 }}
                className="px-3 py-1 bg-stepover-darker rounded text-stepover-accent font-mono"
              >
                {value.toFixed(1)}
              </motion.span>
            ))}
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2 }}
          className="mt-8 text-gray-500 text-sm"
        >
          Applying Decision Physics Engine...
        </motion.p>
      </div>
    </motion.div>
  );
}