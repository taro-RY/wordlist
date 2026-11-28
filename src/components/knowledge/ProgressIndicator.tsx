import React from 'react';

interface ProgressIndicatorProps {
  mastered: number;
  review: number;
  total: number;
  barClassName?: string;
  compact?: boolean;
}

export const ProgressIndicator: React.FC<ProgressIndicatorProps> = ({
  mastered,
  review,
  total,
  barClassName = 'bg-[#d97706] dark:bg-[#fbbf24]',
  compact = false,
}) => {
  const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;

  return (
    <div className="w-full">
      <div className="flex items-center justify-between gap-3 text-xs text-[#5c5852] dark:text-[#b5afa4] mb-1.5">
        <span className="font-mono-tabular">
          已掌握{' '}
          <strong className="font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
            {mastered}
          </strong>{' '}
          / {total}
          {!compact && review > 0 ? (
            <span className="ml-2 text-[#b45309] dark:text-[#fbbf24]">
              · 待复习 {review}
            </span>
          ) : null}
        </span>
        <span className="font-mono-tabular font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
          {pct}%
        </span>
      </div>
      <div className="h-2 w-full rounded-full bg-[#fffef2] dark:bg-[#141311] border border-[#2b2926]/20 dark:border-white/15 overflow-hidden">
        <div
          className={`h-full rounded-full transition-[width] duration-300 ${barClassName}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
