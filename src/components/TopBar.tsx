import React from 'react';
import { ArrowLeft, Settings } from 'lucide-react';

export type AppViewMode = 'folio' | 'wordlist';

interface TopBarProps {
  viewMode: AppViewMode;
  totalWordsCount: number;
  learningCount: number;
  onChangeView: (view: AppViewMode) => void;
  onJumpToStart: () => void;
  onOpenReviewQueue: () => void;
  onOpenContents: () => void;
  onBackToKnowledge?: () => void;
  onOpenSettings?: () => void;
}

export const TopBar: React.FC<TopBarProps> = ({
  viewMode,
  totalWordsCount,
  learningCount,
  onChangeView,
  onJumpToStart,
  onOpenReviewQueue,
  onOpenContents,
  onBackToKnowledge,
  onOpenSettings,
}) => {
  return (
    <header className="h-14 sm:h-16 w-full border-b border-[#DEDED8] bg-[#F4F4F1]/95 px-3 sm:px-8 flex items-center justify-between gap-2 sm:gap-8 shrink-0 z-30">
      {/* Zone 1: Brand wordmark (+ optional return to Knowledge Folio) */}
      <div className="flex items-center gap-2 sm:gap-3 min-w-0 shrink-0">
        {onBackToKnowledge && (
          <button
            type="button"
            onClick={onBackToKnowledge}
            aria-label="返回 Knowledge Folio"
            className="inline-flex items-center gap-1.5 px-2 sm:px-2.5 py-1.5 min-h-[34px] sm:min-h-[36px] text-xs font-medium text-[#575751] hover:text-[#141413] border border-[#DEDED8] bg-[#FFFFFF] hover:border-[#141413] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span className="hidden sm:inline">知识库</span>
          </button>
        )}
        <button
          type="button"
          onClick={onJumpToStart}
          className="font-display text-base sm:text-2xl font-semibold tracking-tight text-[#141413] hover:text-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A] rounded-sm"
        >
          <span className="sm:hidden">Folio 3D</span>
          <span className="hidden sm:inline">Wordlist Folio</span>
        </button>
      </div>

      {/* Zone 2: Concise single-line nav links */}
      <nav
        aria-label="Primary navigation"
        className="flex items-center gap-2.5 sm:gap-6 text-xs sm:text-sm font-medium text-[#64645E] shrink-0"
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

      {/* Zone 3: 1 primary action + optional settings */}
      <div className="flex items-center gap-2 shrink-0">
        {onOpenSettings && (
          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="打开偏好设置与背景音乐"
            title="偏好设置与背景音乐"
            className="w-9 h-9 sm:w-10 sm:h-10 inline-flex items-center justify-center rounded-md border border-[#DEDED8] bg-[#FFFFFF] text-[#575751] hover:text-[#141413] hover:border-[#141413] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
          >
            <Settings className="w-4 h-4" aria-hidden="true" />
          </button>
        )}
        <button
          type="button"
          onClick={onOpenContents}
          className="px-2.5 sm:px-4 py-1.5 sm:py-2 min-h-[36px] sm:min-h-[40px] text-xs font-medium text-[#FFFFFF] bg-[#141413] hover:bg-[#1E3A8A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
        >
          {viewMode === 'wordlist' ? `目录 · ${totalWordsCount}` : '分卷目录'}
        </button>
      </div>
    </header>
  );
};
