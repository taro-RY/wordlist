import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowRight, Search, X } from 'lucide-react';
import {
  CARD_TYPE_LABELS,
  filterAndSortKnowledgeCards,
  getCardMetaNames,
} from '../../state/knowledgeStore';
import { KnowledgeCard, KnowledgeUserState } from '../../types/knowledge';

interface InlineSearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

export const SearchBar: React.FC<InlineSearchBarProps> = ({
  value,
  onChange,
  placeholder = '搜索卡片标题、公式、代码或标签...',
}) => {
  return (
    <div className="relative flex-1 min-w-[200px]">
      <Search
        className="w-4 h-4 text-[#5c5852] dark:text-[#b5afa4] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
        aria-hidden="true"
      />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={placeholder}
        className="w-full min-h-[40px] pl-10 pr-8 py-2 text-xs sm:text-sm rounded-full border-2 border-[#2b2926]/25 dark:border-[#524c44] bg-[#ffffff] dark:bg-[#1d1b18] text-[#2b2926] dark:text-[#f5f2e8] placeholder:text-[#8b857b] dark:placeholder:text-[#6e685f] focus:outline-none focus:border-[#2b2926] dark:focus:border-[#fbbf24]"
      />
      {value && (
        <button
          type="button"
          onClick={() => onChange('')}
          aria-label="清空搜索"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#5c5852] hover:text-[#2b2926] dark:text-[#b5afa4] dark:hover:text-[#f5f2e8] cursor-pointer"
        >
          <X className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      )}
    </div>
  );
};

interface GlobalSearchModalProps {
  isOpen: boolean;
  allCards: KnowledgeCard[];
  userState: KnowledgeUserState;
  onSelectCard: (card: KnowledgeCard) => void;
  onSearchInAll: (query: string) => void;
  onClose: () => void;
}

export const GlobalSearchModal: React.FC<GlobalSearchModalProps> = ({
  isOpen,
  allCards,
  userState,
  onSelectCard,
  onSearchInAll,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      const timer = window.setTimeout(() => {
        inputRef.current?.focus();
      }, 30);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  const matches = useMemo(() => {
    return filterAndSortKnowledgeCards(allCards, userState, {
      typeFilter: 'all',
      query,
      favoritesOnly: false,
      sortBy: 'default',
    }).slice(0, 8);
  }, [allCards, query, userState]);

  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="全局搜索知识卡片"
      className="fixed inset-0 z-50 flex items-start justify-center pt-[10vh] px-4 bg-[#2b2926]/55 dark:bg-black/70"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl rounded-[24px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] shadow-[10px_10px_0_#2b2926] dark:shadow-[10px_10px_0_#000000] overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 px-5 py-3.5 border-b-2 border-[#2b2926]/15 dark:border-white/15 bg-[#fffef2] dark:bg-[#1d1b18]">
          <Search
            className="w-4 h-4 text-[#b45309] dark:text-[#fbbf24] shrink-0"
            aria-hidden="true"
          />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="搜索全库知识卡片（如：洛必达、链表、闭包、Attention、倒装）..."
            aria-label="输入全局检索关键词"
            className="flex-1 bg-transparent text-sm text-[#2b2926] dark:text-[#f5f2e8] placeholder:text-[#8b857b] dark:placeholder:text-[#6e685f] focus:outline-none"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭全局搜索"
            className="px-2.5 py-1 text-xs font-semibold rounded-full border border-[#2b2926]/30 dark:border-[#524c44] text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] dark:hover:text-[#f5f2e8] cursor-pointer"
          >
            Esc
          </button>
        </div>

        <div className="max-h-[55vh] overflow-y-auto divide-y divide-[#2b2926]/10 dark:divide-white/10">
          {matches.length === 0 ? (
            <div className="py-10 px-6 text-center text-sm text-[#5c5852] dark:text-[#b5afa4]">
              没有找到匹配「{query}」的知识卡片。
            </div>
          ) : (
            matches.map((card) => {
              const meta = getCardMetaNames(card);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => {
                    onSelectCard(card);
                    onClose();
                  }}
                  className="w-full text-left px-5 py-3.5 hover:bg-[#fffef2] dark:hover:bg-[#1d1b18] transition-colors flex items-center justify-between gap-4 cursor-pointer"
                >
                  <div className="min-w-0">
                    <div className="text-xs text-[#5c5852] dark:text-[#b5afa4] flex items-center gap-1.5">
                      <span className="font-hand text-base text-[#b45309] dark:text-[#fbbf24]">
                        {meta.subjectName}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{meta.chapterTitle}</span>
                      <span aria-hidden="true">·</span>
                      <span>{CARD_TYPE_LABELS[card.type]}</span>
                    </div>
                    <p className="font-display text-base font-semibold text-[#2b2926] dark:text-[#f5f2e8] truncate mt-0.5">
                      {card.title}
                    </p>
                    <p className="text-xs text-[#5c5852] dark:text-[#8b857b] truncate mt-0.5">
                      {card.prompt}
                    </p>
                  </div>
                  <ArrowRight
                    className="w-4 h-4 text-[#8b857b] shrink-0"
                    aria-hidden="true"
                  />
                </button>
              );
            })
          )}
        </div>

        {query.trim() !== '' && matches.length > 0 && (
          <div className="px-5 py-3 border-t border-[#2b2926]/15 dark:border-white/15 bg-[#fffef2] dark:bg-[#1d1b18] flex justify-end">
            <button
              type="button"
              onClick={() => {
                onSearchInAll(query);
                onClose();
              }}
              className="text-xs font-semibold text-[#b45309] dark:text-[#fbbf24] hover:underline cursor-pointer"
            >
              在「全部知识」中查看全部搜索结果 →
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
