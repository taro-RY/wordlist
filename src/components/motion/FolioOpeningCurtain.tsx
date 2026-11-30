import React, { useCallback, useEffect, useState } from 'react';

export type CurtainPhase = 'stamp' | 'parting' | 'done';

interface FolioOpeningCurtainProps {
  playKey: number;
  onPhaseChange?: (phase: CurtainPhase) => void;
}

function shouldSkipCurtain(): boolean {
  if (typeof window === 'undefined') return true;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return true;
  }
  const params = new URLSearchParams(window.location.search);
  return params.get('autostart') === '1';
}

export const FolioOpeningCurtain: React.FC<FolioOpeningCurtainProps> = ({
  playKey,
  onPhaseChange,
}) => {
  const [phase, setPhase] = useState<CurtainPhase>(() =>
    shouldSkipCurtain() ? 'done' : 'stamp'
  );

  const triggerParting = useCallback(() => {
    setPhase((prev) => (prev === 'stamp' ? 'parting' : prev));
  }, []);

  useEffect(() => {
    if (playKey === 0 && shouldSkipCurtain()) {
      setPhase('done');
      return;
    }
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setPhase('done');
      return;
    }
    if (playKey > 0) {
      setPhase('stamp');
    }
  }, [playKey]);

  useEffect(() => {
    onPhaseChange?.(phase);
  }, [onPhaseChange, phase]);

  useEffect(() => {
    if (phase === 'done') return;

    if (phase === 'stamp') {
      const partTimer = window.setTimeout(() => {
        setPhase('parting');
      }, 540);
      return () => window.clearTimeout(partTimer);
    }

    if (phase === 'parting') {
      const doneTimer = window.setTimeout(() => {
        setPhase('done');
      }, 640);
      return () => window.clearTimeout(doneTimer);
    }
  }, [phase]);

  useEffect(() => {
    if (phase !== 'stamp') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' || e.code === 'Space' || e.key === 'Enter') {
        triggerParting();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, triggerParting]);

  if (phase === 'done') return null;

  const isParting = phase === 'parting';

  return (
    <div
      data-testid="folio-opening-curtain"
      data-phase={phase}
      onClick={triggerParting}
      aria-hidden={isParting}
      className={`fixed inset-0 z-[100] overflow-hidden select-none ${
        isParting ? 'pointer-events-none' : 'cursor-pointer'
      }`}
    >
      {/* Left Split Folio Book Cover */}
      <div
        style={{
          transitionTimingFunction: 'cubic-bezier(0.77, 0, 0.175, 1)',
        }}
        className={`absolute inset-y-0 left-0 w-1/2 bg-[#22201d] border-r border-[#f59e0b]/25 shadow-[8px_0_32px_rgba(0,0,0,0.45)] transition-transform duration-[620ms] will-change-transform ${
          isParting ? '-translate-x-full' : 'translate-x-0'
        }`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-4 sm:inset-7 border border-[#fffef2]/10 border-r-0 pointer-events-none"
        />
        <span
          aria-hidden="true"
          className="absolute top-3.5 left-3.5 sm:top-6 sm:left-6 text-[9px] text-[#f59e0b]/55"
        >
          ◆
        </span>
        <span
          aria-hidden="true"
          className="absolute bottom-3.5 left-3.5 sm:bottom-6 sm:left-6 text-[9px] text-[#f59e0b]/55"
        >
          ◆
        </span>
      </div>

      {/* Right Split Folio Book Cover */}
      <div
        style={{
          transitionTimingFunction: 'cubic-bezier(0.77, 0, 0.175, 1)',
        }}
        className={`absolute inset-y-0 right-0 w-1/2 bg-[#22201d] border-l border-[#f59e0b]/25 shadow-[-8px_0_32px_rgba(0,0,0,0.45)] transition-transform duration-[620ms] will-change-transform ${
          isParting ? 'translate-x-full' : 'translate-x-0'
        }`}
      >
        <div
          aria-hidden="true"
          className="absolute inset-4 sm:inset-7 border border-[#fffef2]/10 border-l-0 pointer-events-none"
        />
        <span
          aria-hidden="true"
          className="absolute top-3.5 right-3.5 sm:top-6 sm:right-6 text-[9px] text-[#f59e0b]/55"
        >
          ◆
        </span>
        <span
          aria-hidden="true"
          className="absolute bottom-3.5 right-3.5 sm:bottom-6 sm:right-6 text-[9px] text-[#f59e0b]/55"
        >
          ◆
        </span>
      </div>

      {/* Center Folio Spine Crest & Clip-Path Title Stamp */}
      <div
        className={`relative z-10 h-full w-full flex flex-col items-center justify-center px-6 transition-all duration-150 ease-out ${
          isParting ? 'opacity-0 scale-95' : 'opacity-100 scale-100'
        }`}
      >
        <div className="text-center">
          <div className="animate-mask-wipe-up">
            <span className="font-hand text-5xl sm:text-6xl text-[#f59e0b] block leading-none">
              Folio.
            </span>
          </div>

          <div
            aria-hidden="true"
            className="animate-curtain-rule mx-auto my-4 h-px w-32 sm:w-44 bg-gradient-to-r from-transparent via-[#f59e0b]/80 to-transparent origin-center"
          />

          <div
            style={{ animationDelay: '90ms' }}
            className="animate-mask-wipe-up flex items-center justify-center gap-2.5 text-xs tracking-[0.22em] uppercase text-[#fffef2]/75 font-mono-tabular"
          >
            <span>Knowledge Folio</span>
            <span aria-hidden="true" className="text-[#f59e0b]">
              ·
            </span>
            <span>11408</span>
          </div>
        </div>
      </div>
    </div>
  );
};
