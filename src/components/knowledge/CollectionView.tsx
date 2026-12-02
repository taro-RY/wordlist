import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  LayoutGrid,
  List,
  Play,
  RotateCcw,
} from 'lucide-react';
import {
  CHAPTERS,
  KNOWLEDGE_SETS,
  SUBJECTS,
} from '../../data/knowledgeMockData';
import {
  CARD_TYPE_LABELS,
  filterAndSortKnowledgeCards,
  getCardMetaNames,
  getCardsForScope,
  getCardStatus,
  getSystemById,
  isCardFavorited,
} from '../../state/knowledgeStore';
import {
  CardType,
  CollectionLayoutMode,
  CollectionScope,
  CollectionSortBy,
  KnowledgeCard,
  KnowledgeRoute,
  KnowledgeUserState,
} from '../../types/knowledge';
import { SearchBar } from './SearchBar';

interface CollectionViewProps {
  scope: CollectionScope;
  initialQuery?: string;
  allCards: KnowledgeCard[];
  userState: KnowledgeUserState;
  onNavigate: (route: KnowledgeRoute) => void;
  onToggleFavorite: (cardId: string) => void;
}

const TYPE_OPTIONS: Array<{ id: CardType | 'all'; label: string }> = [
  { id: 'all', label: '全部' },
  { id: 'formula', label: '公式' },
  { id: 'code', label: '代码' },
  { id: 'concept', label: '概念' },
  { id: 'comparison', label: '对比' },
  { id: 'standard', label: '普通' },
];

