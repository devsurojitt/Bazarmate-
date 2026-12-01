import React from 'react';

interface LogoProps {
  className?: string;
}

export const BazarMateLogo: React.FC<LogoProps> = ({ className = '' }) => {
  return (
    <span className={`inline-block select-none ${className}`}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="12 12 605 166"
        width="100%"
        height="auto"
        role="img"
        aria-label="BazarMate - Your Everyday Shopping Partner"
        className="block w-full h-auto"
      >
        <defs>
          <mask id="bazarmate-bag-cutout">
            <rect x="0" y="0" width="200" height="200" fill="white" />
            {/* Checkmark cutout inside shopping bag */}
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

        {/* 3-Layer Stacked Rounded Square Icon */}
        <g transform="translate(0, 0)">
          {/* Back Layer 1 (Top-Left) */}
          <rect x="16" y="18" width="136" height="136" rx="22" fill="#6BB8F8" />
          {/* Back Layer 2 (Bottom-Right) */}
          <rect x="44" y="42" width="136" height="136" rx="22" fill="#93CEFC" />
          {/* Front Main Card */}
          <rect x="30" y="30" width="136" height="136" rx="22" fill="#4AA3F0" />

          {/* Shopping Bag with Checkmark Cutout */}
          <g mask="url(#bazarmate-bag-cutout)">
            {/* Bag Top Handle */}
            <path
              d="M 79 71 C 79 51, 117 51, 117 71"
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="9.5"
              strokeLinecap="round"
            />
            {/* Bag Body */}
            <path
              d="M 65 71 L 131 71 L 143 139 C 143.8 143.5 140.5 147 136 147 L 60 147 C 55.5 147 52.2 143.5 53 139 Z"
              fill="#FFFFFF"
            />
          </g>
        </g>

        {/* Wordmark & Tagline */}
        <text
          x="202"
          y="102"
          fill="#1877D2"
          fontFamily="'Poppins', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
          fontSize="52"
          fontWeight="700"
          letterSpacing="-0.8"
        >
          BazarMate
        </text>
        <text
          x="204"
          y="132"
          fill="#6E7681"
          fontFamily="'Plus Jakarta Sans', 'Inter', system-ui, -apple-system, sans-serif"
          fontSize="17"
          fontWeight="600"
          letterSpacing="0.1"
        >
          Your Everyday Shopping Partner
        </text>
      </svg>
    </span>
  );
};

export const Logo = BazarMateLogo;
export default BazarMateLogo;
