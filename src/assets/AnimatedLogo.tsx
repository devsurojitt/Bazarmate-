import React from 'react';
import { motion } from 'motion/react';

interface AnimatedLogoProps {
  size?: number;
  className?: string;
}

export const AnimatedLogo: React.FC<AnimatedLogoProps> = ({
  size = 48,
  className = '',
}) => {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      whileTap={{ scale: 0.96 }}
      transition={{ type: 'spring', stiffness: 320, damping: 20 }}
      className={`inline-flex items-center justify-center cursor-pointer ${className}`}
      style={{ width: size, height: size }}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="12 12 172 172"
        className="w-full h-full"
        role="img"
        aria-label="BazarMate"
      >
        <defs>
          <mask id="bazarmate-anim-bag-cutout">
            <rect x="0" y="0" width="200" height="200" fill="white" />
            <path
              d="M 48 112 L 85 147 L 154 88"
              fill="none"
              stroke="black"
              strokeWidth="14"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </mask>
        </defs>
        <rect x="16" y="18" width="136" height="136" rx="22" fill="#6BB8F8" />
        <rect x="44" y="42" width="136" height="136" rx="22" fill="#93CEFC" />
        <rect x="30" y="30" width="136" height="136" rx="22" fill="#4AA3F0" />
        <g mask="url(#bazarmate-anim-bag-cutout)">
          <path
            d="M 79 71 C 79 51, 117 51, 117 71"
            fill="none"
            stroke="#FFFFFF"
            strokeWidth="9.5"
            strokeLinecap="round"
          />
          <path
            d="M 65 71 L 131 71 L 143 139 C 143.8 143.5 140.5 147 136 147 L 60 147 C 55.5 147 52.2 143.5 53 139 Z"
            fill="#FFFFFF"
          />
        </g>
      </svg>
    </motion.div>
  );
};

export default AnimatedLogo;
