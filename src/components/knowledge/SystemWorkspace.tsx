import React from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpen,
  BookOpenCheck,
  ClipboardCheck,
  FileText,
  Layers,
  Plus,
  Search,
} from 'lucide-react';
import { WORDLIST_CARDS } from '../../data/wordlist';
import {
  CARD_TYPE_LABELS,
  computeSubjectSummaryStats,
  computeSystemSummaryStats,
  getCardMetaNames,
  getCardStatus,
  getSubjectsForSystem,
  getSystemById,
} from '../../state/knowledgeStore';
import {
  KnowledgeCard,
  KnowledgeRoute,
  KnowledgeSystemId,
  KnowledgeUserState,
} from '../../types/knowledge';
import { SubjectCard } from './SubjectCard';

interface SystemWorkspaceProps {
  systemId: KnowledgeSystemId;
  allCards: KnowledgeCard[];
  userState: KnowledgeUserState;
  unresolvedWrongCount?: number;
  onNavigate: (route: KnowledgeRoute) => void;
  onOpenNewCard: (defaultSubjectId: string) => void;
  onOpenSearch: () => void;
}

export const SystemWorkspace: React.FC<SystemWorkspaceProps> = ({
  systemId,
  allCards,
  userState,
  unresolvedWrongCount = 0,
  onNavigate,
  onOpenNewCard,
  onOpenSearch,
}) => {
  const system = getSystemById(systemId);
  const subjects = React.useMemo(
    () => getSubjectsForSystem(systemId),
    [systemId]
  );
  const stats = React.useMemo(
    () => computeSystemSummaryStats(systemId, allCards, userState),
    [allCards, systemId, userState]
  );

  const subjectIds = React.useMemo(
    () => new Set(subjects.map((s) => s.id)),
    [subjects]
  );

  const recentInSystem = React.useMemo(() => {
    const map = new Map(allCards.map((c) => [c.id, c]));
    return userState.recentIds
      .map((id) => map.get(id))
      .filter((c): c is KnowledgeCard => c !== undefined)
      .filter((c) => subjectIds.has(c.subjectId))
      .slice(0, 4);
  }, [allCards, subjectIds, userState.recentIds]);

  const defaultNewCardSubjectId =
    systemId === 'other' ? 'custom' : (subjects[0]?.id ?? 'custom');

  return (
    <div className="space-y-6 sm:space-y-7 relative">
      {/* Breadcrumb + Search */}
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          data-testid="back-to-systems-btn"
          onClick={() => onNavigate({ view: 'dashboard' })}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] dark:hover:text-[#f5f2e8] transition-colors cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>返回知识体系</span>
        </button>

        <button
          type="button"
          onClick={onOpenSearch}
          className="min-h-[38px] px-4 py-1.5 inline-flex items-center gap-1.5 rounded-full border-2 border-[#2b2926] dark:border-[#f5f2e8] text-xs font-semibold text-[#2b2926] dark:text-[#f5f2e8] hover:bg-[#2b2926] hover:text-[#fffef2] dark:hover:bg-[#f5f2e8] dark:hover:text-[#2b2926] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Search className="w-3.5 h-3.5" aria-hidden="true" />
          <span>搜索</span>
        </button>
      </div>

      {/* System Hero */}
      <header className="max-w-3xl">
        <span className="font-hand text-base sm:text-lg text-[#b45309] dark:text-[#fbbf24] inline-block mb-0.5">
          {system.kicker}
        </span>
        <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-[1.15] tracking-tight text-[#2b2926] dark:text-[#f5f2e8] text-balance animate-mask-wipe-up">
          {system.title}
        </h1>
      </header>

      {/* Compact Summary Strip + System Actions */}
      <section className="rounded-[24px] sm:rounded-[28px] border-2 border-dashed border-[#2b2926] dark:border-[#6b6358] bg-[#fffef2] dark:bg-[#25221e] px-5 sm:px-8 py-4 sm:py-5 flex flex-col xl:flex-row xl:items-center justify-between gap-4 xl:gap-8">
        <div className="grid grid-cols-3 gap-4 sm:gap-8 shrink-0">
          <div className="text-center sm:text-left">
            <span className="block text-[11px] tracking-[0.08em] text-[#5c5852] dark:text-[#b5afa4]">
              科目数
            </span>
            <span className="font-hand text-3xl sm:text-[2.25rem] leading-none text-[#d97706] dark:text-[#fbbf24] mt-1 block font-mono-tabular">
              {String(stats.subjectCount).padStart(2, '0')}
            </span>
          </div>

          <div className="text-center sm:text-left">
            <span className="block text-[11px] tracking-[0.08em] text-[#5c5852] dark:text-[#b5afa4]">
              知识卡片
            </span>
            <span className="font-hand text-3xl sm:text-[2.25rem] leading-none text-[#d97706] dark:text-[#fbbf24] mt-1 block font-mono-tabular">
              {String(stats.cardCount).padStart(2, '0')}
            </span>
          </div>

          <div className="text-center sm:text-left">
            <span className="block text-[11px] tracking-[0.08em] text-[#5c5852] dark:text-[#b5afa4]">
              已掌握
            </span>
            <span className="font-hand text-3xl sm:text-[2.25rem] leading-none text-[#d97706] dark:text-[#fbbf24] mt-1 block font-mono-tabular">
              {String(stats.masteredCount).padStart(2, '0')}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-start xl:justify-end gap-2 pt-3 xl:pt-0 border-t xl:border-t-0 border-dashed border-[#2b2926]/20 dark:border-white/15">
          <button
            type="button"
            onClick={() =>
              onNavigate({
                view: 'collection',
                scope: { kind: 'system', systemId },
              })
            }
            className="min-h-[38px] px-4 py-1.5 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926] hover:opacity-90 transition-opacity whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5" aria-hidden="true" />
            <span>本体系卡片 ({stats.cardCount})</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onNavigate({ view: 'collection', scope: { kind: 'favorites' } })
            }
            className="min-h-[38px] px-3.5 py-1.5 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#1d1b18] text-[#2b2926] dark:text-[#f5f2e8] hover:border-[#b45309] dark:hover:border-[#fbbf24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
            <span>我的收藏 ({stats.favoriteCount})</span>
          </button>

          {system.hasEnglishFolio && (
            <button
              type="button"
              onClick={() => onNavigate({ view: 'english-folio' })}
              className="min-h-[38px] px-3.5 py-1.5 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full border-2 border-[#b45309] dark:border-[#fbbf24] bg-[#ffffff] dark:bg-[#1d1b18] text-[#b45309] dark:text-[#fbbf24] hover:bg-[#f59e0b]/10 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <BookOpenCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>英语 {WORDLIST_CARDS.length} 词 3D</span>
            </button>
          )}

          <button
            type="button"
            onClick={() => onOpenNewCard(defaultNewCardSubjectId)}
            className="min-h-[38px] px-3.5 py-1.5 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full border-2 border-dashed border-[#2b2926]/50 dark:border-[#6b6358] text-[#2b2926] dark:text-[#f5f2e8] hover:border-[#2b2926] dark:hover:border-[#fbbf24] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>新建卡片</span>
          </button>
        </div>
      </section>

      {/* 11408 Practice & Reading Workbench Strip */}
      {systemId === '11408' && (
        <section
          aria-label="11408 真题刷题与精读工坊"
          className="rounded-[20px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] px-5 py-4 flex flex-col md:flex-row md:items-center justify-between gap-3.5 shadow-[4px_4px_0_#2b2926] dark:shadow-[4px_4px_0_#000000]"
        >
          <div className="min-w-0">
            <h2 className="font-display text-base sm:text-lg font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
              真题刷题与英语精读工坊
            </h2>
            <p className="text-xs text-[#5c5852] dark:text-[#b5afa4] mt-0.5">
              套卷/知识点专项刷题、交卷答题卡判分、错因复盘与点词查义精读
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <button
              type="button"
              data-testid="launch-practice-quiz"
              onClick={() => onNavigate({ view: 'practice-quiz' })}
              className="min-h-[38px] px-4 py-1.5 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926] hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
            >
              <ClipboardCheck className="w-3.5 h-3.5" aria-hidden="true" />
              <span>真题与专项刷题</span>
            </button>

            <button
              type="button"
              data-testid="launch-english-reading"
              onClick={() => onNavigate({ view: 'english-reading' })}
              className="min-h-[38px] px-3.5 py-1.5 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full border-2 border-[#b45309] dark:border-[#fbbf24] bg-[#fffef2] dark:bg-[#1d1b18] text-[#b45309] dark:text-[#fbbf24] hover:bg-[#f59e0b]/10 transition-colors whitespace-nowrap cursor-pointer"
            >
              <FileText className="w-3.5 h-3.5" aria-hidden="true" />
              <span>英语真题精读</span>
            </button>

            <button
              type="button"
              data-testid="launch-wrongbook"
              onClick={() => onNavigate({ view: 'wrongbook' })}
              className="min-h-[38px] px-3.5 py-1.5 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#1d1b18] text-[#2b2926] dark:text-[#f5f2e8] hover:border-[#b45309] dark:hover:border-[#fbbf24] transition-colors whitespace-nowrap cursor-pointer"
            >
              <AlertCircle className="w-3.5 h-3.5 text-[#9a3412] dark:text-[#f87171]" aria-hidden="true" />
              <span>错题本 ({unresolvedWrongCount})</span>
            </button>
          </div>
        </section>
      )}

      {/* Subject Grid */}
      <section aria-labelledby="system-subjects-heading">
        <div className="mb-4">
          <h2
            id="system-subjects-heading"
            className="font-display text-xl sm:text-2xl font-semibold text-[#2b2926] dark:text-[#f5f2e8] flex items-center gap-2"
          >
            <BookOpen className="w-5 h-5 shrink-0" aria-hidden="true" />
            <span>
              {systemId === '11408'
                ? '11408 考研核心科目'
                : systemId === 'gongkao'
                  ? '考公核心科目'
                  : '拓展与自定义学科'}
            </span>
          </h2>
        </div>

        <div
          className={`grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-5 ${
            subjects.length >= 4 ? '2xl:grid-cols-4' : 'lg:grid-cols-3'
          }`}
        >
          {subjects.map((subject, idx) => (
            <div
              key={subject.id}
              style={{ animationDelay: `${60 + idx * 50}ms` }}
              className="animate-card-folio-rise"
            >
              <SubjectCard
                subject={subject}
                stats={computeSubjectSummaryStats(subject.id, allCards, userState)}
                onSelect={(subjectId) =>
                  onNavigate({ view: 'subject', subjectId })
                }
              />
            </div>
          ))}
        </div>
      </section>

      {/* System-scoped Recently Viewed */}
      <section
        aria-labelledby="system-recent-heading"
        className="bg-[#faf9f2] dark:bg-[#171512] -mx-5 sm:-mx-8 lg:-mx-10 xl:-mx-12 -mb-6 sm:-mb-7 lg:-mb-8 px-5 sm:px-8 lg:px-10 xl:px-12 py-6 sm:py-8 border-t-2 border-[#2b2926] dark:border-[#4a453e]"
      >
        <div className="flex items-baseline justify-between gap-4 mb-3">
          <h2
            id="system-recent-heading"
            className="font-hand text-2xl sm:text-3xl text-[#2b2926] dark:text-[#f5f2e8]"
          >
            最近浏览
          </h2>
          {recentInSystem.length > 0 && (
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

        {recentInSystem.length === 0 ? (
          <p className="py-3 text-sm text-[#5c5852] dark:text-[#b5afa4]">
            暂无本体系浏览记录，点击上方科目即可开始学习。
          </p>
        ) : (
          <div className="divide-y divide-[#2b2926]/10 dark:divide-white/10">
            {recentInSystem.map((card) => {
              const meta = getCardMetaNames(card);
              const status = getCardStatus(userState, card.id);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() =>
                    onNavigate({
                      view: 'study',
                      scope: { kind: 'system', systemId },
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
                        ? '待巩固'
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
