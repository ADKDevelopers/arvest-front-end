import React from 'react';

interface ArvestCartLogoProps {
  size?: number;
  className?: string;
}

/**
 * Custom vector brand mark for ArvestCart:
 * Fresh lime-green rounded squircle with a deep forest-green cart and sprouting farm leaves.
 */
export const ArvestCartLogo: React.FC<ArvestCartLogoProps> = ({
  size = 40,
  className = '',
}) => {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`shrink-0 select-none ${className}`}
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="acLogoBg" x1="6" y1="4" x2="42" y2="44" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#C8EF7A" />
          <stop offset="100%" stopColor="#9BE564" />
        </linearGradient>
        <filter id="acLogoShadow" x="0" y="0" width="48" height="48" filterUnits="userSpaceOnUse">
          <feDropShadow dx="0" dy="2" stdDeviation="1.5" floodColor="#0B291B" floodOpacity="0.22" />
        </filter>
      </defs>

      {/* Rounded squircle badge */}
      <rect
        x="2"
        y="2"
        width="44"
        height="44"
        rx="13"
        fill="url(#acLogoBg)"
        filter="url(#acLogoShadow)"
      />

      {/* Subtle top-left highlight arc */}
      <path
        d="M11 10.5C15.5 7.5 22 6.8 29 7.8"
        stroke="#FFFFFF"
        strokeOpacity="0.55"
        strokeWidth="1.6"
        strokeLinecap="round"
      />

      {/* Sprouting Farm Leaves */}
      <path
        d="M24.5 19.5C24.5 14.5 28.5 11 33.5 11.5C33 16 29.5 19.5 24.5 19.5Z"
        fill="#2E7D46"
      />
      <path
        d="M24 19.5C24 15.8 21.2 13.2 17.5 13.6C17.8 17 20.5 19.5 24 19.5Z"
        fill="#174D35"
      />
      <path
        d="M24.2 21.5V16.5"
        stroke="#174D35"
        strokeWidth="1.8"
        strokeLinecap="round"
      />

      {/* Shopping Cart Body */}
      <path
        d="M12.5 18.5H16.2L18.8 30.2C19 31.1 19.8 31.8 20.8 31.8H32.2C33.1 31.8 33.9 31.2 34.1 30.3L36 22.5H17.3"
        stroke="#174D35"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Cart Inner Horizontal Line */}
      <path
        d="M18.4 26.8H34.5"
        stroke="#174D35"
        strokeWidth="1.7"
        strokeLinecap="round"
      />

      {/* Cart Wheels */}
      <circle cx="21" cy="36.2" r="2.2" fill="#174D35" />
      <circle cx="31.5" cy="36.2" r="2.2" fill="#174D35" />
    </svg>
  );
};
