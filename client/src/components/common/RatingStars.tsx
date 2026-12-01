import React, { useState } from 'react';
import { Star } from 'lucide-react';

interface RatingStarsProps {
  value: number | null;
  interactive?: boolean;
  onChange?: (score: number) => void;
  size?: 'sm' | 'md' | 'lg';
  disabled?: boolean;
  label?: string;
}

const SIZE_MAP = {
  sm: 'h-4 w-4',
  md: 'h-5 w-5',
  lg: 'h-6 w-6',
};

export const RatingStars: React.FC<RatingStarsProps> = ({
  value,
  interactive = false,
  onChange,
  size = 'md',
  disabled = false,
  label = 'Store rating',
}) => {
  const [hovered, setHovered] = useState<number | null>(null);
  const displayValue = hovered ?? value ?? 0;

  if (!interactive) {
    return (
      <div
        className="inline-flex items-center gap-0.5"
        aria-label={value !== null ? `${value} out of 5 stars` : 'Not rated yet'}
      >
        {[1, 2, 3, 4, 5].map((star) => {
          const filled = displayValue >= star - 0.25;
          return (
            <Star
              key={star}
              className={`${SIZE_MAP[size]} ${
                filled ? 'fill-amber-400 text-amber-400' : 'fill-transparent text-slate-300'
              }`}
              aria-hidden="true"
            />
          );
        })}
      </div>
    );
  }

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className="inline-flex items-center gap-1"
      onMouseLeave={() => setHovered(null)}
    >
      {[1, 2, 3, 4, 5].map((star) => {
        const active = displayValue >= star;
        const isSelected = value === star;
        return (
          <button
            key={star}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={`Rate ${star} out of 5 stars`}
            disabled={disabled}
            onMouseEnter={() => !disabled && setHovered(star)}
            onClick={() => !disabled && onChange?.(star)}
            className="rounded-md p-1 transition-transform hover:scale-110 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0F766E] disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            <Star
              className={`${SIZE_MAP[size]} ${
                active ? 'fill-amber-400 text-amber-400' : 'fill-transparent text-slate-300'
              }`}
              aria-hidden="true"
            />
          </button>
        );
      })}
    </div>
  );
};
