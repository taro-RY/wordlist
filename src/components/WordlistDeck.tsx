import React, { useCallback, useEffect, useImperativeHandle, useRef } from 'react';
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

export interface WordlistDeckHandle {
  stepBy: (delta: number) => void;
  jumpTo: (index: number) => void;
  setFeel: (feel: FeelPreset) => void;
}

interface WordlistDeckProps {
  cards: WordCardSpec[];
  initialIndex: number;
  feel: FeelPreset;
  disabled?: boolean;
  onIndexChange: (index: number) => void;
}

interface CardHandles {
  wrapper: HTMLDivElement | null;
  shade: HTMLDivElement | null;
}

export const WordlistDeck = React.forwardRef<WordlistDeckHandle, WordlistDeckProps>(
  ({ cards, initialIndex, feel, disabled = false, onIndexChange }, ref) => {
    const totalCards = cards.length;
    const maxProgress = Math.max(0, totalCards - 1);

    const stageRef = useRef<HTMLDivElement | null>(null);
    const stackRef = useRef<HTMLDivElement | null>(null);
    const cardHandlesRef = useRef<Array<CardHandles>>(
      Array.from({ length: totalCards }, () => ({ wrapper: null, shade: null }))
    );

    const physicsRef = useRef(
      createInitialPhysicsState(maxProgress, initialIndex, feel)
    );
    const rafIdRef = useRef<number | null>(null);
    const lastFrameMsRef = useRef<number | null>(null);
    const lastReportedIndexRef = useRef<number>(initialIndex);
    const activePointerIdRef = useRef<number | null>(null);
    const pointerDownPosRef = useRef<{ x: number; y: number } | null>(null);

    const applyKinematicsToDom = useCallback(() => {
      const state = physicsRef.current;
      const p = state.progress;

      for (let i = 0; i < totalCards; i++) {
        const handles = cardHandlesRef.current[i];
        if (!handles || !handles.wrapper) continue;

        const k = computeWordlistCardKinematics(i, p, totalCards);
        handles.wrapper.style.transform = `translate3d(0, ${k.translateYPx.toFixed(
          2
        )}px, ${k.translateZPx.toFixed(2)}px) rotateX(${k.angleDeg.toFixed(3)}deg)`;
        handles.wrapper.style.opacity = k.opacity.toFixed(3);
        handles.wrapper.style.zIndex = String(k.zIndex);
        handles.wrapper.style.pointerEvents =
          k.opacity > 0.05 && k.relativeDepth >= -0.25 ? 'auto' : 'none';

        if (handles.shade) {
          handles.shade.style.opacity = k.shadeOpacity.toFixed(3);
        }
      }

      const discreteIndex = Math.round(p);
      if (stageRef.current) {
        stageRef.current.setAttribute('data-progress', p.toFixed(3));
        stageRef.current.setAttribute('data-current-index', String(discreteIndex));
        stageRef.current.setAttribute('data-mode', state.mode);
      }

      if (discreteIndex !== lastReportedIndexRef.current) {
        lastReportedIndexRef.current = discreteIndex;
        onIndexChange(discreteIndex);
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
        jumpTo: (index: number) => {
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
      return () => {
        window.removeEventListener('wheel', handleWheel);
      };
    }, [disabled, startLoop]);

    const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a')) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;

      activePointerIdRef.current = e.pointerId;
      pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
      e.currentTarget.setPointerCapture(e.pointerId);
      physicsRef.current = beginDrag(
        physicsRef.current,
        e.clientY,
        performance.now()
      );
    };

    const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
      if (activePointerIdRef.current !== e.pointerId) return;
      const cardHeight = stackRef.current?.clientHeight ?? 340;
      const dragPxPerCard = Math.max(cardHeight * 0.78, 200);

      physicsRef.current = updateDrag(
        physicsRef.current,
        e.clientY,
        performance.now(),
        dragPxPerCard
      );
      applyKinematicsToDom();
    };

    const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
      if (activePointerIdRef.current !== e.pointerId) return;
      const startPos = pointerDownPosRef.current;
      activePointerIdRef.current = null;
      pointerDownPosRef.current = null;

      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }

      const movedDist = startPos
        ? Math.hypot(e.clientX - startPos.x, e.clientY - startPos.y)
        : 999;

      // If user tapped a peeking card behind the active card without dragging, bring it forward
      if (movedDist < 6) {
        const hitCard = (e.target as HTMLElement | null)?.closest(
          '[data-wordcard-index]'
        );
        const tappedAttr = hitCard?.getAttribute('data-wordcard-index');
        if (tappedAttr !== null && tappedAttr !== undefined) {
          const tappedIdx = Number(tappedAttr);
          if (
            !Number.isNaN(tappedIdx) &&
            tappedIdx !== Math.round(physicsRef.current.progress)
          ) {
            physicsRef.current = jumpToPage(physicsRef.current, tappedIdx);
            startLoop();
            return;
          }
        }
      }

      physicsRef.current = endDrag(physicsRef.current, performance.now());
      startLoop();
    };

    return (
      <div
        ref={stageRef}
        data-testid="wordlist-stage"
        data-progress={initialIndex.toFixed(3)}
        data-current-index={String(initialIndex)}
        data-mode="idle"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className="relative flex-1 w-full flex items-center justify-center overflow-hidden touch-none select-none cursor-grab active:cursor-grabbing px-4"
      >
        {/* 3D Perspective Stage anchored around an invisible front/top pillar (50% 0%) */}
        <div
          ref={stackRef}
          style={{
            perspective: '1200px',
            perspectiveOrigin: '50% 34%',
          }}
          className="relative w-[min(92vw,540px)] h-[clamp(280px,42dvh,340px)] -mt-20 sm:-mt-24 preserve-3d"
        >
          {cards.map((card, index) => (
            <div
              key={card.id}
              ref={(el) => {
                cardHandlesRef.current[index].wrapper = el;
              }}
              data-testid={`word-card-${index}`}
              data-wordcard-index={index}
              style={{
                transformOrigin: '50% 0%',
              }}
              className="absolute inset-0 bg-[#FFFFFF] border border-[#DEDED8] rounded-xl shadow-[0_14px_34px_-16px_rgba(20,20,19,0.18)] overflow-hidden flex flex-col justify-between p-6 sm:p-8 will-change-transform"
            >
              {/* Top metadata row */}
              <div className="flex items-center justify-between gap-4 text-xs text-[#64645E] pb-3 border-b border-[#ECECE7]">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono-tabular font-medium text-[#1E3A8A]">
                    {card.index} / {String(totalCards).padStart(2, '0')}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{card.partOfSpeech}</span>
                  <span aria-hidden="true">·</span>
                  <span className="truncate">{card.domain}</span>
                </div>
                <span className="font-mono-tabular text-[11px] hidden sm:inline shrink-0">
                  {card.etymology}
                </span>
              </div>

              {/* Central vocabulary focal anchor */}
              <div className="my-auto py-3">
                <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
                  <h2 className="font-display text-4xl sm:text-5xl font-semibold tracking-tight text-[#141413]">
                    {card.word}
                  </h2>
                  {card.phonetic && (
                    <span className="font-mono-tabular text-sm text-[#1E3A8A]">
                      {card.phonetic}
                    </span>
                  )}
                </div>

                <p className="text-sm sm:text-[15px] leading-relaxed text-[#2D2D2A] mt-3 sm:mt-4 max-w-prose">
                  {card.definition}
                </p>
              </div>

              {/* Example & bottom edge (peeks cleanly when card is tilted behind front card) */}
              <div className="pt-3.5 border-t border-[#ECECE7] flex flex-col gap-1.5">
                <p className="font-display italic text-[17px] sm:text-lg leading-snug text-[#4A4A45]">
                  “{card.example}”
                </p>
                <div className="flex items-center justify-between text-[11px] text-[#64645E] pt-0.5">
                  <span>{card.synonym}</span>
                  <span className="font-mono-tabular">{card.word}</span>
                </div>
              </div>

              {/* Subtle ambient depth shade overlay when card recedes behind front card */}
              <div
                ref={(el) => {
                  cardHandlesRef.current[index].shade = el;
                }}
                className="pointer-events-none absolute inset-0 bg-[#141413] opacity-0"
              />
            </div>
          ))}
        </div>
      </div>
    );
  }
);

WordlistDeck.displayName = 'WordlistDeck';
