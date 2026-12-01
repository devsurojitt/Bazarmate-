import React from 'react';
import { motion } from 'motion/react';
import { Scale, DollarSign, Sparkles, TrendingUp, Zap } from 'lucide-react';

interface AnimationProps {
  className?: string;
  interactive?: boolean;
}

export const CalculatorAnimation: React.FC<AnimationProps> = ({
  className = '',
  interactive = true,
}) => {
  return (
    <div
      className={`relative w-full max-w-sm aspect-square mx-auto flex flex-col items-center justify-center p-6 rounded-3xl bg-gradient-to-b from-slate-900/90 via-slate-900/60 to-purple-950/40 border border-purple-500/20 shadow-2xl shadow-purple-950/50 backdrop-blur-md overflow-hidden ${className}`}
    >
      {/* Background Animated Gradient Mesh Glow */}
      <motion.div
        animate={{
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -top-12 -left-12 w-48 h-48 bg-blue-500/20 rounded-full blur-3xl pointer-events-none"
      />
      <motion.div
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.3, 0.6, 0.3],
        }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
        className="absolute -bottom-12 -right-12 w-48 h-48 bg-purple-500/20 rounded-full blur-3xl pointer-events-none"
      />

      {/* Floating Particle Dots */}
      {[...Array(6)].map((_, i) => (
        <motion.div
          key={i}
          animate={{
            y: [0, -30, 0],
            x: [0, (i % 2 === 0 ? 15 : -15), 0],
            opacity: [0.2, 0.8, 0.2],
            scale: [0.8, 1.2, 0.8],
          }}
          transition={{
            duration: 3 + i,
            repeat: Infinity,
            delay: i * 0.5,
            ease: 'easeInOut',
          }}
          className={`absolute rounded-full pointer-events-none ${
            i % 2 === 0 ? 'bg-cyan-400 w-2 h-2' : 'bg-purple-400 w-2.5 h-2.5'
          }`}
          style={{
            top: `${20 + (i * 12)}%`,
            left: `${15 + (i * 14)}%`,
          }}
        />
      ))}

      {/* Central Interactive Balance Scale Animation */}
      <div className="relative z-10 flex flex-col items-center">
        {/* Tilting Balance Scale Beam */}
        <motion.div
          animate={interactive ? { rotate: [-4, 4, -4] } : {}}
          transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
          className="relative w-48 h-32 flex flex-col items-center justify-start"
        >
          {/* Top Beam */}
          <div className="w-full h-2 rounded-full bg-gradient-to-r from-blue-400 via-indigo-300 to-purple-400 shadow-sm shadow-indigo-500/50 relative">
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white ring-4 ring-indigo-500/40 shadow-md" />
          </div>

          {/* Left Weight Pan */}
          <motion.div
            animate={interactive ? { y: [4, -4, 4] } : {}}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute left-1 top-2 flex flex-col items-center"
          >
            <div className="w-0.5 h-14 bg-gradient-to-b from-blue-300/80 to-blue-500/40" />
            <div className="w-16 h-8 rounded-b-2xl bg-gradient-to-r from-blue-600 to-indigo-600 border border-blue-400/40 flex items-center justify-center shadow-lg text-white font-bold text-xs gap-1">
              <span className="text-[10px] uppercase tracking-wider text-blue-200">1.5 kg</span>
            </div>
          </motion.div>

          {/* Right Price Pan */}
          <motion.div
            animate={interactive ? { y: [-4, 4, -4] } : {}}
            transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute right-1 top-2 flex flex-col items-center"
          >
            <div className="w-0.5 h-14 bg-gradient-to-b from-purple-300/80 to-purple-500/40" />
            <div className="w-16 h-8 rounded-b-2xl bg-gradient-to-r from-indigo-600 to-purple-600 border border-purple-400/40 flex items-center justify-center shadow-lg text-white font-bold text-xs gap-0.5">
              <DollarSign className="w-3.5 h-3.5 text-purple-200" />
              <span>12.50</span>
            </div>
          </motion.div>
        </motion.div>

        {/* Pillar */}
        <div className="w-3 h-20 bg-gradient-to-b from-slate-400 via-slate-600 to-slate-800 rounded-t-full -mt-24 shadow-md" />
        <div className="w-24 h-3 bg-gradient-to-r from-blue-500 via-indigo-500 to-purple-600 rounded-full shadow-lg shadow-purple-500/30" />
      </div>

      {/* Floating Badges */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 2.5, repeat: Infinity, ease: 'easeInOut' }}
        className="mt-6 flex items-center gap-2 px-4 py-2 rounded-2xl bg-slate-900/80 border border-purple-500/30 text-white text-xs font-semibold shadow-xl"
      >
        <Zap className="w-4 h-4 text-cyan-400" />
        <span>Instant Unit Conversion & Sync</span>
        <Sparkles className="w-3.5 h-3.5 text-purple-400" />
      </motion.div>
    </div>
  );
};

export default CalculatorAnimation;
