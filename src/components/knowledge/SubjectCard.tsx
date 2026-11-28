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
}

export const SubjectCard: React.FC<SubjectCardProps> = ({
  subject,
  stats,
  onSelect,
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
      className="group w-full text-left rounded-[20px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] p-6 sm:p-7 transition-[transform,box-shadow,border-color] duration-200 flex flex-col justify-between gap-5 cursor-pointer lg:odd:-rotate-[0.75deg] lg:even:rotate-[0.75deg] hover:rotate-0 hover:scale-[1.02] hover:shadow-[6px_6px_0_#2b2926] dark:hover:shadow-[6px_6px_0_#000000] focus-visible:outline-2 focus-visible:outline-[#f59e0b]"
    >
      <div>
        <div className="flex items-start justify-between gap-3">
          <div
            className={`w-10 h-10 rounded-xl border border-[#2b2926]/15 dark:border-white/15 flex items-center justify-center ${accent.iconBg} ${accent.text}`}
          >
            <SubjectIcon name={subject.icon} className="w-5 h-5" />
          </div>

          <span className="font-mono-tabular text-xs text-[#5c5852] dark:text-[#b5afa4]">
            {stats.chapterCount} 章 · {stats.cardCount} 张卡
          </span>
        </div>

        <div className="mt-4 flex items-center justify-between gap-2">
          <h3 className="font-display text-2xl font-semibold text-[#2b2926] dark:text-[#f5f2e8] group-hover:text-[#b45309] dark:group-hover:text-[#fbbf24] transition-colors">
            {subject.name}
          </h3>
          <ArrowRight
            className="w-4 h-4 text-[#5c5852] dark:text-[#b5afa4] group-hover:translate-x-0.5 group-hover:text-[#b45309] dark:group-hover:text-[#fbbf24] transition-transform shrink-0"
            aria-hidden="true"
          />
        </div>

        <p className="mt-2 text-sm text-[#5c5852] dark:text-[#b5afa4] leading-relaxed line-clamp-2">
          {subject.description}
        </p>
      </div>

      <div className="pt-3.5 border-t border-[#2b2926]/10 dark:border-white/10 space-y-2">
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
