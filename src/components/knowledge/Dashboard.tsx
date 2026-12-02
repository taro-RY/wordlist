import React from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { KNOWLEDGE_SYSTEMS } from '../../data/knowledgeMockData';
import { getCardMetaNames } from '../../state/knowledgeStore';
import {
  KnowledgeCard,
  KnowledgeRoute,
  KnowledgeUserState,
} from '../../types/knowledge';

interface DashboardProps {
  allCards: KnowledgeCard[];
  userState: KnowledgeUserState;
  introReady?: boolean;
  onNavigate: (route: KnowledgeRoute) => void;
  onOpenSearch: () => void;
}

export const Dashboard: React.FC<DashboardProps> = ({
  allCards,
  userState,
  introReady = true,
  onNavigate,
  onOpenSearch,
}) => {
  const latestCard = React.useMemo(() => {
    if (userState.recentIds.length === 0) return null;
    const map = new Map(allCards.map((c) => [c.id, c]));
    for (const id of userState.recentIds) {
      const found = map.get(id);
      if (found) return found;
    }
    return null;
  }, [allCards, userState.recentIds]);

  const latestMeta = latestCard ? getCardMetaNames(latestCard) : null;

  return (
    <div className="space-y-6 sm:space-y-10 pb-24 lg:pb-6 relative">
      {/* Clean Editorial Header */}
      <header className="flex items-center justify-between gap-4">
        <h1
          className={`font-display text-3xl sm:text-4xl lg:text-[2.75rem] font-semibold leading-[1.15] tracking-tight text-[#2b2926] dark:text-[#f5f2e8] text-balance ${
            introReady ? 'animate-mask-wipe-up' : 'opacity-0'
          }`}
        >
          选择你的{' '}
          <span className="text-[#b45309] dark:text-[#fbbf24]">知识体系</span>
        </h1>

        <button
          type="button"
          onClick={onOpenSearch}
          className="hidden lg:inline-flex min-h-[38px] px-4 py-1.5 items-center gap-2 rounded-full border border-[#2b2926]/30 dark:border-[#524c44] text-xs font-semibold text-[#2b2926] dark:text-[#f5f2e8] hover:border-[#2b2926] dark:hover:border-[#fbbf24] hover:bg-[#fffef2] dark:hover:bg-[#24211d] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Search className="w-3.5 h-3.5" aria-hidden="true" />
          <span>搜索卡片</span>
        </button>
      </header>

      {/* Primary Focal Anchor: 3 Pure Exploratory System Cards */}
      <section aria-label="知识体系大类">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 sm:gap-6">
          {KNOWLEDGE_SYSTEMS.map((sys, idx) => (
            <button
              key={sys.id}
              type="button"
              data-testid={`system-card-${sys.id}`}
              onClick={() => onNavigate({ view: 'system', systemId: sys.id })}
              style={
                introReady
                  ? { animationDelay: `${60 + idx * 55}ms` }
                  : undefined
              }
              className={`group w-full text-left rounded-[22px] border-[1.5px] border-[#2b2926]/25 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#24211d] p-5 sm:p-7 min-h-[128px] sm:min-h-[188px] flex flex-col justify-between gap-4 sm:gap-8 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#2b2926] dark:hover:border-[#fbbf24] hover:shadow-[6px_6px_0_#2b2926] dark:hover:shadow-[6px_6px_0_#000000] cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f59e0b] ${
                introReady ? 'animate-card-folio-rise' : 'opacity-0'
              }`}
            >
              <div>
                <span className="font-mono-tabular text-xs text-[#5c5852] dark:text-[#b5afa4]">
                  {sys.indexLabel}
                </span>

                <h2 className="mt-2.5 sm:mt-5 font-display text-2xl sm:text-[1.75rem] font-semibold leading-tight text-[#2b2926] dark:text-[#f5f2e8] group-hover:text-[#b45309] dark:group-hover:text-[#fbbf24] transition-colors">
                  {sys.title}
                </h2>
              </div>

              <div className="pt-3 sm:pt-4 border-t border-[#2b2926]/10 dark:border-white/10 flex items-center justify-between gap-3">
                <span className="text-xs text-[#5c5852] dark:text-[#b5afa4] truncate">
                  {sys.subtitle}
                </span>
                <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#2b2926] dark:text-[#f5f2e8] group-hover:text-[#b45309] dark:group-hover:text-[#fbbf24] whitespace-nowrap shrink-0">
                  <span>进入</span>
                  <ArrowRight
                    className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform"
                    aria-hidden="true"
                  />
                </span>
              </div>
            </button>
          ))}
        </div>
      </section>

      {/* Single Quiet Continuation Link */}
      {latestCard && latestMeta && (
        <div className="pt-1">
          <button
            type="button"
            onClick={() =>
              onNavigate({
                view: 'study',
                scope: { kind: 'recent' },
                cardId: latestCard.id,
              })
            }
            className="group inline-flex items-center gap-2 text-xs text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] dark:hover:text-[#f5f2e8] transition-colors min-w-0 max-w-full cursor-pointer"
          >
            <span className="shrink-0">继续上次：</span>
            <span className="font-semibold text-[#b45309] dark:text-[#fbbf24] shrink-0">
              {latestMeta.subjectName}
            </span>
            <span aria-hidden="true" className="shrink-0">
              ·
            </span>
            <span className="truncate font-medium text-[#2b2926] dark:text-[#f5f2e8] group-hover:underline">
              {latestCard.title}
            </span>
            <ArrowRight
              className="w-3.5 h-3.5 shrink-0 group-hover:translate-x-0.5 transition-transform"
              aria-hidden="true"
            />
          </button>
        </div>
      )}
    </div>
  );
};
