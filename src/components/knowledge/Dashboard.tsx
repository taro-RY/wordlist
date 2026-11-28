import React from 'react';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  BookOpenCheck,
  Clock,
  Layers,
  Plus,
} from 'lucide-react';
import { SUBJECTS } from '../../data/knowledgeMockData';
import {
  CARD_TYPE_LABELS,
  computeSubjectSummaryStats,
  getCardMetaNames,
  getCardStatus,
} from '../../state/knowledgeStore';
import {
  KnowledgeCard,
  KnowledgeRoute,
  KnowledgeUserState,
} from '../../types/knowledge';
import { SubjectCard } from './SubjectCard';

interface DashboardProps {
  allCards: KnowledgeCard[];
  userState: KnowledgeUserState;
  onNavigate: (route: KnowledgeRoute) => void;
  onOpenNewCard: () => void;
  onOpenSearch: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  allCards,
  userState,
  onNavigate,
  onOpenNewCard,
  onOpenSearch,
}) => {
  const masteredTotal = allCards.filter(
    (c) => getCardStatus(userState, c.id) === 'mastered'
  ).length;
  const favoriteTotal = allCards.filter(
    (c) => userState.favorites[c.id]
  ).length;

  const coreSubjects = React.useMemo(
    () => SUBJECTS.filter((s) => s.category === 'core'),
    []
  );
  const otherSubjects = React.useMemo(
    () => SUBJECTS.filter((s) => s.category === 'other'),
    []
  );

  const recentCards = React.useMemo(() => {
    const map = new Map(allCards.map((c) => [c.id, c]));
    return userState.recentIds
      .map((id) => map.get(id))
      .filter((c): c is KnowledgeCard => Boolean(c))
      .slice(0, 4);
  }, [allCards, userState.recentIds]);

  return (
    <div className="space-y-6 sm:space-y-7 relative">
      {/* Editorial Hero Header */}
      <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="max-w-3xl">
          <span className="font-hand text-base sm:text-lg text-[#b45309] dark:text-[#fbbf24] -rotate-2 inline-block mb-0.5">
            Personal Library · 11408 Archive
          </span>
          <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.85rem] font-semibold leading-[1.15] tracking-tight text-[#2b2926] dark:text-[#f5f2e8] text-balance">
            知识，随时{' '}
            <span className="text-[#b45309] dark:text-[#fbbf24]">主动翻阅</span>
          </h1>
          <p className="mt-2 text-sm text-[#5c5852] dark:text-[#b5afa4] leading-relaxed max-w-2xl">
            围绕 11408 考研规范（数学一、英语一、408、政治）组织章节与知识集，计算机技术与 AI / Agent 归入其他拓展，内置 211 词英语 3D 翻页专练。
          </p>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-1.5 shrink-0">
          <span
            aria-hidden="true"
            className="hidden sm:inline-block font-hand text-base text-[#b45309] dark:text-[#fbbf24] -rotate-2 select-none"
          >
            Don&apos;t forget to review!
          </span>
          <button
            type="button"
            onClick={onOpenSearch}
            className="min-h-[40px] px-5 py-2 rounded-full border-2 border-[#2b2926] dark:border-[#f5f2e8] text-sm font-semibold text-[#2b2926] dark:text-[#f5f2e8] hover:bg-[#2b2926] hover:text-[#fffef2] dark:hover:bg-[#f5f2e8] dark:hover:text-[#2b2926] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Search Archive
          </button>
        </div>
      </header>

      {/* Compact Dashed Summary Strip + Inline Quick Actions */}
      <section className="rounded-[24px] sm:rounded-[28px] border-2 border-dashed border-[#2b2926] dark:border-[#6b6358] bg-[#fffef2] dark:bg-[#25221e] px-5 sm:px-8 py-4 sm:py-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4 xl:gap-8">
        <div className="grid grid-cols-3 gap-4 sm:gap-8 shrink-0">
          <div className="text-center sm:text-left">
            <span className="block text-[11px] uppercase tracking-[0.12em] text-[#5c5852] dark:text-[#b5afa4]">
              11408 核心
            </span>
            <span className="font-hand text-3xl sm:text-[2.25rem] leading-none text-[#d97706] dark:text-[#fbbf24] mt-1 block font-mono-tabular">
              {String(coreSubjects.length).padStart(2, '0')}
            </span>
          </div>

          <div className="text-center sm:text-left">
            <span className="block text-[11px] uppercase tracking-[0.12em] text-[#5c5852] dark:text-[#b5afa4]">
              知识卡片
            </span>
            <span className="font-hand text-3xl sm:text-[2.25rem] leading-none text-[#d97706] dark:text-[#fbbf24] mt-1 block font-mono-tabular">
              {String(allCards.length).padStart(2, '0')}
            </span>
          </div>

          <div className="text-center sm:text-left">
            <span className="block text-[11px] uppercase tracking-[0.12em] text-[#5c5852] dark:text-[#b5afa4]">
              已掌握
            </span>
            <span className="font-hand text-3xl sm:text-[2.25rem] leading-none text-[#d97706] dark:text-[#fbbf24] mt-1 block font-mono-tabular">
              {String(masteredTotal).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Compact Horizontal Action Cluster */}
        <div className="flex flex-wrap items-center justify-start xl:justify-end gap-2 pt-3 xl:pt-0 border-t xl:border-t-0 border-dashed border-[#2b2926]/20 dark:border-white/15">
          <button
            type="button"
            onClick={() =>
              onNavigate({ view: 'collection', scope: { kind: 'all' } })
            }
            className="min-h-[38px] px-4 py-1.5 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926] hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>全部知识 ({allCards.length})</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onNavigate({ view: 'collection', scope: { kind: 'favorites' } })
            }
            className="min-h-[38px] px-3.5 py-1.5 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#1d1b18] text-[#2b2926] dark:text-[#f5f2e8] hover:border-[#b45309] dark:hover:border-[#fbbf24] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
            <span>我的收藏 ({favoriteTotal})</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onNavigate({ view: 'collection', scope: { kind: 'recent' } })
            }
            className="min-h-[38px] px-3.5 py-1.5 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#1d1b18] text-[#2b2926] dark:text-[#f5f2e8] hover:border-[#b45309] dark:hover:border-[#fbbf24] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Clock className="w-3.5 h-3.5" aria-hidden="true" />
            <span>最近浏览</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigate({ view: 'english-folio' })}
            className="min-h-[38px] px-3.5 py-1.5 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full border-2 border-[#b45309] dark:border-[#fbbf24] bg-[#ffffff] dark:bg-[#1d1b18] text-[#b45309] dark:text-[#fbbf24] hover:bg-[#f59e0b]/10 transition-colors whitespace-nowrap cursor-pointer"
          >
            <BookOpenCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>英语 211 词 3D</span>
          </button>

          <button
            type="button"
            onClick={onOpenNewCard}
            className="min-h-[38px] px-3.5 py-1.5 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full border-2 border-dashed border-[#2b2926]/50 dark:border-[#6b6358] text-[#2b2926] dark:text-[#f5f2e8] hover:border-[#2b2926] dark:hover:border-[#fbbf24] transition-colors whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>新建卡片</span>
          </button>
        </div>
      </section>

      {/* Primary Section: 11408 考研核心科目 */}
      <section aria-labelledby="subjects-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-4">
          <h2
            id="subjects-heading"
            className="font-display text-xl sm:text-2xl font-semibold text-[#2b2926] dark:text-[#f5f2e8] flex items-center gap-2"
          >
            <BookOpen className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>11408 考研核心科目</span>
          </h2>
          <span className="text-xs text-[#5c5852] dark:text-[#b5afa4]">
            数一（301） · 英一（201） · 408 专业基础 · 思想政治理论（101）
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-4 gap-4 sm:gap-5">
          {coreSubjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              stats={computeSubjectSummaryStats(subject.id, allCards, userState)}
              onSelect={(subjectId) =>
                onNavigate({ view: 'subject', subjectId })
              }
            />
          ))}
        </div>
      </section>

      {/* Secondary Section: 其他拓展学科 */}
      <section aria-labelledby="other-subjects-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-3 mb-3.5">
          <h2
            id="other-subjects-heading"
            className="font-display text-lg sm:text-xl font-semibold text-[#2b2926] dark:text-[#f5f2e8]"
          >
            其他拓展学科
          </h2>
          <span className="text-xs text-[#5c5852] dark:text-[#b5afa4]">
            计算机技术 · AI / Agent · 自定义个人笔记
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {otherSubjects.map((subject) => (
            <SubjectCard
              key={subject.id}
              subject={subject}
              stats={computeSubjectSummaryStats(subject.id, allCards, userState)}
              onSelect={(subjectId) =>
                onNavigate({ view: 'subject', subjectId })
              }
              compact
            />
          ))}
        </div>
      </section>

      {/* Recently Viewed Editorial Table Band */}
      <section
        aria-labelledby="recent-heading"
        className="bg-[#faf9f2] dark:bg-[#171512] -mx-5 sm:-mx-8 lg:-mx-10 xl:-mx-12 -mb-6 sm:-mb-7 lg:-mb-8 px-5 sm:px-8 lg:px-10 xl:px-12 py-6 sm:py-8 border-t-2 border-[#2b2926] dark:border-[#4a453e]"
      >
        <div className="flex items-baseline justify-between gap-4 mb-3">
          <h2
            id="recent-heading"
            className="font-hand text-2xl sm:text-3xl text-[#2b2926] dark:text-[#f5f2e8]"
          >
            最近浏览
          </h2>
          {recentCards.length > 0 && (
            <button
              type="button"
              onClick={() =>
                onNavigate({ view: 'collection', scope: { kind: 'recent' } })
              }
              className="text-xs font-semibold text-[#b45309] dark:text-[#fbbf24] hover:underline cursor-pointer"
            >
              查看全部 →
            </button>
          )}
        </div>

        {recentCards.length === 0 ? (
          <p className="py-3 text-sm text-[#5c5852] dark:text-[#b5afa4]">
            还没有浏览记录，任选上方学科开始翻阅第一张知识卡片。
          </p>
        ) : (
          <div className="divide-y divide-[#2b2926]/10 dark:divide-white/10">
            {recentCards.map((card) => {
              const meta = getCardMetaNames(card);
              const status = getCardStatus(userState, card.id);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() =>
                    onNavigate({
                      view: 'study',
                      scope: { kind: 'recent' },
                      cardId: card.id,
                    })
                  }
                  className="group w-full text-left py-3.5 sm:py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-6 hover:bg-[#fffef2] dark:hover:bg-[#1f1c18] px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6 min-w-0 flex-1">
                    <span
                      className={`font-hand text-lg sm:text-xl shrink-0 sm:w-44 ${
                        status === 'review'
                          ? 'text-[#b45309] dark:text-[#fbbf24]'
                          : 'text-[#d97706] dark:text-[#fbbf24]'
                      }`}
                    >
                      {status === 'review'
                        ? 'Needs Review'
                        : status === 'mastered'
                          ? `${meta.subjectName} · 已掌握`
                          : meta.subjectName}
                    </span>
                    <div className="min-w-0">
                      <p className="font-display text-base sm:text-lg font-semibold text-[#2b2926] dark:text-[#f5f2e8] truncate group-hover:text-[#b45309] dark:group-hover:text-[#fbbf24] transition-colors">
                        {card.title}
                      </p>
                      <p className="text-xs text-[#5c5852] dark:text-[#b5afa4] truncate mt-0.5">
                        {CARD_TYPE_LABELS[card.type]} · {card.prompt}
                      </p>
                    </div>
                  </div>
                  <ArrowRight
                    className="w-4 h-4 text-[#5c5852] dark:text-[#b5afa4] group-hover:translate-x-1 transition-transform shrink-0 hidden sm:block"
                    aria-hidden="true"
                  />
                </button>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
