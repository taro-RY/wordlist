import React, { useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Check, Eye, EyeOff, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { WordCardSpec } from '../data/wordlist';
import {
  applyWheelDelta,
  beginDrag,
  computeWordlistCardKinematics,
  createInitialPhysicsState,
  endDrag,
  FeelPreset,
  jumpToPage,
  setPhysicsFeel,
  stepPageBy,
  stepPhysics,
  updateDrag,
} from '../physics/bookFlipPhysics';
import {
  cleanDefinition,
  computeWordCardMask,
  DeckFilterMode,
  getWordStatus,
  highlightWordSegments,
  LearningProgressState,
  WordMasteryStatus,
} from '../state/learningProgress';
import { BookDeckHandle } from './BookFolioDeck';
import { ImpactFxOverlay, ImpactSignal } from './ImpactFxOverlay';
import { useMusic } from './MusicContext';

interface WordlistDeckProps {
  cards: WordCardSpec[];
  totalCorpusCount: number;
  remainingUnmasteredCount?: number;
  activeFilter: DeckFilterMode;
  isChallengeHand: boolean;
  challengeCompleted: boolean;
  dealEpoch: number;
  initialIndex: number;
  feel: FeelPreset;
  disabled?: boolean;
  progress: LearningProgressState;
  impactSignal: ImpactSignal | null;
  onIndexChange: (index: number) => void;
  onMarkWord: (wordId: string, status: WordMasteryStatus, advanceNext?: boolean) => void;
  onResetFilter: () => void;
  onDrawNewHand: () => void;
  onExitChallengeHand: () => void;
}

interface CardDomHandles {
  wrapper: HTMLDivElement | null;
  shade: HTMLDivElement | null;
  highlight: HTMLDivElement | null;
  actions: HTMLDivElement | null;
}

export const WordlistDeck = React.forwardRef<BookDeckHandle, WordlistDeckProps>(
  (
    {
      cards,
      totalCorpusCount,
      remainingUnmasteredCount = 0,
      activeFilter,
      isChallengeHand,
      challengeCompleted,
      dealEpoch,
      initialIndex,
      feel,
      disabled = false,
      progress,
      impactSignal,
      onIndexChange,
      onMarkWord,
      onResetFilter,
      onDrawNewHand,
      onExitChallengeHand,
    },
    ref
  ) => {
    const totalCards = cards.length;
    const clampedInitial = Math.min(Math.max(0, initialIndex), Math.max(0, totalCards - 1));

    const stageRef = useRef<HTMLDivElement | null>(null);
    const cardStackRef = useRef<HTMLDivElement | null>(null);
    const handlesRef = useRef<Array<CardDomHandles | null>>([]);
    const physicsRef = useRef(
      createInitialPhysicsState(Math.max(0, totalCards - 1), clampedInitial, feel)
    );
    const rafIdRef = useRef<number | null>(null);
    const lastFrameMsRef = useRef<number | null>(null);
    const lastReportedRef = useRef<number>(clampedInitial);
    const activePointerIdRef = useRef<number | null>(null);
    const dragAxisRef = useRef<'x' | 'y' | null>(null);
    const dragStartPosRef = useRef<{ x: number; y: number } | null>(null);
    const isSinglePageSwipeRef = useRef<boolean>(false);

    const { speakEnglish, speakingText } = useMusic();

    const [maskOverrides, setMaskOverrides] = useState<Record<string, boolean>>({});
    const [activeCardIndex, setActiveCardIndex] = useState<number>(clampedInitial);
    const [dealingActive, setDealingActive] = useState<boolean>(true);
    const [shakeActive, setShakeActive] = useState<boolean>(false);

    useEffect(() => {
      setMaskOverrides({});
    }, [progress.recallMask]);

    // Trigger impact shake via class toggle without remounting the 3D card stack
    useEffect(() => {
      if (!impactSignal || impactSignal.tier === 'none') {
        setShakeActive(false);
        return;
      }
      setShakeActive(false);
      const raf = requestAnimationFrame(() => {
        setShakeActive(true);
      });
      return () => cancelAnimationFrame(raf);
    }, [impactSignal]);

    useEffect(() => {
      if (disabled || !isChallengeHand || !challengeCompleted) return;
      const onKeyDown = (e: KeyboardEvent) => {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (e.key === 'Enter') {
          e.preventDefault();
          onDrawNewHand();
        }
      };
      window.addEventListener('keydown', onKeyDown);
      return () => window.removeEventListener('keydown', onKeyDown);
    }, [challengeCompleted, disabled, isChallengeHand, onDrawNewHand]);

    const applyKinematicsToDom = useCallback(() => {
      const state = physicsRef.current;
      const p = state.progress;
      const activeIdx = Math.round(p);

      for (let i = 0; i < totalCards; i++) {
        const h = handlesRef.current[i];
        if (!h || !h.wrapper) continue;

        const d = i - p;
        if (d < -1.05 || d > 4.25) {
          if (h.wrapper.style.display !== 'none') {
            h.wrapper.style.display = 'none';
          }
          continue;
        }

        const k = computeWordlistCardKinematics(i, p, totalCards);
        if (k.opacity <= 0.005) {
          if (h.wrapper.style.display !== 'none') {
            h.wrapper.style.display = 'none';
          }
          continue;
        }

        if (h.wrapper.style.display !== 'block') {
          h.wrapper.style.display = 'block';
        }

        h.wrapper.style.transform = `translate3d(${k.translateXPx.toFixed(
          2
        )}px, 0, ${k.translateZPx.toFixed(2)}px) rotateY(${k.angleDeg.toFixed(3)}deg)`;
        h.wrapper.style.opacity = k.opacity.toFixed(3);
        h.wrapper.style.zIndex = String(k.zIndex);

        if (h.shade) {
          h.shade.style.opacity = k.shadeOpacity.toFixed(3);
        }
        if (h.highlight) {
          const highlightOpacity =
            k.angleDeg < 0 ? Math.min(0.42, (Math.abs(k.angleDeg) / 55) * 0.42) : 0;
          h.highlight.style.opacity = highlightOpacity.toFixed(3);
        }
        if (h.actions) {
          h.actions.style.pointerEvents = i === activeIdx ? 'auto' : 'none';
        }
      }

      if (stageRef.current) {
        stageRef.current.setAttribute('data-progress', p.toFixed(3));
        stageRef.current.setAttribute('data-current-index', String(activeIdx));
        stageRef.current.setAttribute('data-mode', state.mode);
      }

      if (activeIdx !== lastReportedRef.current) {
        lastReportedRef.current = activeIdx;
        setActiveCardIndex(activeIdx);
        onIndexChange(activeIdx);
      }
    }, [onIndexChange, totalCards]);

    const startLoop = useCallback(() => {
      if (rafIdRef.current !== null) return;
      lastFrameMsRef.current = performance.now();

      const tick = (nowMs: number) => {
        const prevMs = lastFrameMsRef.current ?? nowMs;
        lastFrameMsRef.current = nowMs;
        const dtSec = Math.min((nowMs - prevMs) / 1000, 0.05);

        physicsRef.current = stepPhysics(physicsRef.current, dtSec, nowMs);
        applyKinematicsToDom();

        if (
          physicsRef.current.mode === 'coasting' ||
          physicsRef.current.mode === 'settling'
        ) {
          rafIdRef.current = requestAnimationFrame(tick);
        } else {
          rafIdRef.current = null;
          lastFrameMsRef.current = null;
        }
      };

      rafIdRef.current = requestAnimationFrame(tick);
    }, [applyKinematicsToDom]);

    // Trigger staggered Yu-Gi-Oh card deal animation whenever dealEpoch updates
    useEffect(() => {
      setDealingActive(true);
      const timer = window.setTimeout(() => {
        setDealingActive(false);
      }, 720);
      return () => window.clearTimeout(timer);
    }, [dealEpoch]);

    // Reset physics bounds cleanly when filtered card list or challenge hand changes
    useEffect(() => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      const nextMax = Math.max(0, totalCards - 1);
      const nextIdx = Math.min(Math.max(0, initialIndex), nextMax);
      handlesRef.current = handlesRef.current.slice(0, totalCards);
      physicsRef.current = createInitialPhysicsState(nextMax, nextIdx, feel);
      lastReportedRef.current = nextIdx;
      setActiveCardIndex(nextIdx);
      applyKinematicsToDom();
    }, [totalCards, activeFilter, isChallengeHand, dealEpoch, applyKinematicsToDom]); // eslint-disable-line react-hooks/exhaustive-deps

    useImperativeHandle(
      ref,
      () => ({
        stepBy: (delta: number) => {
          if (totalCards <= 1) return;
          const reducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          physicsRef.current = stepPageBy(physicsRef.current, delta);
          if (reducedMotion && physicsRef.current.target !== null) {
            physicsRef.current = {
              ...physicsRef.current,
              progress: physicsRef.current.target,
              velocity: 0,
              mode: 'idle',
            };
            applyKinematicsToDom();
            return;
          }
          startLoop();
        },
        jumpTo: (index: number) => {
          if (totalCards === 0) return;
          const reducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          physicsRef.current = jumpToPage(physicsRef.current, index);
          if (reducedMotion && physicsRef.current.target !== null) {
            physicsRef.current = {
              ...physicsRef.current,
              progress: physicsRef.current.target,
              velocity: 0,
              mode: 'idle',
            };
            applyKinematicsToDom();
            return;
          }
          startLoop();
        },
        setFeel: (nextFeel: FeelPreset) => {
          physicsRef.current = setPhysicsFeel(physicsRef.current, nextFeel);
        },
      }),
      [applyKinematicsToDom, startLoop, totalCards]
    );

    useEffect(() => {
      applyKinematicsToDom();
      return () => {
        if (rafIdRef.current !== null) {
          cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }
      };
    }, [applyKinematicsToDom]);

    useEffect(() => {
      physicsRef.current = setPhysicsFeel(physicsRef.current, feel);
    }, [feel]);

    useEffect(() => {
      if (disabled || totalCards <= 1) return;
      const handleWheel = (e: WheelEvent) => {
        e.preventDefault();
        const dominantDelta =
          Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
        physicsRef.current = applyWheelDelta(
          physicsRef.current,
          dominantDelta,
          e.deltaMode,
          performance.now()
        );
        startLoop();
      };
      window.addEventListener('wheel', handleWheel, { passive: false });
      return () => window.removeEventListener('wheel', handleWheel);
    }, [disabled, startLoop, totalCards]);

    useEffect(() => {
      if (disabled || totalCards === 0 || challengeCompleted) return;
      const handleStudyKeys = (e: KeyboardEvent) => {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        const currentCard = cards[activeCardIndex];
        if (!currentCard) return;

        if (e.code === 'Space') {
          if (progress.recallMask !== 'off') {
            e.preventDefault();
            setMaskOverrides((prev) => ({
              ...prev,
              [currentCard.id]: !prev[currentCard.id],
            }));
          }
        } else if (e.key === '1') {
          e.preventDefault();
          onMarkWord(currentCard.id, 'learning', true);
        } else if (e.key === '2') {
          e.preventDefault();
          onMarkWord(currentCard.id, 'mastered', true);
        } else if (e.key === 'r' || e.key === 'R') {
          e.preventDefault();
          speakEnglish(currentCard.word);
        }
      };
      window.addEventListener('keydown', handleStudyKeys);
      return () => window.removeEventListener('keydown', handleStudyKeys);
    }, [
      activeCardIndex,
      cards,
      challengeCompleted,
      disabled,
      onMarkWord,
      progress.recallMask,
      speakEnglish,
      totalCards,
    ]);

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, input')) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (totalCards <= 1 || challengeCompleted) return;

      activePointerIdRef.current = e.pointerId;
      isSinglePageSwipeRef.current =
        e.pointerType === 'touch' || window.innerWidth < 768;
      dragAxisRef.current = null;
      dragStartPosRef.current = { x: e.clientX, y: e.clientY };
      e.currentTarget.setPointerCapture(e.pointerId);
      physicsRef.current = beginDrag(physicsRef.current, 0, performance.now());
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (activePointerIdRef.current !== e.pointerId || !dragStartPosRef.current) return;

      const dx = e.clientX - dragStartPosRef.current.x;
      const dy = e.clientY - dragStartPosRef.current.y;

      if (dragAxisRef.current === null && (Math.abs(dx) > 4 || Math.abs(dy) > 4)) {
        dragAxisRef.current = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      }

      const deltaAlongAxis = dragAxisRef.current === 'x' ? dx : dy;
      const stackWidth = cardStackRef.current?.clientWidth ?? 460;
      const dragPxPerCard = Math.max(stackWidth * 0.65, 220);

      physicsRef.current = updateDrag(
        physicsRef.current,
        deltaAlongAxis,
        performance.now(),
        dragPxPerCard,
        { singlePage: isSinglePageSwipeRef.current }
      );
      applyKinematicsToDom();
    };

    const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
      if (activePointerIdRef.current !== e.pointerId) return;
      activePointerIdRef.current = null;
      dragAxisRef.current = null;
      dragStartPosRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      physicsRef.current = endDrag(physicsRef.current, performance.now(), {
        singlePage: isSinglePageSwipeRef.current,
      });
      startLoop();
    };

    if (isChallengeHand && challengeCompleted) {
      return (
        <div
          ref={stageRef}
          data-testid="wordlist-stage"
          className="relative flex-1 w-full flex items-center justify-center px-4 py-6 overflow-hidden"
        >
          <ImpactFxOverlay signal={impactSignal} />
          <div
            data-testid="challenge-completed-card"
            className="relative w-[min(88vw,480px)] rounded-xl border-2 border-[#141413] bg-[#FFFFFF] p-7 sm:p-9 text-center shadow-[0_18px_40px_-16px_rgba(20,20,19,0.22)]"
          >
            <div className="pointer-events-none absolute inset-[6px] rounded-[8px] border border-[#DEDED8]" />
            <div className="relative">
              <div className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B45309]">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>五连抽词试炼通关</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#141413] mt-2">
                {cards.length} 词手牌已结算
              </h2>
              <p className="text-xs sm:text-sm text-[#575751] mt-2 leading-relaxed">
                +{Math.max(15, cards.length * 5)} XP 试炼奖励已入账 ·{' '}
                {remainingUnmasteredCount > 0
                  ? `词库还剩 ${remainingUnmasteredCount} 词待掌握`
                  : '词库全部单词已掌握'}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  data-testid="draw-next-hand-btn"
                  onClick={onDrawNewHand}
                  className="min-h-[40px] px-4 py-2 text-xs font-medium rounded-md bg-[#141413] text-[#FFFFFF] hover:bg-[#1E3A8A] transition-colors cursor-pointer"
                >
                  再抽 5 张
                </button>
                <button
                  type="button"
                  onClick={onExitChallengeHand}
                  className="min-h-[40px] px-4 py-2 text-xs font-medium rounded-md border border-[#DEDED8] bg-[#FAF9F5] text-[#141413] hover:border-[#141413] transition-colors cursor-pointer"
                >
                  返回词表
                </button>
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (totalCards === 0) {
      return (
        <div
          ref={stageRef}
          data-testid="wordlist-stage"
          className="relative flex-1 w-full flex items-center justify-center px-4 py-6"
        >
          <div className="w-[min(90vw,460px)] rounded-xl border border-[#DEDED8] bg-[#FFFFFF] p-7 sm:p-9 text-center shadow-[0_12px_32px_-16px_rgba(20,20,19,0.14)]">
            <p className="font-mono-tabular text-xs text-[#64645E]">
              0 / {totalCorpusCount}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#141413] mt-2">
              {activeFilter === 'learning'
                ? '暂无待强化单词'
                : activeFilter === 'mastered'
                  ? '暂无已掌握单词'
                  : '暂无匹配单词'}
            </h2>
            <p className="text-xs sm:text-sm text-[#575751] mt-2 leading-relaxed">
              {activeFilter === 'learning'
                ? '标记「再记一下」的单词会汇集到这里'
                : '返回全部词表继续学习'}
            </p>
            <button
              type="button"
              onClick={onResetFilter}
              className="mt-5 min-h-[40px] px-4 py-2 text-xs font-medium rounded-md bg-[#141413] text-[#FFFFFF] hover:bg-[#1E3A8A] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
            >
              查看全部 {totalCorpusCount} 个单词
            </button>
          </div>
        </div>
      );
    }

    return (
      <div
        ref={stageRef}
        data-testid="wordlist-stage"
        data-progress={clampedInitial.toFixed(3)}
        data-current-index={String(clampedInitial)}
        data-mode="idle"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className="relative flex-1 w-full flex flex-col items-center justify-center overflow-hidden touch-none select-none cursor-grab active:cursor-grabbing px-4 py-3"
      >
        <ImpactFxOverlay signal={impactSignal} />

        {isChallengeHand && (
          <div className="mb-6 flex items-center gap-2.5 text-xs text-[#575751] z-10">
            <span className="font-medium text-[#B45309]">五连抽词试炼</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-tabular">
              第 {activeCardIndex + 1} / {totalCards} 张手牌
            </span>
          </div>
        )}

        {/* Left-pillar anchored collector card stack */}
        <div
          ref={cardStackRef}
          className={`relative w-[min(86vw,500px)] h-[clamp(352px,58dvh,474px)] book-perspective preserve-3d ${
            shakeActive ? 'animate-impact-shake' : ''
          }`}
        >
          {/* Invisible stationary left vertical pillar axis */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 top-3 bottom-3 w-px bg-[#141413]/10 z-0"
          />

          {cards.map((card, i) => {
            const status = getWordStatus(progress, card.id);
            const maskState = computeWordCardMask(
              progress.recallMask,
              maskOverrides[card.id]
            );
            const cleanedDef = cleanDefinition(card.definition);
            const showSynonym =
              card.synonym &&
              card.synonym.trim() !== '' &&
              card.synonym.trim() !== cleanedDef;
            const exampleSegments = highlightWordSegments(card.example, card.word);

            // Staggered Yu-Gi-Oh card deal animation on the visible fan cards
            const dealOffset = i - clampedInitial;
            const shouldAnimateDeal =
              dealingActive && dealOffset >= 0 && dealOffset < 5;

            return (
              <div
                key={`${dealEpoch}-${card.id}`}
                ref={(el) => {
                  if (!handlesRef.current[i]) {
                    handlesRef.current[i] = {
                      wrapper: el,
                      shade: null,
                      highlight: null,
                      actions: null,
                    };
                  } else {
                    handlesRef.current[i]!.wrapper = el;
                  }
                }}
                data-testid={`wordlist-card-${i}`}
                aria-hidden={i !== activeCardIndex}
                style={{
                  transformOrigin: '0% 50%',
                  display:
                    i <= clampedInitial + 4 && i >= clampedInitial - 1
                      ? 'block'
                      : 'none',
                }}
                className="absolute inset-0 will-change-transform preserve-3d"
              >
                {/* Inner collector card shell (runs deal-in entrance without fighting wrapper's 3D physics transform) */}
                <div
                  style={
                    shouldAnimateDeal
                      ? { animationDelay: `${dealOffset * 65}ms` }
                      : undefined
                  }
                  className={`relative w-full h-full rounded-r-xl rounded-l-[4px] bg-[#FFFFFF] border ${
                    status === 'mastered'
                      ? 'border-[#1E3A8A]/45'
                      : status === 'learning'
                        ? 'border-[#9A3412]/45'
                        : 'border-[#CFCFC7]'
                  } shadow-[10px_14px_34px_-16px_rgba(20,20,19,0.22)] overflow-hidden flex flex-col justify-between p-5 sm:p-7 ${
                    shouldAnimateDeal ? 'animate-duel-deal' : ''
                  }`}
                >
                  {/* Collector card inner archival frame & corner registration diamonds */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-[7px] rounded-r-[8px] rounded-l-[2px] border border-[#ECECE7]"
                  />
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute top-[4px] right-[5px] text-[8px] leading-none ${
                      status === 'mastered' ? 'text-[#1E3A8A]' : 'text-[#CFCFC7]'
                    }`}
                  >
                    ◆
                  </span>
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-[4px] right-[5px] text-[8px] leading-none ${
                      status === 'mastered' ? 'text-[#1E3A8A]' : 'text-[#CFCFC7]'
                    }`}
                  >
                    ◆
                  </span>

                  {/* Left-edge stationary binding crease */}
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 w-[4px] bg-gradient-to-r from-[#141413]/14 to-transparent"
                  />

                  {/* Card Attribute Header: POS + Domain + Star Rank + Serial */}
                  <div className="relative flex items-center justify-between gap-3 pb-3 border-b border-[#ECECE7]">
                    <div className="flex items-center gap-2 text-xs text-[#64645E] min-w-0 truncate">
                      <span className="font-mono-tabular text-[#1E3A8A] font-medium shrink-0">
                        {card.partOfSpeech}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span className="truncate">{card.domain}</span>
                      {status !== 'unseen' && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span
                            className={`inline-flex items-center gap-1 font-medium shrink-0 ${
                              status === 'mastered' ? 'text-[#1E3A8A]' : 'text-[#9A3412]'
                            }`}
                          >
                            {status === 'mastered' ? (
                              <>
                                <Check className="w-3 h-3" aria-hidden="true" />
                                <span>已掌握</span>
                              </>
                            ) : (
                              <>
                                <RotateCcw className="w-3 h-3" aria-hidden="true" />
                                <span>待强化</span>
                              </>
                            )}
                          </span>
                        </>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        aria-hidden="true"
                        className={`text-[10px] tracking-widest ${
                          status === 'mastered'
                            ? 'text-[#B45309]'
                            : status === 'learning'
                              ? 'text-[#9A3412]/70'
                              : 'text-[#D8D7D0]'
                        }`}
                      >
                        {status === 'mastered' ? '★★★' : status === 'learning' ? '★☆☆' : '☆☆☆'}
                      </span>
                      <span className="font-mono-tabular text-xs font-medium text-[#64645E] whitespace-nowrap">
                        {isChallengeHand
                          ? `#${card.index}`
                          : `${card.index} / ${String(totalCorpusCount).padStart(3, '0')}`}
                      </span>
                    </div>
                  </div>

                  {/* Centerpiece Headword & Framed Card Lore Box */}
                  <div className="relative my-auto py-3 min-h-0 flex flex-col justify-center">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      {maskState.hideWord ? (
                        <button
                          type="button"
                          data-testid={
                            i === activeCardIndex ? 'wordlist-reveal-word-btn' : undefined
                          }
                          tabIndex={i === activeCardIndex ? 0 : -1}
                          aria-label="显示英文单词"
                          title="显示英文单词 (Space)"
                          onClick={() =>
                            setMaskOverrides((prev) => ({
                              ...prev,
                              [card.id]: true,
                            }))
                          }
                          className="min-h-[42px] px-5 py-2 rounded-md border border-dashed border-[#CFCFC7] bg-[#FAF9F5] hover:border-[#1E3A8A] text-[#1E3A8A] transition-colors inline-flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
                        >
                          <Eye className="w-5 h-5" aria-hidden="true" />
                        </button>
                      ) : (
                        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 min-w-0 animate-paper-unmask">
                          <h2 className="font-display text-3xl sm:text-[42px] leading-[1.08] font-semibold tracking-tight text-[#141413]">
                            {card.word}
                          </h2>
                          {card.phonetic && (
                            <span className="font-mono-tabular text-xs sm:text-sm text-[#64645E]">
                              {card.phonetic}
                            </span>
                          )}
                          {progress.recallMask === 'word' && (
                            <button
                              type="button"
                              data-testid={
                                i === activeCardIndex ? 'wordlist-hide-word-btn' : undefined
                              }
                              tabIndex={i === activeCardIndex ? 0 : -1}
                              aria-label="隐藏英文单词"
                              title="隐藏英文单词 (Space)"
                              onClick={() =>
                                setMaskOverrides((prev) => ({
                                  ...prev,
                                  [card.id]: false,
                                }))
                              }
                              className="p-1 rounded text-[#64645E] hover:text-[#141413] hover:bg-[#ECECE7]/60 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
                            >
                              <EyeOff className="w-4 h-4" aria-hidden="true" />
                            </button>
                          )}
                        </div>
                      )}

                      <button
                        type="button"
                        data-testid={
                          i === activeCardIndex ? 'pronounce-word-btn' : undefined
                        }
                        tabIndex={i === activeCardIndex ? 0 : -1}
                        aria-label={`朗读单词 ${card.word}`}
                        title="朗读发音 (R)"
                        onClick={() => speakEnglish(card.word)}
                        className={`min-h-[32px] px-2.5 py-1 rounded-md border text-xs font-medium inline-flex items-center gap-1.5 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                          speakingText === card.word
                            ? 'border-[#1E3A8A] bg-[#1E3A8A] text-[#FFFFFF]'
                            : 'border-[#DEDED8] bg-[#FAF9F5] text-[#4A4A45] hover:border-[#1E3A8A] hover:text-[#1E3A8A]'
                        }`}
                      >
                        <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>朗读</span>
                      </button>
                    </div>

                    {/* Framed Effect/Lore Box (Yu-Gi-Oh inspired clean editorial card text box) */}
                    <div className="mt-3 sm:mt-4 rounded-md border border-[#E5E4DE] bg-[#FAF9F5]/80 p-3.5 sm:p-4">
                      <div>
                        {maskState.hideMeaning ? (
                          <button
                            type="button"
                            data-testid={
                              i === activeCardIndex ? 'wordlist-reveal-btn' : undefined
                            }
                            tabIndex={i === activeCardIndex ? 0 : -1}
                            aria-label="显示释义"
                            title="显示释义 (Space)"
                            onClick={() =>
                              setMaskOverrides((prev) => ({
                                ...prev,
                                [card.id]: true,
                              }))
                            }
                            className="w-full py-2.5 rounded border border-dashed border-[#CFCFC7] bg-[#FFFFFF] hover:border-[#1E3A8A] text-[#1E3A8A] transition-colors flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
                          >
                            <Eye className="w-4 h-4" aria-hidden="true" />
                          </button>
                        ) : (
                          <div className="flex items-start justify-between gap-3 animate-paper-unmask">
                            <p className="text-[15px] sm:text-base leading-relaxed font-medium text-[#141413]">
                              {cleanedDef}
                            </p>
                            {progress.recallMask === 'meaning' && (
                              <button
                                type="button"
                                data-testid={
                                  i === activeCardIndex ? 'wordlist-hide-btn' : undefined
                                }
                                tabIndex={i === activeCardIndex ? 0 : -1}
                                aria-label="隐藏释义"
                                title="隐藏释义 (Space)"
                                onClick={() =>
                                  setMaskOverrides((prev) => ({
                                    ...prev,
                                    [card.id]: false,
                                  }))
                                }
                                className="p-1 rounded text-[#64645E] hover:text-[#141413] hover:bg-[#ECECE7]/60 transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
                              >
                                <EyeOff className="w-4 h-4" aria-hidden="true" />
                              </button>
                            )}
                          </div>
                        )}
                      </div>

                      <div className="mt-2.5 pt-2.5 border-t border-[#E5E4DE]">
                        <div className="flex items-start justify-between gap-2">
                          <p className="font-display italic text-[15.5px] sm:text-[17.5px] leading-snug text-[#272724]">
                            “
                            {exampleSegments.map((seg, idx) =>
                              seg.matched ? (
                                maskState.hideWord ? (
                                  <span
                                    key={idx}
                                    data-testid={
                                      i === activeCardIndex ? 'example-word-blank' : undefined
                                    }
                                    className="not-italic font-mono-tabular font-medium text-[#1E3A8A]/70 border-b-2 border-[#1E3A8A]/45 px-1.5 tracking-widest"
                                  >
                                    _____
                                  </span>
                                ) : (
                                  <span
                                    key={idx}
                                    className="not-italic font-semibold text-[#1E3A8A] underline decoration-[#1E3A8A]/35 underline-offset-4"
                                  >
                                    {seg.text}
                                  </span>
                                )
                              ) : (
                                <React.Fragment key={idx}>{seg.text}</React.Fragment>
                              )
                            )}
                            ”
                          </p>
                          <button
                            type="button"
                            tabIndex={i === activeCardIndex ? 0 : -1}
                            aria-label={`朗读例句 ${card.word}`}
                            title="朗读例句"
                            onClick={() => speakEnglish(card.example)}
                            className={`p-1.5 rounded-md transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                              speakingText === card.example
                                ? 'text-[#1E3A8A] bg-[#1E3A8A]/10'
                                : 'text-[#64645E] hover:text-[#1E3A8A] hover:bg-[#ECECE7]/60'
                            }`}
                          >
                            <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>

                        {card.exampleZh && !maskState.hideMeaning && (
                          <p className="text-xs sm:text-[13px] leading-relaxed text-[#575751] mt-1.5">
                            {card.exampleZh}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Card Footer Action Strip */}
                  <div
                    ref={(el) => {
                      if (!handlesRef.current[i]) {
                        handlesRef.current[i] = {
                          wrapper: null,
                          shade: null,
                          highlight: null,
                          actions: el,
                        };
                      } else {
                        handlesRef.current[i]!.actions = el;
                      }
                    }}
                    className="relative pt-3 border-t border-[#ECECE7] flex items-center justify-between gap-2.5"
                  >
                    <span className="hidden sm:inline text-[11px] text-[#64645E] truncate max-w-[140px]">
                      {showSynonym ? `近义 · ${card.synonym}` : card.etymology}
                    </span>

                    <div className="flex items-center gap-2 ml-auto w-full sm:w-auto justify-end">
                      <button
                        type="button"
                        onClick={() => onMarkWord(card.id, 'learning', true)}
                        className={`min-h-[38px] px-3 py-1.5 flex items-center gap-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                          status === 'learning'
                            ? 'border-[#9A3412] bg-[#9A3412]/10 text-[#9A3412]'
                            : 'border-[#DEDED8] bg-[#FAF9F5] text-[#4A4A45] hover:border-[#9A3412] hover:text-[#9A3412]'
                        }`}
                      >
                        <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>再记一下</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onMarkWord(card.id, 'mastered', true)}
                        className={`min-h-[38px] px-3.5 py-1.5 flex items-center gap-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                          status === 'mastered'
                            ? 'border-[#1E3A8A] bg-[#1E3A8A] text-[#FFFFFF]'
                            : 'border-[#141413] bg-[#141413] text-[#FFFFFF] hover:bg-[#1E3A8A] hover:border-[#1E3A8A]'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>已掌握</span>
                      </button>
                    </div>
                  </div>

                  {/* Dynamic depth shading & right-edge highlight overlays */}
                  <div
                    ref={(el) => {
                      if (!handlesRef.current[i]) {
                        handlesRef.current[i] = {
                          wrapper: null,
                          shade: el,
                          highlight: null,
                          actions: null,
                        };
                      } else {
                        handlesRef.current[i]!.shade = el;
                      }
                    }}
                    className="pointer-events-none absolute inset-0 bg-[#141413] opacity-0"
                  />
                  <div
                    ref={(el) => {
                      if (!handlesRef.current[i]) {
                        handlesRef.current[i] = {
                          wrapper: null,
                          shade: null,
                          highlight: el,
                          actions: null,
                        };
                      } else {
                        handlesRef.current[i]!.highlight = el;
                      }
                    }}
                    className="pointer-events-none absolute inset-0 bg-gradient-to-l from-white/60 via-white/15 to-transparent opacity-0"
                  />
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }
);

WordlistDeck.displayName = 'WordlistDeck';
