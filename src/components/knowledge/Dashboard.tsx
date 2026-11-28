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

  const recentCards = React.useMemo(() => {
    const map = new Map(allCards.map((c) => [c.id, c]));
    return userState.recentIds
      .map((id) => map.get(id))
      .filter((c): c is KnowledgeCard => Boolean(c))
      .slice(0, 4);
  }, [allCards, userState.recentIds]);

  return (
    <div className="space-y-9 sm:space-y-11 relative">
      {/* Editorial Hero Header */}
      <header className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
        <div className="max-w-2xl">
          <span className="font-hand text-lg sm:text-xl text-[#b45309] dark:text-[#fbbf24] -rotate-2 inline-block mb-1">
            Personal Library
          </span>
          <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-semibold leading-[1.12] tracking-tight text-[#2b2926] dark:text-[#f5f2e8] text-balance">
            知识，随时
            <br />
            <span className="text-[#b45309] dark:text-[#fbbf24]">主动翻阅</span>
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#5c5852] dark:text-[#b5afa4] leading-relaxed max-w-xl">
            以学科、章节与知识集整理个人笔记，支持 LaTeX 数学公式、代码高亮与 211 词英语 3D 翻页专练。
          </p>
        </div>

        <div className="flex flex-col items-start sm:items-end gap-2 shrink-0">
          <span
            aria-hidden="true"
            className="hidden sm:inline-block font-hand text-lg text-[#b45309] dark:text-[#fbbf24] -rotate-3 select-none"
          >
            Don&apos;t forget to review!
          </span>
          <button
            type="button"
            onClick={onOpenSearch}
            className="min-h-[42px] px-5 py-2.5 rounded-full border-2 border-[#2b2926] dark:border-[#f5f2e8] text-sm font-semibold text-[#2b2926] dark:text-[#f5f2e8] hover:bg-[#2b2926] hover:text-[#fffef2] dark:hover:bg-[#f5f2e8] dark:hover:text-[#2b2926] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Search Archive
          </button>
        </div>
      </header>

      {/* Dashed Rounded Summary Box + Stacked Quick Entry Strip */}
      <section className="rounded-[32px] sm:rounded-[40px] border-2 border-dashed border-[#2b2926] dark:border-[#6b6358] bg-[#fffef2] dark:bg-[#25221e] px-6 sm:px-10 py-6 sm:py-7 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="grid grid-cols-3 gap-6 sm:gap-12 shrink-0 flex-1 max-w-md">
          <div className="text-center">
            <span className="block text-[11px] uppercase tracking-[0.12em] text-[#5c5852] dark:text-[#b5afa4]">
              Subjects
            </span>
            <span className="font-hand text-4xl sm:text-[2.6rem] leading-none text-[#d97706] dark:text-[#fbbf24] mt-1.5 block font-mono-tabular">
              {String(SUBJECTS.length).padStart(2, '0')}
            </span>
          </div>

          <div className="text-center">
            <span className="block text-[11px] uppercase tracking-[0.12em] text-[#5c5852] dark:text-[#b5afa4]">
              Total Cards
            </span>
            <span className="font-hand text-4xl sm:text-[2.6rem] leading-none text-[#d97706] dark:text-[#fbbf24] mt-1.5 block font-mono-tabular">
              {String(allCards.length).padStart(2, '0')}
            </span>
          </div>

          <div className="text-center">
            <span className="block text-[11px] uppercase tracking-[0.12em] text-[#5c5852] dark:text-[#b5afa4]">
              Mastered
            </span>
            <span className="font-hand text-4xl sm:text-[2.6rem] leading-none text-[#d97706] dark:text-[#fbbf24] mt-1.5 block font-mono-tabular">
              {String(masteredTotal).padStart(2, '0')}
            </span>
          </div>
        </div>

        {/* Functional Quick Actions stacked neatly on right */}
        <div className="flex flex-col items-start gap-2.5 pt-4 lg:pt-0 border-t lg:border-t-0 border-dashed border-[#2b2926]/20 dark:border-white/15 shrink-0">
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

          <div className="flex flex-wrap items-center gap-2">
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
          </div>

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

      {/* Subject Grid */}
      <section aria-labelledby="subjects-heading">
        <div className="flex flex-wrap items-baseline justify-between gap-4 mb-6">
          <h2
            id="subjects-heading"
            className="font-display text-2xl sm:text-[1.75rem] font-semibold text-[#2b2926] dark:text-[#f5f2e8] flex items-center gap-2.5"
          >
            <BookOpen className="w-6 h-6 shrink-0" aria-hidden="true" />
            <span>学科分类</span>
          </h2>
          <span className="text-xs text-[#5c5852] dark:text-[#b5afa4]">
            点击任意学科卡片进入章节与知识集
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {SUBJECTS.map((subject) => (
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

      {/* Recently Viewed Editorial Table Band */}
      <section
        aria-labelledby="recent-heading"
        className="bg-[#faf9f2] dark:bg-[#171512] -mx-5 sm:-mx-10 lg:-mx-14 -mb-7 sm:-mb-10 lg:-mb-12 px-5 sm:px-10 lg:px-14 py-8 sm:py-11 border-t-2 border-[#2b2926] dark:border-[#4a453e]"
      >
        <div className="flex items-baseline justify-between gap-4 mb-4">
          <h2
            id="recent-heading"
            className="font-hand text-3xl text-[#2b2926] dark:text-[#f5f2e8]"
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
          <p className="py-4 text-sm text-[#5c5852] dark:text-[#b5afa4]">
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
                  className="group w-full text-left py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 sm:gap-6 hover:bg-[#fffef2] dark:hover:bg-[#1f1c18] px-2 -mx-2 rounded-lg transition-colors cursor-pointer"
                >
                  <div className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-6 min-w-0 flex-1">
                    <span
                      className={`font-hand text-xl shrink-0 sm:w-44 ${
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
                      <p className="font-display text-lg sm:text-xl font-semibold text-[#2b2926] dark:text-[#f5f2e8] truncate group-hover:text-[#b45309] dark:group-hover:text-[#fbbf24] transition-colors">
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
