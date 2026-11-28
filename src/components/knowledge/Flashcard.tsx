import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  Check,
  Eye,
  EyeOff,
  ListOrdered,
  RotateCcw,
} from 'lucide-react';
import {
  CARD_TYPE_LABELS,
  getCardMetaNames,
  getCardStatus,
  isCardFavorited,
} from '../../state/knowledgeStore';
import {
  CardMasteryStatus,
  CollectionScope,
  KnowledgeCard,
  KnowledgeRoute,
  KnowledgeUserState,
} from '../../types/knowledge';
import { MathText } from '../../utils/mathRender';
import { CodeCard } from './CodeCard';
import { ComparisonCard } from './ComparisonCard';
import { ConceptCard } from './ConceptCard';
import { FormulaCard } from './FormulaCard';

interface FlashcardProps {
  cards: KnowledgeCard[];
  currentCardId: string;
  scope: CollectionScope;
  userState: KnowledgeUserState;
  disabled?: boolean;
  onSelectCard: (cardId: string) => void;
  onNavigate: (route: KnowledgeRoute) => void;
  onToggleFavorite: (cardId: string) => void;
  onSetMastery: (cardId: string, status: CardMasteryStatus) => void;
}

export const Flashcard: React.FC<FlashcardProps> = ({
  cards,
  currentCardId,
  scope,
  userState,
  disabled = false,
  onSelectCard,
  onNavigate,
  onToggleFavorite,
  onSetMastery,
}) => {
  const currentIndex = Math.max(
    0,
    cards.findIndex((c) => c.id === currentCardId)
  );
  const card = cards[currentIndex] ?? cards[0];

  const [answerVisible, setAnswerVisible] = useState<boolean>(
    !userState.settings.hideAnswerByDefault
  );
  const [jumpOpen, setJumpOpen] = useState<boolean>(false);

  // Reset reveal state cleanly whenever switching cards
  useEffect(() => {
    setAnswerVisible(!userState.settings.hideAnswerByDefault);
    setJumpOpen(false);
  }, [card?.id, userState.settings.hideAnswerByDefault]);

  const canPrev = currentIndex > 0;
  const canNext = currentIndex < cards.length - 1;

  const goPrev = React.useCallback(() => {
    if (canPrev) {
      onSelectCard(cards[currentIndex - 1].id);
    }
  }, [canPrev, cards, currentIndex, onSelectCard]);

  const goNext = React.useCallback(() => {
    if (canNext) {
      onSelectCard(cards[currentIndex + 1].id);
    }
  }, [canNext, cards, currentIndex, onSelectCard]);

  // Keyboard navigation: Left/Right cards, Space toggle answer, F favorite
  useEffect(() => {
    if (disabled || !card) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT')
      ) {
        return;
      }

      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.code === 'Space') {
        e.preventDefault();
        setAnswerVisible((v) => !v);
      } else if (e.key === 'f' || e.key === 'F') {
        e.preventDefault();
        onToggleFavorite(card.id);
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [card, disabled, goNext, goPrev, onToggleFavorite]);

  if (!card) {
    return (
      <div className="rounded-[20px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#fffef2] dark:bg-[#24211d] p-10 text-center">
        <p className="text-sm text-[#5c5852] dark:text-[#b5afa4]">
          当前学习集暂无卡片。
        </p>
        <button
          type="button"
          onClick={() => onNavigate({ view: 'dashboard' })}
          className="mt-4 min-h-[38px] px-4 py-2 text-xs font-semibold rounded-full bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926] cursor-pointer"
        >
          返回知识库
        </button>
      </div>
    );
  }

  const meta = getCardMetaNames(card);
  const status = getCardStatus(userState, card.id);
  const fav = isCardFavorited(userState, card.id);

  return (
    <div data-testid="flashcard-study" className="max-w-3xl mx-auto space-y-5">
      {/* Study Top Context Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate({ view: 'collection', scope })}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] dark:hover:text-[#f5f2e8] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>返回知识集列表</span>
        </button>

        <div className="relative flex items-center gap-3">
          <span
            data-testid="study-counter"
            className="font-hand text-xl text-[#b45309] dark:text-[#fbbf24] font-mono-tabular"
          >
            {String(currentIndex + 1).padStart(2, '0')} /{' '}
            {String(cards.length).padStart(2, '0')}
          </span>

          <button
            type="button"
            onClick={() => setJumpOpen((o) => !o)}
            aria-expanded={jumpOpen}
            className="min-h-[34px] px-3.5 py-1 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] text-[#2b2926] dark:text-[#f5f2e8] hover:border-[#b45309] dark:hover:border-[#fbbf24] transition-colors cursor-pointer"
          >
            <ListOrdered className="w-3.5 h-3.5" aria-hidden="true" />
            <span>快速跳转</span>
          </button>

          {jumpOpen && (
            <div className="absolute right-0 top-full mt-2 w-72 max-h-72 overflow-y-auto rounded-2xl border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] shadow-[6px_6px_0_#2b2926] dark:shadow-[6px_6px_0_#000000] z-30 divide-y divide-[#2b2926]/10 dark:divide-white/10">
              {cards.map((item, idx) => {
                const isCurrent = item.id === card.id;
                const itemStatus = getCardStatus(userState, item.id);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      onSelectCard(item.id);
                      setJumpOpen(false);
                    }}
                    className={`w-full text-left px-3.5 py-2.5 text-xs flex items-center justify-between gap-2 transition-colors cursor-pointer ${
                      isCurrent
                        ? 'bg-[#fffef2] dark:bg-[#1d1b18] font-semibold text-[#b45309] dark:text-[#fbbf24]'
                        : 'text-[#2b2926] dark:text-[#f5f2e8] hover:bg-[#fffef2] dark:hover:bg-[#1d1b18]'
                    }`}
                  >
                    <span className="truncate">
                      {String(idx + 1).padStart(2, '0')}. {item.title}
                    </span>
                    {itemStatus === 'mastered' && (
                      <Check
                        className="w-3.5 h-3.5 text-[#0f766e] dark:text-[#2dd4bf] shrink-0"
                        aria-hidden="true"
                      />
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Main Centered Editorial Study Card */}
      <article className="rounded-[24px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] p-6 sm:p-8 shadow-[8px_8px_0_#2b2926] dark:shadow-[8px_8px_0_#000000]">
        {/* Card Header Metadata (zero pills, clean text separators) */}
        <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-dashed border-[#2b2926]/20 dark:border-white/15">
          <div className="text-xs text-[#5c5852] dark:text-[#b5afa4] flex flex-wrap items-center gap-1.5">
            <span className="font-semibold text-[#b45309] dark:text-[#fbbf24]">
              {meta.subjectName}
            </span>
            <span aria-hidden="true">·</span>
            <span>{meta.chapterTitle}</span>
            <span aria-hidden="true">·</span>
            <span>{meta.setTitle}</span>
            <span aria-hidden="true">·</span>
            <span>{CARD_TYPE_LABELS[card.type]}</span>
          </div>

          <div className="flex items-center gap-3 text-xs shrink-0">
            {status !== 'unseen' && (
              <span
                className={`inline-flex items-center gap-1 font-semibold ${
                  status === 'mastered'
                    ? 'text-[#0f766e] dark:text-[#2dd4bf]'
                    : 'text-[#b45309] dark:text-[#fbbf24]'
                }`}
              >
                {status === 'mastered' ? (
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                )}
                <span>{status === 'mastered' ? '已掌握' : '待复习'}</span>
              </span>
            )}

            <button
              type="button"
              onClick={() => onToggleFavorite(card.id)}
              aria-pressed={fav}
              aria-label={fav ? '取消收藏 (F)' : '收藏卡片 (F)'}
              className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full transition-colors cursor-pointer ${
                fav
                  ? 'text-[#b45309] dark:text-[#fbbf24] bg-[#f59e0b]/10'
                  : 'text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] dark:hover:text-[#f5f2e8]'
              }`}
            >
              <Bookmark
                className="w-3.5 h-3.5"
                fill={fav ? 'currentColor' : 'none'}
                aria-hidden="true"
              />
              <span>{fav ? '已收藏' : '收藏'}</span>
            </button>
          </div>
        </div>

        {/* Question / Recall Prompt */}
        <div className="py-5">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b2926] dark:text-[#f5f2e8] leading-snug">
            {card.title}
          </h1>
          <p className="mt-3 text-sm sm:text-base text-[#4b4741] dark:text-[#d5cfc4] leading-relaxed">
            <MathText text={card.prompt} />
          </p>
        </div>

        {/* Answer Area (Active Recall Conceal / Reveal) */}
        <div className="pt-5 border-t border-dashed border-[#2b2926]/20 dark:border-white/15">
          {!answerVisible ? (
            <button
              type="button"
              data-testid="reveal-answer-btn"
              onClick={() => setAnswerVisible(true)}
              className="w-full py-8 px-5 rounded-2xl border-2 border-dashed border-[#2b2926]/40 dark:border-[#6b6358] bg-[#fffef2] dark:bg-[#1d1b18] hover:border-[#b45309] dark:hover:border-[#fbbf24] transition-colors flex flex-col items-center justify-center gap-2 text-center cursor-pointer"
            >
              <Eye
                className="w-5 h-5 text-[#b45309] dark:text-[#fbbf24]"
                aria-hidden="true"
              />
              <span className="text-sm font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
                显示答案与解析
              </span>
              <span className="text-xs text-[#5c5852] dark:text-[#b5afa4]">
                先尝试主动回忆核心推导或代码要点，点击或按空格键 (Space) 揭晓
              </span>
            </button>
          ) : (
            <div data-testid="card-answer-body" className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="font-hand text-lg text-[#b45309] dark:text-[#fbbf24]">
                  参考解析
                </span>
                <button
                  type="button"
                  onClick={() => setAnswerVisible(false)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] dark:hover:text-[#f5f2e8] cursor-pointer"
                >
                  <EyeOff className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>隐藏答案</span>
                </button>
              </div>

              {card.type === 'formula' && card.formula && (
                <FormulaCard payload={card.formula} />
              )}
              {card.type === 'code' && card.code && (
                <CodeCard payload={card.code} />
              )}
              {card.type === 'concept' && card.concept && (
                <ConceptCard payload={card.concept} />
              )}
              {card.type === 'comparison' && card.comparison && (
                <ComparisonCard payload={card.comparison} />
              )}
              {card.type === 'standard' && card.standard && (
                <div className="space-y-3">
                  <p className="text-sm sm:text-base text-[#2b2926] dark:text-[#f5f2e8] leading-relaxed font-medium">
                    <MathText text={card.standard.answer} />
                  </p>
                  {card.standard.notes && (
                    <p className="text-xs sm:text-sm text-[#5c5852] dark:text-[#b5afa4] leading-relaxed pt-2 border-t border-dashed border-[#2b2926]/15 dark:border-white/15">
                      <MathText text={card.standard.notes} />
                    </p>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Bottom Action Strip */}
        <div className="mt-6 pt-5 border-t border-dashed border-[#2b2926]/20 dark:border-white/15 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={goPrev}
              disabled={!canPrev}
              className="min-h-[40px] px-4 py-2 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#1d1b18] text-[#2b2926] dark:text-[#f5f2e8] hover:bg-[#fffef2] dark:hover:border-[#fbbf24] disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              <span>上一张</span>
            </button>

            <button
              type="button"
              onClick={goNext}
              disabled={!canNext}
              className="min-h-[40px] px-4 py-2 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#1d1b18] text-[#2b2926] dark:text-[#f5f2e8] hover:bg-[#fffef2] dark:hover:border-[#fbbf24] disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap cursor-pointer"
            >
              <span>下一张</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                onSetMastery(
                  card.id,
                  status === 'review' ? 'unseen' : 'review'
                );
              }}
              className={`min-h-[40px] px-4 py-2 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full border-2 transition-colors whitespace-nowrap cursor-pointer ${
                status === 'review'
                  ? 'border-[#b45309] bg-[#f59e0b]/15 text-[#b45309] dark:border-[#fbbf24] dark:text-[#fbbf24]'
                  : 'border-[#2b2926]/30 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18] text-[#2b2926] dark:text-[#f5f2e8] hover:border-[#b45309] dark:hover:border-[#fbbf24]'
              }`}
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>需要复习</span>
            </button>

            <button
              type="button"
              onClick={() => {
                onSetMastery(
                  card.id,
                  status === 'mastered' ? 'unseen' : 'mastered'
                );
              }}
              className={`min-h-[40px] px-4 py-2 inline-flex items-center gap-1.5 text-xs font-semibold rounded-full border-2 transition-colors whitespace-nowrap cursor-pointer ${
                status === 'mastered'
                  ? 'border-[#0f766e] bg-[#0f766e] text-[#ffffff] dark:border-[#2dd4bf] dark:bg-[#2dd4bf] dark:text-[#141311]'
                  : 'border-[#2b2926] dark:border-[#f59e0b] bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926] hover:opacity-90'
              }`}
            >
              <Check className="w-3.5 h-3.5" aria-hidden="true" />
              <span>已掌握</span>
            </button>
          </div>
        </div>
      </article>

      {/* Quiet Keyboard Shortcut Legend */}
      <p className="text-center text-xs text-[#5c5852] dark:text-[#b5afa4]">
        快捷键：← 上一张 · → 下一张 · Space 显示/隐藏答案 · F 收藏卡片
      </p>
    </div>
  );
};
