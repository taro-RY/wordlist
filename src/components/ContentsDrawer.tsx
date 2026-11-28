import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { PlateSpec } from '../data/plates';
import { WordCardSpec } from '../data/wordlist';
import { AppViewMode } from './TopBar';

interface ContentsDrawerProps {
  isOpen: boolean;
  viewMode: AppViewMode;
  plates: PlateSpec[];
  words: WordCardSpec[];
  currentFolioPage: number;
  currentWordIndex: number;
  onSelectFolioPage: (index: number) => void;
  onSelectWordIndex: (index: number) => void;
  onClose: () => void;
}

export const ContentsDrawer: React.FC<ContentsDrawerProps> = ({
  isOpen,
  viewMode,
  plates,
  words,
  currentFolioPage,
  currentWordIndex,
  onSelectFolioPage,
  onSelectWordIndex,
  onClose,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isWordlist = viewMode === 'wordlist';
  const term = query.trim().toLowerCase();
  const filtered = isWordlist && term
    ? words
        .map((item, index) => ({ item, index }))
        .filter(({ item }) =>
          item.word.toLowerCase().includes(term) ||
          item.definition.includes(query.trim()) ||
          item.partOfSpeech.toLowerCase().includes(term)
        )
    : words.map((item, index) => ({ item, index }));

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141413]/30 backdrop-blur-[2px]"
      onClick={onClose}
      role="presentation"
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={isWordlist ? 'Wordlist index' : 'Monograph table of contents'}
        className="w-full max-w-md h-full bg-[#FFFFFF] border-l border-[#DEDED8] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#DEDED8] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#141413]">
              {isWordlist ? 'Vocabulary Wordlist' : 'Table of Plates'}
            </h2>
            <p className="text-xs text-[#64645E] mt-0.5">
              {isWordlist
                ? 'Select a term to bring its card forward around the pillar'
                : 'Select a plate to flip sequentially across the folio'}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close contents"
            className="w-10 h-10 flex items-center justify-center rounded-md text-[#64645E] hover:text-[#141413] hover:bg-[#F4F4F1] transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {isWordlist && (
          <div className="px-6 py-3 border-b border-[#ECECE7]">
            <input
              id="wordlist-search"
              name="wordlist-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`Search ${words.length} terms…`}
              aria-label="Search wordlist"
              className="w-full h-10 px-3 rounded-md border border-[#DEDED8] bg-[#FAF9F5] text-base sm:text-sm text-[#141413] placeholder:text-[#8A8A82] outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10"
            />
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#ECECE7]">
          {isWordlist ? (
            filtered.length === 0 ? (
              <p className="py-10 text-center text-xs text-[#64645E]">
                No terms match “{query.trim()}”.
              </p>
            ) : (
            filtered.map(({ item, index }) => {
              const isCurrent = currentWordIndex === index;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => {
                    onSelectWordIndex(index);
                    onClose();
                  }}
                  className={`w-full text-left py-3.5 px-2 -mx-2 rounded-md transition-colors flex items-baseline gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                    isCurrent ? 'bg-[#F4F4F1]' : 'hover:bg-[#FAF9F5]'
                  }`}
                >
                  <span
                    className={`font-mono-tabular text-xs font-medium shrink-0 ${
                      isCurrent ? 'text-[#1E3A8A]' : 'text-[#64645E]'
                    }`}
                  >
                    {item.index}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <span className="font-display text-lg font-medium text-[#141413] truncate">
                        {item.word}
                      </span>
                      <span className="text-[11px] text-[#64645E] shrink-0">
                        {item.partOfSpeech}
                      </span>
                    </div>
                    <div className="flex items-center gap-1.5 text-xs text-[#64645E] mt-0.5">
                      {item.phonetic && (
                        <>
                          <span className="font-mono-tabular">{item.phonetic}</span>
                          <span aria-hidden="true">·</span>
                        </>
                      )}
                      <span className="truncate">{item.definition}</span>
                    </div>
                  </div>
                </button>
              );
            })
            )
          ) : (
            <>
              {plates.map((plate, index) => {
                const isCurrent = currentFolioPage === index;
                return (
                  <button
                    key={plate.id}
                    type="button"
                    onClick={() => {
                      onSelectFolioPage(index);
                      onClose();
                    }}
                    className={`w-full text-left py-3.5 px-2 -mx-2 rounded-md transition-colors flex items-baseline gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                      isCurrent ? 'bg-[#F4F4F1]' : 'hover:bg-[#FAF9F5]'
                    }`}
                  >
                    <span
                      className={`font-mono-tabular text-xs font-medium shrink-0 ${
                        isCurrent ? 'text-[#1E3A8A]' : 'text-[#64645E]'
                      }`}
                    >
                      {plate.number}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-baseline justify-between gap-2">
                        <span className="font-display text-lg font-medium text-[#141413] truncate">
                          {plate.title}
                        </span>
                        <span className="text-[11px] text-[#64645E] shrink-0">
                          {plate.chapter}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-[#64645E] mt-0.5">
                        <span>{plate.location}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono-tabular">{plate.year}</span>
                      </div>
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => {
                  onSelectFolioPage(plates.length);
                  onClose();
                }}
                className={`w-full text-left py-3.5 px-2 -mx-2 rounded-md transition-colors flex items-baseline gap-4 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                  currentFolioPage === plates.length
                    ? 'bg-[#F4F4F1]'
                    : 'hover:bg-[#FAF9F5]'
                }`}
              >
                <span className="font-mono-tabular text-xs font-medium text-[#64645E] shrink-0">
                  End
                </span>
                <div className="min-w-0 flex-1">
                  <span className="font-display text-lg font-medium text-[#141413]">
                    Colophon &amp; Binding Ledger
                  </span>
                </div>
              </button>
            </>
          )}
        </div>

        <div className="px-6 py-4 border-t border-[#DEDED8] flex items-center justify-between">
          <button
            type="button"
            onClick={() => {
              if (isWordlist) {
                onSelectWordIndex(0);
              } else {
                onSelectFolioPage(0);
              }
              onClose();
            }}
            className="text-xs font-medium text-[#1E3A8A] hover:underline cursor-pointer py-2 px-1"
          >
            {isWordlist ? 'Return to Word 001' : 'Return to Plate 01'}
          </button>
          <span className="font-mono-tabular text-xs text-[#64645E]">
            {isWordlist ? `001 — ${words.length} Terms` : '01 — 08 Edition IV'}
          </span>
        </div>
      </aside>
    </div>
  );
};
