import React, { useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { Check, Eye, EyeOff, RotateCcw } from 'lucide-react';
import {
  applyWheelDelta,
  beginDrag,
  computeLeafKinematics,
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
  FolioSessionSpec,
  getWordStatus,
  LearningProgressState,
  WordMasteryStatus,
} from '../state/learningProgress';
import { BookLeaf, LeafElementHandles } from './BookLeaf';
import { ImpactFxOverlay, ImpactSignal } from './ImpactFxOverlay';

export interface BookDeckHandle {
  stepBy: (delta: number) => void;
  jumpTo: (pageIndex: number) => void;
  setFeel: (feel: FeelPreset) => void;
}

interface BookFolioDeckProps {
  sessions: FolioSessionSpec[];
  activeSessionIndex: number;
  initialPage: number;
  feel: FeelPreset;
  disabled?: boolean;
  progress: LearningProgressState;
  impactSignal: ImpactSignal | null;
  onPageChange: (page: number) => void;
  onSelectSession: (sessionIndex: number) => void;
  onMarkWord: (wordId: string, status: WordMasteryStatus, advanceNext?: boolean) => void;
}

export const BookFolioDeck = React.forwardRef<BookDeckHandle, BookFolioDeckProps>(
  (
    {
      sessions,
      activeSessionIndex,
      initialPage,
      feel,
      disabled = false,
      progress,
      impactSignal,
      onPageChange,
      onSelectSession,
      onMarkWord,
    },
    ref
  ) => {
    const safeSessionIndex = Math.min(
      Math.max(0, activeSessionIndex),
      Math.max(0, sessions.length - 1)
    );
    const activeSession = sessions[safeSessionIndex];
    const cards = activeSession?.cards ?? [];
    const totalLeaves = cards.length;

    const stageRef = useRef<HTMLDivElement | null>(null);
    const leafStageRef = useRef<HTMLDivElement | null>(null);
    const insideCoverActionsRef = useRef<HTMLDivElement | null>(null);
    const leafHandlesRef = useRef<Array<LeafElementHandles | null>>([]);
    const lowerEdgeRef = useRef<HTMLDivElement | null>(null);
    const upperEdgeRef = useRef<HTMLDivElement | null>(null);

    const physicsRef = useRef(
      createInitialPhysicsState(totalLeaves, Math.min(initialPage, totalLeaves), feel)
    );
    const rafIdRef = useRef<number | null>(null);
    const lastFrameMsRef = useRef<number | null>(null);
    const lastReportedPageRef = useRef<number>(Math.min(initialPage, totalLeaves));
    const activePointerIdRef = useRef<number | null>(null);
    const isSinglePageSwipeRef = useRef<boolean>(false);

    const [maskOverrides, setMaskOverrides] = useState<Record<string, boolean>>({});
    const [activePage, setActivePage] = useState<number>(
      Math.min(initialPage, totalLeaves)
    );

    useEffect(() => {
      setMaskOverrides({});
    }, [progress.recallMask]);

    const applyKinematicsToDom = useCallback(() => {
      const state = physicsRef.current;
      const p = state.progress;
      const topVersoIndex = Math.round(p) - 1;

      for (let i = 0; i < totalLeaves; i++) {
        const handles = leafHandlesRef.current[i];
        if (!handles || !handles.wrapper) continue;

        const k = computeLeafKinematics(i, p, totalLeaves);
        handles.wrapper.style.transform = `translate3d(0, 0, ${k.zOffsetPx.toFixed(
          2
        )}px) rotateX(${k.angleDeg.toFixed(3)}deg)`;
        handles.wrapper.style.zIndex = String(k.zIndex);

        if (handles.rectoHighlight) {
          handles.rectoHighlight.style.opacity = k.rectoHighlightOpacity.toFixed(3);
        }
        if (handles.rectoShade) {
          handles.rectoShade.style.opacity = k.rectoShadeOpacity.toFixed(3);
        }
        if (handles.versoShade) {
          handles.versoShade.style.opacity = k.versoShadeOpacity.toFixed(3);
        }
        if (handles.underlayShadow) {
          handles.underlayShadow.style.opacity = k.underlayShadowOpacity.toFixed(3);
        }
        if (handles.versoActions) {
          handles.versoActions.style.pointerEvents =
            k.angleDeg > 95 && i === topVersoIndex ? 'auto' : 'none';
        }
      }

      if (insideCoverActionsRef.current) {
        insideCoverActionsRef.current.style.pointerEvents =
          Math.round(p) === 0 ? 'auto' : 'none';
      }

      const remainingLower = Math.max(0, totalLeaves - p);
      const accumulatedUpper = Math.max(0, p);
      if (lowerEdgeRef.current) {
        const px = Math.min(10, remainingLower * 0.9);
        lowerEdgeRef.current.style.height = `${px.toFixed(1)}px`;
        lowerEdgeRef.current.style.opacity = remainingLower > 0.05 ? '1' : '0';
      }
      if (upperEdgeRef.current) {
        const px = Math.min(10, accumulatedUpper * 0.9);
        upperEdgeRef.current.style.height = `${px.toFixed(1)}px`;
        upperEdgeRef.current.style.opacity = accumulatedUpper > 0.05 ? '1' : '0';
      }

      const discretePage = Math.round(p);
      if (stageRef.current) {
        stageRef.current.setAttribute('data-progress', p.toFixed(3));
        stageRef.current.setAttribute('data-current-page', String(discretePage));
        stageRef.current.setAttribute('data-mode', state.mode);
      }

      if (discretePage !== lastReportedPageRef.current) {
        lastReportedPageRef.current = discretePage;
        setActivePage(discretePage);
        onPageChange(discretePage);
      }
    }, [onPageChange, totalLeaves]);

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

    const registerHandles = useCallback(
      (index: number, handles: LeafElementHandles) => {
        leafHandlesRef.current[index] = handles;
      },
      []
    );

    useEffect(() => {
      if (rafIdRef.current !== null) {
        cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
      leafHandlesRef.current = Array(totalLeaves).fill(null);
      const bounded = Math.min(Math.max(0, initialPage), totalLeaves);
      physicsRef.current = createInitialPhysicsState(totalLeaves, bounded, feel);
      lastReportedPageRef.current = bounded;
      setActivePage(bounded);
      applyKinematicsToDom();
    }, [activeSession?.id, totalLeaves, applyKinematicsToDom]); // eslint-disable-line react-hooks/exhaustive-deps

    useImperativeHandle(
      ref,
      () => ({
        stepBy: (delta: number) => {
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
        jumpTo: (pageIndex: number) => {
          const reducedMotion =
            typeof window !== 'undefined' &&
            window.matchMedia('(prefers-reduced-motion: reduce)').matches;
          physicsRef.current = jumpToPage(physicsRef.current, pageIndex);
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
      [applyKinematicsToDom, startLoop]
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
      if (disabled) return;
      const handleWheel = (e: WheelEvent) => {
        e.preventDefault();
        physicsRef.current = applyWheelDelta(
          physicsRef.current,
          e.deltaY,
          e.deltaMode,
          performance.now()
        );
        startLoop();
      };
      window.addEventListener('wheel', handleWheel, { passive: false });
      return () => window.removeEventListener('wheel', handleWheel);
    }, [disabled, startLoop]);

    // Space reveals mask, 1 marks learning, 2 marks mastered on the current spread word (`cards[activePage]`)
    useEffect(() => {
      if (disabled || totalLeaves === 0) return;
      const handleFolioKeys = (e: KeyboardEvent) => {
        const tag = (e.target as HTMLElement | null)?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        const currentCard = cards[activePage];
        if (!currentCard) return;

        if (e.code === 'Space') {
          e.preventDefault();
          setMaskOverrides((prev) => ({
            ...prev,
            [currentCard.id]: !(prev[currentCard.id] ?? progress.recallMask),
          }));
        } else if (e.key === '1') {
          e.preventDefault();
          onMarkWord(currentCard.id, 'learning', true);
        } else if (e.key === '2') {
          e.preventDefault();
          onMarkWord(currentCard.id, 'mastered', true);
        }
      };
      window.addEventListener('keydown', handleFolioKeys);
      return () => window.removeEventListener('keydown', handleFolioKeys);
    }, [activePage, cards, disabled, onMarkWord, progress.recallMask, totalLeaves]);

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a, select')) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;

      activePointerIdRef.current = e.pointerId;
      isSinglePageSwipeRef.current =
        e.pointerType === 'touch' || window.innerWidth < 768;
      e.currentTarget.setPointerCapture(e.pointerId);
      physicsRef.current = beginDrag(
        physicsRef.current,
        e.clientY,
        performance.now()
      );
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (activePointerIdRef.current !== e.pointerId) return;
      const leafHeight = leafStageRef.current?.clientHeight ?? 300;
      const dragPxPerPage = Math.max(leafHeight * 0.92, 220);

      physicsRef.current = updateDrag(
        physicsRef.current,
        e.clientY,
        performance.now(),
        dragPxPerPage,
        { singlePage: isSinglePageSwipeRef.current }
      );
      applyKinematicsToDom();
    };

    const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
      if (activePointerIdRef.current !== e.pointerId) return;
      activePointerIdRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      physicsRef.current = endDrag(physicsRef.current, performance.now(), {
        singlePage: isSinglePageSwipeRef.current,
      });
      startLoop();
    };

    const firstCard = cards[0];
    const firstCardStatus = firstCard
      ? getWordStatus(progress, firstCard.id)
      : 'unseen';
    const firstDef = firstCard ? cleanDefinition(firstCard.definition) : '';
    const isFirstMasked = Boolean(
      firstCard && (maskOverrides[firstCard.id] ?? progress.recallMask)
    );

    const sessionMastered = cards.filter(
      (c) => getWordStatus(progress, c.id) === 'mastered'
    ).length;
    const sessionLearning = cards.filter(
      (c) => getWordStatus(progress, c.id) === 'learning'
    ).length;

    const hasNextSession = safeSessionIndex < sessions.length - 1;
    const shouldShake = Boolean(impactSignal && impactSignal.tier !== 'none');

    return (
      <div
        ref={stageRef}
        data-testid="folio-stage"
        data-progress={String(Math.min(initialPage, totalLeaves))}
        data-current-page={String(Math.min(initialPage, totalLeaves))}
        data-mode="idle"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className="relative flex-1 w-full flex items-center justify-center overflow-hidden touch-none select-none cursor-grab active:cursor-grabbing px-4 py-3"
      >
        <ImpactFxOverlay signal={impactSignal} />

        {/* Open Top-Hinged Matched Bilingual Spread */}
        <div
          key={shouldShake ? `shake-${impactSignal?.id}` : 'steady'}
          className={`relative w-[min(92vw,580px)] ${
            shouldShake ? 'animate-impact-shake' : ''
          }`}
          style={{
            height: 'calc(clamp(232px, 34dvh, 306px) * 2)',
          }}
        >
          {/* UPPER HALF: Static Inside Front Cover (Matches cards[0] on Bottom Leaf 0!) */}
          <div className="absolute left-0 top-0 w-full h-1/2">
            <div
              ref={upperEdgeRef}
              style={{ height: '0px', opacity: 0 }}
              className="pointer-events-none absolute -top-[9px] left-1.5 right-1.5 rounded-t-xl bg-[repeating-linear-gradient(to_bottom,#FAF9F5_0px,#FAF9F5_1.5px,#D8D7D0_1.5px,#D8D7D0_3px)] border-x border-t border-[#CFCFC7]"
            />
            {firstCard ? (
              <div className="w-full h-full bg-[#FAF9F5] border border-[#DEDED8] rounded-t-xl rounded-b-none px-5 py-4 sm:px-7 sm:py-5 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-3 text-xs text-[#64645E] pb-2 border-b border-[#E5E4DE]">
                  <span className="font-mono-tabular text-[#1E3A8A] font-medium shrink-0">
                    #{firstCard.index} · {firstCard.word}
                  </span>
                  {firstCard.synonym && firstCard.synonym.trim() !== firstDef && (
                    <span className="hidden sm:inline truncate max-w-[160px]">
                      近义 · {firstCard.synonym}
                    </span>
                  )}
                </div>

                <div className="my-auto py-2 min-h-0">
                  {isFirstMasked ? (
                    <button
                      type="button"
                      data-testid="folio-cover-reveal-btn"
                      aria-label="显示释义"
                      title="显示释义"
                      onClick={() =>
                        setMaskOverrides((prev) => ({
                          ...prev,
                          [firstCard.id]: false,
                        }))
                      }
                      className="w-full py-3.5 rounded-md border border-dashed border-[#CFCFC7] bg-[#FFFFFF] hover:border-[#1E3A8A] text-[#1E3A8A] transition-colors flex items-center justify-center cursor-pointer"
                    >
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    </button>
                  ) : (
                    <div className="flex items-start justify-between gap-3 animate-paper-unmask">
                      <div className="min-w-0">
                        <p className="text-lg sm:text-xl font-semibold text-[#141413] leading-snug">
                          {firstDef}
                        </p>
                        {firstCard.exampleZh && (
                          <p className="text-xs sm:text-[13.5px] leading-relaxed text-[#4A4A45] mt-2">
                            {firstCard.exampleZh}
                          </p>
                        )}
                      </div>
                      <button
                        type="button"
                        data-testid="folio-cover-hide-btn"
                        aria-label="隐藏释义"
                        title="隐藏释义"
                        onClick={() =>
                          setMaskOverrides((prev) => ({
                            ...prev,
                            [firstCard.id]: true,
                          }))
                        }
                        className="p-1 rounded text-[#64645E] hover:text-[#141413] hover:bg-[#ECECE7]/70 transition-colors shrink-0 cursor-pointer"
                      >
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  )}
                </div>

                <div
                  ref={insideCoverActionsRef}
                  className="pt-2.5 border-t border-[#E5E4DE] flex items-center justify-end gap-3"
                >
                  <div className="flex items-center gap-2 ml-auto">
                    <button
                      type="button"
                      onClick={() => onMarkWord(firstCard.id, 'learning', true)}
                      className={`min-h-[36px] px-3 py-1.5 flex items-center gap-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                        firstCardStatus === 'learning'
                          ? 'border-[#9A3412] bg-[#9A3412]/10 text-[#9A3412]'
                          : 'border-[#DEDED8] bg-[#FFFFFF] text-[#4A4A45] hover:border-[#9A3412] hover:text-[#9A3412]'
                      }`}
                    >
                      <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>再记一下</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onMarkWord(firstCard.id, 'mastered', true)}
                      className={`min-h-[36px] px-3.5 py-1.5 flex items-center gap-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                        firstCardStatus === 'mastered'
                          ? 'border-[#1E3A8A] bg-[#1E3A8A] text-[#FFFFFF]'
                          : 'border-[#141413] bg-[#141413] text-[#FFFFFF] hover:bg-[#1E3A8A] hover:border-[#1E3A8A]'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>已掌握</span>
                    </button>
                  </div>
                </div>
              </div>
            ) : null}
          </div>

          {/* LOWER HALF: Static Back Cover (Session Complete Colophon Summary) */}
          <div className="absolute left-0 top-1/2 w-full h-1/2">
            <div className="w-full h-full bg-[#EAE9E4] border border-[#DEDED8] rounded-b-xl rounded-t-none p-5 sm:p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-[#64645E] pt-1">
                <span className="font-mono-tabular">本卷小结</span>
                <span className="font-mono-tabular">
                  {totalLeaves} / {totalLeaves}
                </span>
              </div>

              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#141413]">
                  「{activeSession?.title}」已完成
                </h2>
                <p className="text-xs sm:text-[13px] leading-relaxed text-[#575751] mt-1.5 max-w-md">
                  已掌握 {sessionMastered} · 待强化 {sessionLearning} · {progress.xp} XP（最佳连胜 ×{progress.bestStreak}）
                </p>
              </div>

              <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-[#DEDED8]">
                <button
                  type="button"
                  onClick={() => {
                    physicsRef.current = jumpToPage(physicsRef.current, 0);
                    startLoop();
                  }}
                  className="min-h-[38px] px-3.5 py-2 text-xs font-medium border border-[#CFCFC7] bg-[#FFFFFF] text-[#141413] hover:border-[#141413] rounded-md transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
                >
                  重温本卷第 1 词
                </button>

                {hasNextSession && (
                  <button
                    type="button"
                    onClick={() => onSelectSession(safeSessionIndex + 1)}
                    className="min-h-[38px] px-4 py-2 text-xs font-medium bg-[#141413] text-[#FFFFFF] hover:bg-[#1E3A8A] rounded-md transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
                  >
                    进入下一卷 →
                  </button>
                )}
              </div>
            </div>

            <div
              ref={lowerEdgeRef}
              style={{ height: '10px', opacity: 1 }}
              className="pointer-events-none absolute top-full left-1.5 right-1.5 rounded-b-xl bg-[repeating-linear-gradient(to_bottom,#FFFFFF_0px,#FFFFFF_1.5px,#D8D7D0_1.5px,#D8D7D0_3px)] border-x border-b border-[#CFCFC7]"
            />
          </div>

          {/* 3D HINGED LEAF STAGE */}
          <div
            ref={leafStageRef}
            className="absolute left-0 top-1/2 w-full h-1/2 book-perspective preserve-3d pointer-events-none"
          >
            {cards.map((card, index) => {
              const nextCard = cards[index + 1] ?? null;
              return (
                <BookLeaf
                  key={`${activeSession.id}-${card.id}`}
                  rectoCard={card}
                  versoCard={nextCard}
                  rectoStatus={getWordStatus(progress, card.id)}
                  versoStatus={
                    nextCard ? getWordStatus(progress, nextCard.id) : 'unseen'
                  }
                  index={index}
                  totalLeaves={totalLeaves}
                  sessionNumber={activeSession.number}
                  isVersoMasked={Boolean(
                    nextCard && (maskOverrides[nextCard.id] ?? progress.recallMask)
                  )}
                  onToggleVersoMask={(wordId) =>
                    setMaskOverrides((prev) => ({
                      ...prev,
                      [wordId]: !(prev[wordId] ?? progress.recallMask),
                    }))
                  }
                  onMarkWord={onMarkWord}
                  onJumpToStart={() => {
                    physicsRef.current = jumpToPage(physicsRef.current, 0);
                    startLoop();
                  }}
                  registerHandles={registerHandles}
                />
              );
            })}
          </div>

          {/* FIXED TOP HINGE ANCHORS */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute left-0 right-0 top-1/2 -translate-y-1/2 h-[2px] z-[200] flex items-center justify-between"
          >
            <span className="w-2.5 h-3 -ml-1.5 rounded-l-sm bg-[#272724] shadow-xs" />
            <span className="flex-1 h-[1px] bg-[#141413]/15" />
            <span className="w-2.5 h-3 -mr-1.5 rounded-r-sm bg-[#272724] shadow-xs" />
          </div>
        </div>
      </div>
    );
  }
);

BookFolioDeck.displayName = 'BookFolioDeck';