export const CollectionView: React.FC<CollectionViewProps> = ({
  scope,
  initialQuery = '',
  allCards,
  userState,
  onNavigate,
  onToggleFavorite,
}) => {
  const [typeFilter, setTypeFilter] = useState<CardType | 'all'>('all');
  const [query, setQuery] = useState<string>(initialQuery);
  const [favoritesOnly, setFavoritesOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<CollectionSortBy>('default');
  const [layoutMode, setLayoutMode] = useState<CollectionLayoutMode>(
    userState.settings.preferredLayout
  );

  React.useEffect(() => {
    setQuery(initialQuery);
  }, [initialQuery]);

  const scopeCards = useMemo(
    () => getCardsForScope(allCards, userState, scope),
    [allCards, scope, userState]
  );

  const visibleCards = useMemo(
    () =>
      filterAndSortKnowledgeCards(scopeCards, userState, {
        typeFilter,
        query,
        favoritesOnly,
        sortBy,
      }),
    [favoritesOnly, query, scopeCards, sortBy, typeFilter, userState]
  );

  const scopeHeading = useMemo(() => {
    switch (scope.kind) {
      case 'all':
        return { title: '全部知识卡片', subtitle: '' };
      case 'favorites':
        return { title: '我的收藏', subtitle: '' };
      case 'recent':
        return { title: '最近浏览', subtitle: '' };
      case 'system': {
        const sys = getSystemById(scope.systemId);
        return {
          title: `${sys.title} · 全部卡片`,
          subtitle: sys.subtitle,
        };
      }
      case 'subject': {
        const sub = SUBJECTS.find((s) => s.id === scope.subjectId);
        return {
          title: sub?.name ?? '学科知识集',
          subtitle: sub?.description ?? '',
        };
      }
      case 'chapter': {
        const sub = SUBJECTS.find((s) => s.id === scope.subjectId);
        const ch = CHAPTERS.find((c) => c.id === scope.chapterId);
        return {
          title: ch?.title ?? '章节卡片',
          subtitle: `${sub?.name ?? ''} · ${ch?.description ?? ''}`,
        };
      }
      case 'set': {
        const sub = SUBJECTS.find((s) => s.id === scope.subjectId);
        const ch = CHAPTERS.find((c) => c.id === scope.chapterId);
        const set = KNOWLEDGE_SETS.find((s) => s.id === scope.setId);
        return {
          title: set?.title ?? '知识集',
          subtitle: `${sub?.name ?? ''} · ${ch?.title ?? ''}`,
        };
      }
    }
  }, [scope]);

  const handleBack = () => {
    if ('subjectId' in scope) {
      onNavigate({ view: 'subject', subjectId: scope.subjectId });
    } else if (scope.kind === 'system') {
      onNavigate({ view: 'system', systemId: scope.systemId });
    } else {
      onNavigate({ view: 'dashboard' });
    }
  };

  const backLabel =
    'subjectId' in scope
      ? '返回学科详情'
      : scope.kind === 'system'
        ? `返回 ${getSystemById(scope.systemId).title}`
        : '返回知识体系';

  return (
    <div className="space-y-6">
      {/* Header & Back Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] dark:hover:text-[#f5f2e8] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{backLabel}</span>
          </button>

          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#2b2926] dark:text-[#f5f2e8] mt-2">
            {scopeHeading.title}
          </h1>
          {scopeHeading.subtitle && (
            <p className="text-xs sm:text-sm text-[#5c5852] dark:text-[#b5afa4] mt-1">
              {scopeHeading.subtitle}
            </p>
          )}
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <span className="font-mono-tabular text-xs font-medium text-[#5c5852] dark:text-[#b5afa4]">
            共 {visibleCards.length} 张卡片
          </span>
          {visibleCards.length > 0 && (
            <button
              type="button"
              onClick={() =>
                onNavigate({
                  view: 'study',
                  scope,
                  cardId: visibleCards[0].id,
                })
              }
              className="min-h-[40px] px-4 py-2 inline-flex items-center gap-2 text-xs font-semibold rounded-full bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926] hover:opacity-90 transition-opacity whitespace-nowrap cursor-pointer"
            >
              <Play className="w-3.5 h-3.5" aria-hidden="true" />
              <span>逐张卡片学习</span>
            </button>
          )}
        </div>
      </div>

      {/* Filter & Toolbar */}
      <div className="rounded-[20px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#fffef2] dark:bg-[#24211d] p-4 sm:p-5 space-y-3">
        <div className="flex flex-wrap items-center gap-3">
          <SearchBar value={query} onChange={setQuery} />

          <button
            type="button"
            onClick={() => setFavoritesOnly((prev) => !prev)}
            aria-pressed={favoritesOnly}
            className={`min-h-[40px] px-3.5 py-2 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full border-2 transition-colors whitespace-nowrap cursor-pointer ${
              favoritesOnly
                ? 'border-[#b45309] bg-[#f59e0b]/15 text-[#b45309] dark:border-[#fbbf24] dark:text-[#fbbf24]'
                : 'border-[#2b2926]/25 dark:border-[#524c44] bg-[#ffffff] dark:bg-[#1d1b18] text-[#2b2926] dark:text-[#f5f2e8] hover:border-[#2b2926] dark:hover:border-[#fbbf24]'
            }`}
          >
            <Bookmark className="w-3.5 h-3.5" aria-hidden="true" />
            <span>仅看收藏</span>
          </button>

          <select
            aria-label="排序方式"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as CollectionSortBy)}
            className="min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-full border-2 border-[#2b2926]/25 dark:border-[#524c44] bg-[#ffffff] dark:bg-[#1d1b18] text-[#2b2926] dark:text-[#f5f2e8] focus:outline-none focus:border-[#2b2926] dark:focus:border-[#fbbf24] cursor-pointer"
          >
            <option value="default">默认排序</option>
            <option value="unmastered">待复习优先</option>
            <option value="recent">最近更新</option>
            <option value="title">标题排序</option>
          </select>

          <div
            role="group"
            aria-label="切换网格或列表视图"
            className="flex items-center gap-1 p-1 bg-[#ffffff] dark:bg-[#1d1b18] border-2 border-[#2b2926]/25 dark:border-[#524c44] rounded-full shrink-0"
          >
            <button
              type="button"
              onClick={() => setLayoutMode('grid')}
              aria-pressed={layoutMode === 'grid'}
              aria-label="网格视图"
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                layoutMode === 'grid'
                  ? 'bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926]'
                  : 'text-[#5c5852] dark:text-[#b5afa4]'
              }`}
            >
              <LayoutGrid className="w-4 h-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode('list')}
              aria-pressed={layoutMode === 'list'}
              aria-label="列表视图"
              className={`p-1.5 rounded-full transition-colors cursor-pointer ${
                layoutMode === 'list'
                  ? 'bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926]'
                  : 'text-[#5c5852] dark:text-[#b5afa4]'
              }`}
            >
              <List className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Type filter segmented bar */}
        <div
          role="group"
          aria-label="按卡片类型筛选"
          className="flex flex-wrap items-center gap-1.5 pt-3 border-t border-dashed border-[#2b2926]/15 dark:border-white/15"
        >
          {TYPE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setTypeFilter(opt.id)}
              aria-pressed={typeFilter === opt.id}
              className={`px-3.5 py-1.5 text-xs font-semibold rounded-full transition-colors whitespace-nowrap cursor-pointer ${
                typeFilter === opt.id
                  ? 'bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926]'
                  : 'bg-[#ffffff] dark:bg-[#1d1b18] border border-[#2b2926]/20 dark:border-white/15 text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] dark:hover:text-[#f5f2e8]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Results Area */}
      {visibleCards.length === 0 ? (
        <div className="rounded-[20px] border-2 border-dashed border-[#2b2926]/35 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#24211d] p-10 text-center">
          <p className="font-display text-lg font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
            暂无匹配卡片
          </p>
          <button
            type="button"
            onClick={() => {
              setTypeFilter('all');
              setQuery('');
              setFavoritesOnly(false);
            }}
            className="mt-4 min-h-[38px] px-4 py-2 text-xs font-semibold rounded-full bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926] cursor-pointer"
          >
            重置筛选条件
          </button>
        </div>
      ) : layoutMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {visibleCards.map((card) => {
            const meta = getCardMetaNames(card);
            const status = getCardStatus(userState, card.id);
            const fav = isCardFavorited(userState, card.id);

            return (
              <div
                key={card.id}
                data-testid={`collection-card-${card.id}`}
                className="rounded-[20px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] hover:shadow-[5px_5px_0_#2b2926] dark:hover:shadow-[5px_5px_0_#000000] p-5 flex flex-col justify-between gap-4 transition-all"
              >
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ view: 'study', scope, cardId: card.id })
                  }
                  className="text-left flex-1 cursor-pointer"
                >
                  <div className="flex items-center justify-between gap-2 text-xs text-[#5c5852] dark:text-[#b5afa4]">
                    <span className="truncate font-medium">
                      {meta.subjectName} · {CARD_TYPE_LABELS[card.type]}
                    </span>
                    {status !== 'unseen' && (
                      <span
                        className={`inline-flex items-center gap-1 shrink-0 font-semibold ${
                          status === 'mastered'
                            ? 'text-[#0f766e] dark:text-[#2dd4bf]'
                            : 'text-[#b45309] dark:text-[#fbbf24]'
                        }`}
                      >
                        {status === 'mastered' ? (
                          <Check className="w-3 h-3" aria-hidden="true" />
                        ) : (
                          <RotateCcw className="w-3 h-3" aria-hidden="true" />
                        )}
                        <span>{status === 'mastered' ? '已掌握' : '待复习'}</span>
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-xl font-semibold text-[#2b2926] dark:text-[#f5f2e8] mt-2 leading-snug">
                    {card.title}
                  </h3>

                  <p className="text-xs sm:text-sm text-[#5c5852] dark:text-[#b5afa4] mt-2 line-clamp-3 leading-relaxed">
                    {card.prompt}
                  </p>
                </button>

                <div className="pt-3 border-t border-[#2b2926]/10 dark:border-white/10 flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#78736a] dark:text-[#8b857b] truncate">
                    {card.tags.slice(0, 2).join(' · ')}
                  </span>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onToggleFavorite(card.id)}
                      aria-label={fav ? `取消收藏 ${card.title}` : `收藏 ${card.title}`}
                      className={`p-1.5 rounded-full hover:bg-[#fffef2] dark:hover:bg-[#1d1b18] cursor-pointer ${
                        fav
                          ? 'text-[#b45309] dark:text-[#fbbf24]'
                          : 'text-[#78736a] dark:text-[#8b857b]'
                      }`}
                    >
                      <Bookmark
                        className="w-3.5 h-3.5"
                        fill={fav ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onNavigate({ view: 'study', scope, cardId: card.id })
                      }
                      className="inline-flex items-center gap-1 font-semibold text-[#b45309] dark:text-[#fbbf24] hover:underline cursor-pointer"
                    >
                      <span>学习</span>
                      <ArrowRight className="w-3 h-3" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="rounded-[20px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] divide-y divide-[#2b2926]/10 dark:divide-white/10 overflow-hidden">
          {visibleCards.map((card) => {
            const meta = getCardMetaNames(card);
            const status = getCardStatus(userState, card.id);
            const fav = isCardFavorited(userState, card.id);

            return (
              <div
                key={card.id}
                data-testid={`collection-row-${card.id}`}
                className="px-5 py-4 flex items-center justify-between gap-4 hover:bg-[#fffef2] dark:hover:bg-[#1f1c18] transition-colors"
              >
                <button
                  type="button"
                  onClick={() =>
                    onNavigate({ view: 'study', scope, cardId: card.id })
                  }
                  className="text-left min-w-0 flex-1 cursor-pointer"
                >
                  <div className="flex items-center gap-2 text-xs text-[#5c5852] dark:text-[#b5afa4]">
                    <span className="font-hand text-base text-[#b45309] dark:text-[#fbbf24]">
                      {meta.subjectName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{meta.chapterTitle}</span>
                    <span aria-hidden="true">·</span>
                    <span>{CARD_TYPE_LABELS[card.type]}</span>
                  </div>
                  <p className="font-display text-lg font-semibold text-[#2b2926] dark:text-[#f5f2e8] truncate mt-0.5">
                    {card.title}
                  </p>
                </button>

                <div className="flex items-center gap-3 shrink-0">
                  {status !== 'unseen' && (
                    <span
                      className={`text-xs font-semibold ${
                        status === 'mastered'
                          ? 'text-[#0f766e] dark:text-[#2dd4bf]'
                          : 'text-[#b45309] dark:text-[#fbbf24]'
                      }`}
                    >
                      {status === 'mastered' ? '已掌握' : '待复习'}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => onToggleFavorite(card.id)}
                    aria-label={fav ? `取消收藏 ${card.title}` : `收藏 ${card.title}`}
                    className={`p-1.5 rounded-full cursor-pointer ${
                      fav
                        ? 'text-[#b45309] dark:text-[#fbbf24]'
                        : 'text-[#78736a] dark:text-[#8b857b]'
                    }`}
                  >
                    <Bookmark
                      className="w-3.5 h-3.5"
                      fill={fav ? 'currentColor' : 'none'}
                      aria-hidden="true"
                    />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({ view: 'study', scope, cardId: card.id })
                    }
                    className="text-xs font-semibold text-[#b45309] dark:text-[#fbbf24] hover:underline cursor-pointer"
                  >
                    打开
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};
