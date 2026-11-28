import React from 'react';

export type AppViewMode = 'folio' | 'wordlist';

interface TopBarProps {
  viewMode: AppViewMode;
  totalWordsCount: number;
  learningCount: number;
  onChangeView: (view: AppViewMode) => void;
  onJumpToStart: () => void;
  onOpenReviewQueue: () => void;
  onOpenContents: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  viewMode,
  totalWordsCount,
  learningCount,
  onChangeView,
  onJumpToStart,
  onOpenReviewQueue,
  onOpenContents,
}) => {
  return (
    <header className="h-14 sm:h-16 w-full border-b border-[#DEDED8] bg-[#F4F4F1]/95 px-4 sm:px-8 flex items-center justify-between gap-4 sm:gap-8 shrink-0 z-30">
      {/* Zone 1: Single text element Brand wordmark */}
      <button
        type="button"
        onClick={onJumpToStart}
        className="font-display text-lg sm:text-2xl font-semibold tracking-tight text-[#141413] hover:text-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A] rounded-sm"
      >
        Wordlist Folio
      </button>

      {/* Zone 2: Concise single-line nav links */}
      <nav
        aria-label="Primary navigation"
        className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm font-medium text-[#64645E]"
      >
        <button
          type="button"
          onClick={() => onChangeView('wordlist')}
          className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b ${
            viewMode === 'wordlist'
              ? 'text-[#141413] border-[#1E3A8A]'
              : 'border-transparent hover:text-[#141413] hover:border-[#DEDED8]'
          } focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A]`}
        >
          Wordlist
        </button>

        <button
          type="button"
          onClick={() => onChangeView('folio')}
          className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b ${
            viewMode === 'folio'
              ? 'text-[#141413] border-[#1E3A8A]'
              : 'border-transparent hover:text-[#141413] hover:border-[#DEDED8]'
          } focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A]`}
        >
          Study Folio
        </button>

        <button
          type="button"
          onClick={onOpenReviewQueue}
          className="hidden sm:inline-flex py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b border-transparent hover:text-[#141413] hover:border-[#DEDED8] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A]"
        >
          {learningCount > 0 ? `待强化 (${learningCount})` : '待强化'}
        </button>
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onOpenContents}
          className="px-3.5 sm:px-4 py-2 min-h-[40px] text-xs font-medium text-[#FFFFFF] bg-[#141413] hover:bg-[#1E3A8A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
        >
          {viewMode === 'wordlist' ? `目录 · ${totalWordsCount}` : '分卷目录'}
        </button>
      </div>
    </header>
  );
};
