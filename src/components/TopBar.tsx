import React from 'react';

export type AppViewMode = 'folio' | 'wordlist';

interface TopBarProps {
  viewMode: AppViewMode;
  currentFolioPage: number;
  onChangeView: (view: AppViewMode) => void;
  onJumpToFolioPage: (pageIndex: number) => void;
  onOpenContents: () => void;
}

const FOLIO_CHAPTER_LINKS = [
  { label: '01 Timber', page: 0 },
  { label: '02 Concrete', page: 1 },
  { label: '04 Stone', page: 3 },
];

export const TopBar: React.FC<TopBarProps> = ({
  viewMode,
  currentFolioPage,
  onChangeView,
  onJumpToFolioPage,
  onOpenContents,
}) => {
  return (
    <header className="h-14 sm:h-16 w-full border-b border-[#DEDED8] bg-[#F4F4F1]/95 px-4 sm:px-8 flex items-center justify-between gap-4 sm:gap-8 shrink-0 z-30">
      {/* Zone 1: Single text element Brand wordmark */}
      <button
        type="button"
        onClick={() => {
          onChangeView('folio');
          onJumpToFolioPage(0);
        }}
        className="font-display text-lg sm:text-2xl font-semibold tracking-tight text-[#141413] hover:text-[#1E3A8A] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A] rounded-sm"
      >
        Folia Monograph
      </button>

      {/* Zone 2: Concise single-line nav links (Folio + quick plates + Wordlist) */}
      <nav
        aria-label="Primary navigation"
        className="flex items-center gap-4 sm:gap-6 text-xs sm:text-sm font-medium text-[#64645E]"
      >
        <button
          type="button"
          onClick={() => onChangeView('folio')}
          className={`py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b ${
            viewMode === 'folio'
              ? 'text-[#141413] border-[#1E3A8A]'
              : 'border-transparent hover:text-[#141413] hover:border-[#DEDED8]'
          } focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A]`}
        >
          Folio
        </button>

        {FOLIO_CHAPTER_LINKS.map((item) => {
          const isActive =
            viewMode === 'folio' && currentFolioPage === item.page;
          return (
            <button
              key={item.page}
              type="button"
              onClick={() => {
                onChangeView('folio');
                onJumpToFolioPage(item.page);
              }}
              className={`hidden lg:inline-flex py-1 transition-colors whitespace-nowrap shrink-0 cursor-pointer border-b ${
                isActive
                  ? 'text-[#141413] border-[#1E3A8A]'
                  : 'border-transparent hover:text-[#141413] hover:border-[#DEDED8]'
              } focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#1E3A8A]`}
            >
              {item.label}
            </button>
          );
        })}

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
      </nav>

      {/* Zone 3: 1 primary action */}
      <div className="flex items-center shrink-0">
        <button
          type="button"
          onClick={onOpenContents}
          className="px-3.5 sm:px-4 py-2 min-h-[40px] text-xs font-medium text-[#FFFFFF] bg-[#141413] hover:bg-[#1E3A8A] rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E3A8A]"
        >
          Contents
        </button>
      </div>
    </header>
  );
};
