import React from 'react';

interface LogoProps {
  className?: string;
}

export const BazarMateLogo: React.FC<LogoProps> = ({ className = '' }) => {
  return (
    <span className={`inline-block select-none ${className}`}>
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="195 40 305 104"
        width="100%"
        height="auto"
        role="img"
        aria-label="BazarMate - Your Everyday Shopping Partner"
        className="block w-full h-auto"
      >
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
