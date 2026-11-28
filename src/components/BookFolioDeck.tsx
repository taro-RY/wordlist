import React, { useCallback, useEffect, useImperativeHandle, useRef } from 'react';
import { PlateSpec } from '../data/plates';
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
import { BookLeaf, LeafElementHandles } from './BookLeaf';

export interface BookDeckHandle {
  stepBy: (delta: number) => void;
  jumpTo: (pageIndex: number) => void;
  setFeel: (feel: FeelPreset) => void;
}

interface BookFolioDeckProps {
  plates: PlateSpec[];
  initialPage: number;
  feel: FeelPreset;
  disabled?: boolean;
  onPageChange: (page: number) => void;
}

export const BookFolioDeck = React.forwardRef<BookDeckHandle, BookFolioDeckProps>(
  ({ plates, initialPage, feel, disabled = false, onPageChange }, ref) => {
    const totalLeaves = plates.length;
    const stageRef = useRef<HTMLDivElement | null>(null);
    const leafStageRef = useRef<HTMLDivElement | null>(null);
    const leafHandlesRef = useRef<Array<LeafElementHandles | null>>(
      Array(totalLeaves).fill(null)
    );
    const lowerEdgeRef = useRef<HTMLDivElement | null>(null);
    const upperEdgeRef = useRef<HTMLDivElement | null>(null);

    const physicsRef = useRef(
      createInitialPhysicsState(totalLeaves, initialPage, feel)
    );
    const rafIdRef = useRef<number | null>(null);
    const lastFrameMsRef = useRef<number | null>(null);
    const lastReportedPageRef = useRef<number>(initialPage);
    const activePointerIdRef = useRef<number | null>(null);

    const applyKinematicsToDom = useCallback(() => {
      const state = physicsRef.current;
      const p = state.progress;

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
      }

      // Dynamic stacked paper thickness edges
      const remainingLower = Math.max(0, totalLeaves - p);
      const accumulatedUpper = Math.max(0, p);
      if (lowerEdgeRef.current) {
        const px = Math.min(10, remainingLower * 1.35);
        lowerEdgeRef.current.style.height = `${px.toFixed(1)}px`;
        lowerEdgeRef.current.style.opacity = remainingLower > 0.05 ? '1' : '0';
      }
      if (upperEdgeRef.current) {
        const px = Math.min(10, accumulatedUpper * 1.35);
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

    // Sync initial DOM kinematics and clean up animation frame on unmount
    useEffect(() => {
      applyKinematicsToDom();
      return () => {
        if (rafIdRef.current !== null) {
          cancelAnimationFrame(rafIdRef.current);
          rafIdRef.current = null;
        }
      };
    }, [applyKinematicsToDom]);

    // Sync feel prop changes
    useEffect(() => {
      physicsRef.current = setPhysicsFeel(physicsRef.current, feel);
    }, [feel]);

    // Window-level non-passive wheel listener so trackpad/mouse wheel works anywhere on screen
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
      // Allow interactive buttons inside covers/boards to receive clicks normally
      const target = e.target as HTMLElement | null;
      if (target && target.closest('button, a')) return;
      if (e.button !== 0 && e.pointerType === 'mouse') return;

      activePointerIdRef.current = e.pointerId;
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
        dragPxPerPage
      );
      applyKinematicsToDom();
    };

    const finishDrag = (e: React.PointerEvent<HTMLDivElement>) => {
      if (activePointerIdRef.current !== e.pointerId) return;
      activePointerIdRef.current = null;
      if (e.currentTarget.hasPointerCapture(e.pointerId)) {
        e.currentTarget.releasePointerCapture(e.pointerId);
      }
      physicsRef.current = endDrag(physicsRef.current, performance.now());
      startLoop();
    };

    return (
      <div
        ref={stageRef}
        data-testid="folio-stage"
        data-progress={initialPage.toFixed(3)}
        data-current-page={String(initialPage)}
        data-mode="idle"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className="relative flex-1 w-full flex items-center justify-center overflow-hidden touch-none select-none cursor-grab active:cursor-grabbing px-4 py-3"
      >
        {/* Open Book Spread Frame */}
        <div
          className="relative w-[min(92vw,580px)]"
          style={{
            height: 'calc(clamp(236px, 36dvh, 324px) * 2)',
          }}
        >
          {/* UPPER HALF: Static Inside Front Cover + Upper Stacked Paper Edges */}
          <div className="absolute left-0 top-0 w-full h-1/2 pointer-events-none">
            {/* Upper paper thickness edge */}
            <div
              ref={upperEdgeRef}
              style={{ height: '0px', opacity: 0 }}
              className="absolute -top-[9px] left-1.5 right-1.5 rounded-t-xl bg-[repeating-linear-gradient(to_bottom,#FAF9F5_0px,#FAF9F5_1.5px,#D8D7D0_1.5px,#D8D7D0_3px)] border-x border-t border-[#CFCFC7] transition-none"
            />
            <div className="w-full h-full bg-[#EAE9E4] border border-[#DEDED8] rounded-t-xl rounded-b-none p-5 sm:p-7 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-[#64645E]">
                <span className="font-mono-tabular">Folia Monograph · Ed. IV</span>
                <span className="font-mono-tabular">2026 Archive</span>
              </div>

              <div className="max-w-sm">
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#141413] tracking-tight text-balance">
                  Studies in Structure, Light &amp; Material Weight
                </h1>
                <p className="text-xs sm:text-[13px] leading-relaxed text-[#575751] mt-2">
                  Eight architectural specimens bound along a stationary top spine.
                  Swipe upward to turn each leaf over the hinge; swipe down to return.
                </p>
              </div>

              <div className="flex items-center justify-between text-[11px] text-[#64645E] pt-3 border-t border-[#DEDED8]">
                <span>Stationary top binding</span>
                <span className="font-mono-tabular">8 Plates · Recto / Verso</span>
              </div>
            </div>
          </div>

          {/* LOWER HALF: Static Back Colophon Cover + Lower Stacked Paper Edges */}
          <div className="absolute left-0 top-1/2 w-full h-1/2">
            <div className="w-full h-full bg-[#EAE9E4] border border-[#DEDED8] rounded-b-xl rounded-t-none p-5 sm:p-7 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-[#64645E] pt-1">
                <span className="font-mono-tabular">Colophon · End of Folio</span>
                <span className="font-mono-tabular">08 / 08</span>
              </div>

              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#141413]">
                  End of Edition IV
                </h2>
                <p className="text-xs sm:text-[13px] leading-relaxed text-[#575751] mt-2 max-w-sm">
                  All eight plates have been turned over the top binding. Swipe
                  downward to peel leaves back into place or reset to the opening plate.
                </p>
              </div>

              <div className="flex items-center justify-between gap-4 pt-3 border-t border-[#DEDED8]">
                <button
                  type="button"
                  onClick={() => {
                    physicsRef.current = jumpToPage(physicsRef.current, 0);
                    startLoop();
                  }}
                  className="min-h-[40px] px-4 py-2 text-xs font-medium bg-[#141413] text-[#FFFFFF] hover:bg-[#1E3A8A] rounded-md transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
                >
                  Return to Plate 01
                </button>
                <span className="font-mono-tabular text-[11px] text-[#64645E]">
                  Folia Press
                </span>
              </div>
            </div>

            {/* Lower paper stack thickness edge */}
            <div
              ref={lowerEdgeRef}
              style={{ height: '10px', opacity: 1 }}
              className="pointer-events-none absolute top-full left-1.5 right-1.5 rounded-b-xl bg-[repeating-linear-gradient(to_bottom,#FFFFFF_0px,#FFFFFF_1.5px,#D8D7D0_1.5px,#D8D7D0_3px)] border-x border-b border-[#CFCFC7]"
            />
          </div>

          {/* 3D HINGED LEAF STAGE (origin locked to center horizontal spine) */}
          <div
            ref={leafStageRef}
            className="absolute left-0 top-1/2 w-full h-1/2 book-perspective preserve-3d pointer-events-none"
          >
            {plates.map((plate, index) => (
              <BookLeaf
                key={plate.id}
                plate={plate}
                index={index}
                totalLeaves={totalLeaves}
                registerHandles={registerHandles}
              />
            ))}
          </div>

          {/* FIXED TOP HINGE ANCHORS (前端点 — stationary binding axis) */}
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
