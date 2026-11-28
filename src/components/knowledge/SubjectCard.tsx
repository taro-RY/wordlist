import React from 'react';
import { ArrowRight } from 'lucide-react';
import { SubjectSummaryStats } from '../../state/knowledgeStore';
import { Subject } from '../../types/knowledge';
import { ProgressIndicator } from './ProgressIndicator';
import { SUBJECT_ACCENTS, SubjectIcon } from './themeTokens';

interface SubjectCardProps {
  subject: Subject;
  stats: SubjectSummaryStats;
  onSelect: (subjectId: string) => void;
  compact?: boolean;
}

export const SubjectCard: React.FC<SubjectCardProps> = ({
  subject,
  stats,
  onSelect,
  compact = false,
}) => {
  const accent = SUBJECT_ACCENTS[subject.accent];
  const pct =
    stats.cardCount > 0
      ? Math.round((stats.masteredCount / stats.cardCount) * 100)
      : 0;
  const statusLabel = pct > 0 ? `${pct}% MASTERED` : '0% STARTING';

  return (
    <button
      type="button"
      data-testid={`subject-card-${subject.id}`}
      onClick={() => onSelect(subject.id)}
      className={`group w-full text-left rounded-[20px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] transition-[transform,box-shadow,border-color] duration-200 flex flex-col justify-between cursor-pointer hover:rotate-0 hover:scale-[1.015] hover:shadow-[6px_6px_0_#2b2926] dark:hover:shadow-[6px_6px_0_#000000] focus-visible:outline-2 focus-visible:outline-[#f59e0b] ${
        compact
          ? 'p-4 sm:p-5 gap-3.5'
          : 'p-5 sm:p-6 gap-4 lg:odd:-rotate-[0.6deg] lg:even:rotate-[0.6deg]'
      }`}
    >
      <div>
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`rounded-xl border border-[#2b2926]/15 dark:border-white/15 flex items-center justify-center shrink-0 ${
                compact ? 'w-9 h-9' : 'w-10 h-10'
              } ${accent.iconBg} ${accent.text}`}
            >
              <SubjectIcon
                name={subject.icon}
                className={compact ? 'w-4 h-4' : 'w-5 h-5'}
              />
            </div>
            {subject.shortName && (
              <span className="font-mono-tabular text-[11px] font-semibold tracking-wider uppercase text-[#5c5852] dark:text-[#b5afa4] truncate">
                {subject.shortName}
              </span>
            )}
          </div>

          <span className="font-mono-tabular text-xs text-[#5c5852] dark:text-[#b5afa4] shrink-0">
            {stats.chapterCount} 章 · {stats.cardCount} 张卡
          </span>
        </div>

        <div className="mt-3.5 flex items-center justify-between gap-2">
          <h3
            className={`font-display font-semibold text-[#2b2926] dark:text-[#f5f2e8] group-hover:text-[#b45309] dark:group-hover:text-[#fbbf24] transition-colors ${
              compact ? 'text-xl' : 'text-[1.4rem] leading-tight'
            }`}
          >
            {subject.name}
          </h3>
          <ArrowRight
            className="w-4 h-4 text-[#5c5852] dark:text-[#b5afa4] group-hover:translate-x-0.5 group-hover:text-[#b45309] dark:group-hover:text-[#fbbf24] transition-transform shrink-0"
            aria-hidden="true"
          />
        </div>

        <p
          className={`mt-1.5 text-[#5c5852] dark:text-[#b5afa4] leading-relaxed line-clamp-2 ${
            compact ? 'text-xs' : 'text-sm'
          }`}
        >
          {subject.description}
        </p>
      </div>

      <div className="pt-3 border-t border-[#2b2926]/10 dark:border-white/10 space-y-1.5">
        <div className="flex items-center justify-between text-[11px] font-bold tracking-wider uppercase text-[#2b2926] dark:text-[#f5f2e8] font-mono-tabular">
          <span>{statusLabel}</span>
          {stats.favoriteCount > 0 && (
            <span className="text-[#b45309] dark:text-[#fbbf24]">
              {stats.favoriteCount} 收藏
            </span>
          )}
        </div>
        <ProgressIndicator
          mastered={stats.masteredCount}
          review={stats.reviewCount}
          total={stats.cardCount}
          barClassName={accent.bar}
          compact
        />
      </div>
    </button>
  );
};
