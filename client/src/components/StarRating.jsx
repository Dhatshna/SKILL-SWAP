import React from 'react';
import { Star } from 'lucide-react';

const StarRating = ({ value = 0, onChange, size = 'sm', showValue = false, count }) => {
  const iconSize = size === 'lg' ? 'h-6 w-6' : size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5';

  return (
    <div className="inline-flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => {
        const filled = star <= Math.round(value);
        return onChange ? (
          <button
            key={star}
            type="button"
            onClick={() => onChange(star)}
            className="transition-transform hover:scale-110 focus:outline-none"
            aria-label={`Rate ${star} star${star > 1 ? 's' : ''}`}
          >
            <Star
              className={`${iconSize} ${
                star <= value ? 'fill-amber-400 text-amber-400' : 'text-stone-300'
              }`}
            />
          </button>
        ) : (
          <Star
            key={star}
            className={`${iconSize} ${
              filled ? 'fill-amber-400 text-amber-400' : 'text-stone-200'
            }`}
          />
        );
      })}
      {showValue && (
        <span className="ml-1 text-xs font-semibold text-stone-700">
          {value > 0 ? value.toFixed(1) : 'New'}
        </span>
      )}
      {count !== undefined && (
        <span className="text-xs text-stone-400">({count})</span>
      )}
    </div>
  );
};

export default StarRating;

