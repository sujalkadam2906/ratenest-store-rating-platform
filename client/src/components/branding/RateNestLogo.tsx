import React from 'react';

interface RateNestLogoProps {
  compact?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const ICON_SIZES = {
  sm: 28,
  md: 34,
  lg: 42,
};

export const RateNestLogo: React.FC<RateNestLogoProps> = ({
  compact = false,
  className = '',
  size = 'md',
}) => {
  const iconPx = ICON_SIZES[size];

  return (
    <span className={`inline-flex items-center gap-2.5 select-none ${className}`}>
      <svg
        width={iconPx}
        height={iconPx}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        <rect width="40" height="40" rx="10" fill="#0F766E" />
        {/* Location pin */}
        <path
          d="M20 5.5C14.2 5.5 9.5 10.2 9.5 16c0 7.35 10.5 18 10.5 18S30.5 23.35 30.5 16c0-5.8-4.7-10.5-10.5-10.5z"
          fill="#FFFFFF"
        />
        {/* Storefront awning */}
        <path
          d="M13.5 15h13l.95 2.6a1.55 1.55 0 0 1-1.45 2.1 1.55 1.55 0 0 1-1.5-1.05 1.55 1.55 0 0 1-3 0 1.55 1.55 0 0 1-3 0 1.55 1.55 0 0 1-3 0 1.55 1.55 0 0 1-1.5 1.05 1.55 1.55 0 0 1-1.45-2.1L13.5 15z"
          fill="#0F766E"
        />
        {/* Five-point star */}
        <path
          d="M20 8l1.1 2.24 2.47.36-1.79 1.74.42 2.46L20 13.64l-2.2 1.16.42-2.46-1.79-1.74 2.47-.36L20 8z"
          fill="#F59E0B"
        />
      </svg>
      {!compact && (
        <span
          className={`font-bold tracking-tight text-[#17202A] ${
            size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-lg' : 'text-xl'
          }`}
        >
          Rate<span className="text-[#0F766E]">Nest</span>
        </span>
      )}
    </span>
  );
};
