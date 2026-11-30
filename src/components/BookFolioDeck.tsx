import React, { useCallback, useEffect, useImperativeHandle, useRef, useState } from 'react';
import { StudyFolioVolumeSpec } from '../data/studyFolios';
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
  volumes: StudyFolioVolumeSpec[];
  activeVolumeIndex: number;
  initialPage: number;
  feel: FeelPreset;
  disabled?: boolean;
  onPageChange: (page: number) => void;
  onSelectVolume: (volumeIndex: number) => void;
}

export const BookFolioDeck = React.forwardRef<BookDeckHandle, BookFolioDeckProps>(
  (
    {
      volumes,
      activeVolumeIndex,
      initialPage,
      feel,
      disabled = false,
      onPageChange,
      onSelectVolume,
    },
    ref
  ) => {
    const safeVolumeIndex = Math.min(
      Math.max(0, activeVolumeIndex),
      Math.max(0, volumes.length - 1)
    );
    const activeVolume = volumes[safeVolumeIndex];
    const plates = activeVolume?.plates ?? [];
    const totalLeaves = plates.length;

    const stageRef = useRef<HTMLDivElement | null>(null);
    const leafStageRef = useRef<HTMLDivElement | null>(null);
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

    const [, setActivePage] = useState<number>(
      Math.min(initialPage, totalLeaves)
    );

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
        const isInteractiveVerso = k.angleDeg > 95 && i === topVersoIndex;
        if (handles.versoActions) {
          handles.versoActions.style.pointerEvents = isInteractiveVerso ? 'auto' : 'none';
        }
      }

      const remainingLower = Math.max(0, totalLeaves - p);
      const accumulatedUpper = Math.max(0, p);
      if (lowerEdgeRef.current) {
        const px = Math.min(10, remainingLower * 1.1);
        lowerEdgeRef.current.style.height = `${px.toFixed(1)}px`;
        lowerEdgeRef.current.style.opacity = remainingLower > 0.05 ? '1' : '0';
      }
      if (upperEdgeRef.current) {
        const px = Math.min(10, accumulatedUpper * 1.1);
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
    }, [activeVolume?.id, totalLeaves, applyKinematicsToDom]); // eslint-disable-line react-hooks/exhaustive-deps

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

    // Touch & pointer drag handlers below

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

    const firstPlate = plates[0];
    const hasNextVolume = safeVolumeIndex < volumes.length - 1;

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
        {/* Open Top-Hinged Matched Study Monograph Spread */}
        <div
          className="relative w-[min(92vw,600px)]"
          style={{
            height: 'calc(clamp(236px, 34.5dvh, 314px) * 2)',
          }}
        >
          {/* UPPER HALF: Static Inside Front Cover (Matches plates[0] on Bottom Leaf 0!) */}
          <div className="absolute left-0 top-0 w-full h-1/2">
            <div
              ref={upperEdgeRef}
              style={{ height: '0px', opacity: 0 }}
              className="pointer-events-none absolute -top-[9px] left-1.5 right-1.5 rounded-t-xl bg-[repeating-linear-gradient(to_bottom,#FAF9F5_0px,#FAF9F5_1.5px,#D8D7D0_1.5px,#D8D7D0_3px)] border-x border-t border-[#CFCFC7]"
            />
            {firstPlate ? (
              <div className="w-full h-full bg-[#FAF9F5] border border-[#DEDED8] rounded-t-xl rounded-b-none px-4 py-3 sm:px-6 sm:py-4 flex flex-col justify-between">
                <div className="flex items-center justify-between gap-3 text-[11px] sm:text-xs text-[#64645E] pb-1.5 border-b border-[#E5E4DE] shrink-0">
                  <span className="font-mono-tabular text-[#1E3A8A] font-medium truncate">
                    PLATE {firstPlate.number} · {firstPlate.title}
                  </span>
                  <span className="shrink-0">{firstPlate.chapter}</span>
                </div>

                <div className="my-auto py-1.5 min-h-0">
                  <h3 className="text-sm sm:text-[15px] font-semibold text-[#141413] leading-snug truncate">
                    {firstPlate.versoHeading}
                  </h3>

                  <p className="text-[11.5px] sm:text-xs leading-relaxed text-[#4A4A45] mt-1 line-clamp-2 sm:line-clamp-3">
                    {firstPlate.versoNotes}
                  </p>

                  <div className="grid grid-cols-2 gap-1.5 mt-2">
                    {firstPlate.versoSpecs.map((spec) => (
                      <div
                        key={spec.label}
                        className="px-2 py-1 rounded border border-[#E5E4DE] bg-[#FFFFFF]/85 min-w-0"
                      >
                        <span className="block text-[9.5px] text-[#64645E] truncate">
                          {spec.label}
                        </span>
                        <span className="block text-[11px] font-mono-tabular font-medium text-[#141413] truncate">
                          {spec.value}
                        </span>
                      </div>
                    ))}
                  </div>

                  <p className="hidden sm:block mt-2 pl-2.5 border-l-2 border-[#1E3A8A]/40 text-[11px] italic text-[#575751] truncate">
                    “{firstPlate.versoQuote}”
                  </p>
                </div>

                <div className="pt-2 border-t border-[#E5E4DE] flex items-center justify-between gap-3 shrink-0">
                  <span className="text-[11px] text-[#64645E] truncate">
                    {firstPlate.lead}
                  </span>
                  <span className="font-mono-tabular text-[11px] text-[#64645E] shrink-0 whitespace-nowrap">
                    {firstPlate.metaRight}
                  </span>
                </div>
              </div>
            ) : null}
          </div>

          {/* LOWER HALF: Static Back Cover (Volume Complete Colophon Summary) */}
          <div className="absolute left-0 top-1/2 w-full h-1/2">
            <div className="w-full h-full bg-[#EAE9E4] border border-[#DEDED8] rounded-b-xl rounded-t-none p-5 sm:p-6 flex flex-col justify-between">
              <div className="flex items-center justify-between text-xs text-[#64645E] pt-1">
                <span className="font-mono-tabular">卷 {activeVolume?.number} · Colophon</span>
                <span className="font-mono-tabular">
                  {totalLeaves} / {totalLeaves}
                </span>
              </div>

              <div>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#141413]">
                  「{activeVolume?.title}」
                </h2>
                <p className="text-xs sm:text-[13px] leading-relaxed text-[#575751] mt-1.5 max-w-md">
                  {activeVolume?.subtitle} · 共 {totalLeaves} 幅图版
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
                  重温第 1 幅图解
                </button>

                {hasNextVolume && (
                  <button
                    type="button"
                    onClick={() => onSelectVolume(safeVolumeIndex + 1)}
                    className="min-h-[38px] px-4 py-2 text-xs font-medium bg-[#141413] text-[#FFFFFF] hover:bg-[#1E3A8A] rounded-md transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
                  >
                    进入下一分卷 →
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
            {plates.map((plate, index) => {
              const nextPlate = plates[index + 1] ?? null;
              return (
                <BookLeaf
                  key={`${activeVolume.id}-${plate.id}`}
                  rectoPlate={plate}
                  versoPlate={nextPlate}
                  index={index}
                  totalLeaves={totalLeaves}
                  volumeNumber={activeVolume.number}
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
