import React from 'react';
import { ArrowDown, ArrowUp } from 'lucide-react';
import { FeelPreset } from '../physics/bookFlipPhysics';
import { AppViewMode } from './TopBar';

interface BottomControlsProps {
  viewMode: AppViewMode;
  currentIndex: number;
  maxIndex: number;
  totalCount: number;
  feel: FeelPreset;
  onPrev: () => void;
  onNext: () => void;
  onChangeFeel: (feel: FeelPreset) => void;
}

export const BottomControls: React.FC<BottomControlsProps> = ({
  viewMode,
  currentIndex,
  maxIndex,
  totalCount,
  feel,
  onPrev,
  onNext,
  onChangeFeel,
}) => {
  const canPrev = currentIndex > 0;
  const canNext = currentIndex < maxIndex;

  const pageDisplay =
    viewMode === 'folio' && currentIndex >= totalCount
      ? 'End'
      : `${String(currentIndex + 1).padStart(viewMode === 'wordlist' ? 3 : 2, '0')} / ${String(
          totalCount
        ).padStart(viewMode === 'wordlist' ? 3 : 2, '0')}`;

  return (
    <footer className="h-14 w-full border-t border-[#DEDED8] bg-[#F4F4F1]/95 px-4 sm:px-8 flex items-center justify-between gap-4 shrink-0 z-30">
      {/* Left: Quiet interaction guidance */}
      <p className="hidden lg:block text-xs text-[#64645E] whitespace-nowrap">
        {viewMode === 'wordlist'
          ? 'Swipe up or scroll to rotate cards · ↑ ↓ keys'
          : 'Swipe up or scroll to turn pages · ↑ ↓ keys'}
      </p>

      {/* Center: Tactile page/card navigation */}
      <div className="flex items-center gap-2 sm:gap-3 mx-auto lg:mx-0">
        <button
          type="button"
          onClick={onPrev}
          disabled={!canPrev}
          aria-label={viewMode === 'wordlist' ? 'Previous word card' : 'Previous page (flip down)'}
          className="min-h-[40px] px-3 sm:px-4 py-2 flex items-center gap-1.5 text-xs font-medium rounded-md border border-[#DEDED8] bg-[#FFFFFF] text-[#141413] hover:border-[#141413] disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
        >
          <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{viewMode === 'wordlist' ? 'Prev Word' : 'Flip Down'}</span>
        </button>

        <span
          data-testid="page-indicator"
          className="font-mono-tabular text-xs font-medium text-[#141413] min-w-[60px] text-center"
        >
          {pageDisplay}
        </span>

        <button
          type="button"
          onClick={onNext}
          disabled={!canNext}
          aria-label={viewMode === 'wordlist' ? 'Next word card' : 'Next page (flip up)'}
          className="min-h-[40px] px-3 sm:px-4 py-2 flex items-center gap-1.5 text-xs font-medium rounded-md border border-[#141413] bg-[#141413] text-[#FFFFFF] hover:bg-[#1E3A8A] hover:border-[#1E3A8A] disabled:opacity-40 disabled:pointer-events-none transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
        >
          <span>{viewMode === 'wordlist' ? 'Next Word' : 'Flip Up'}</span>
          <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      {/* Right: Paper stock inertia feel segmented control */}
      <div
        role="group"
        aria-label="Paper inertia feel"
        className="hidden sm:flex items-center gap-1 p-1 bg-[#E7E6E0] rounded-md shrink-0"
      >
        <button
          type="button"
          onClick={() => onChangeFeel('weighted')}
          aria-pressed={feel === 'weighted'}
          className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
            feel === 'weighted'
              ? 'bg-[#FFFFFF] text-[#141413] shadow-xs'
              : 'text-[#64645E] hover:text-[#141413]'
          }`}
        >
          Weighted
        </button>
        <button
          type="button"
          onClick={() => onChangeFeel('crisp')}
          aria-pressed={feel === 'crisp'}
          className={`px-2.5 py-1 text-xs font-medium rounded transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
            feel === 'crisp'
              ? 'bg-[#FFFFFF] text-[#141413] shadow-xs'
              : 'text-[#64645E] hover:text-[#141413]'
          }`}
        >
          Crisp
        </button>
      </div>
    </footer>
  );
};
