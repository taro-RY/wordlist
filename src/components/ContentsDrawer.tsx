import React, { useEffect, useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { WordCardSpec } from '../data/wordlist';
import {
  cleanDefinition,
  DeckFilterMode,
  FolioSessionSpec,
  getWordStatus,
  LearningProgressState,
} from '../state/learningProgress';
import { AppViewMode } from './TopBar';

interface ContentsDrawerProps {
  isOpen: boolean;
  viewMode: AppViewMode;
  words: WordCardSpec[];
  sessions: FolioSessionSpec[];
  activeSessionIndex: number;
  currentFolioPage: number;
  currentWordIndex: number;
  progress: LearningProgressState;
  onSelectSession: (sessionIndex: number) => void;
  onSelectFolioPage: (index: number) => void;
  onSelectWordIndex: (index: number) => void;
  onClose: () => void;
}

export const ContentsDrawer: React.FC<ContentsDrawerProps> = ({
  isOpen,
  viewMode,
  words,
  sessions,
  activeSessionIndex,
  currentFolioPage,
  currentWordIndex,
  progress,
  onSelectSession,
  onSelectFolioPage,
  onSelectWordIndex,
  onClose,
}) => {
  const [query, setQuery] = useState('');
  const [drawerFilter, setDrawerFilter] = useState<DeckFilterMode>('all');

  useEffect(() => {
    if (!isOpen) return;
    setQuery('');
    setDrawerFilter('all');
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
  const activeSession = sessions[activeSessionIndex];

  const filtered = isWordlist
    ? words
        .map((item, index) => ({ item, index }))
        .filter(({ item }) => {
          const status = getWordStatus(progress, item.id);
          if (drawerFilter === 'learning' && status !== 'learning') return false;
          if (drawerFilter === 'mastered' && status !== 'mastered') return false;
          if (drawerFilter === 'unmastered' && status === 'mastered') return false;
          if (!term) return true;
          const def = cleanDefinition(item.definition);
          return (
            item.word.toLowerCase().includes(term) ||
            def.includes(query.trim()) ||
            item.partOfSpeech.toLowerCase().includes(term) ||
            item.index.includes(term)
          );
        })
    : [];

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#141413]/30 backdrop-blur-[2px]"
      onClick={onClose}
      role="presentation"
    >
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={isWordlist ? '词表索引与搜索' : 'Study Folio 分卷目录'}
        className="w-full max-w-md h-full bg-[#FFFFFF] border-l border-[#DEDED8] shadow-2xl flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-5 border-b border-[#DEDED8] flex items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl font-semibold text-[#141413]">
              {isWordlist ? 'Vocabulary Wordlist' : 'Study Folio 分卷'}
            </h2>
            <p className="text-xs text-[#64645E] mt-0.5">
              {isWordlist
                ? '搜索或按掌握状态筛选，点击即可跳转至对应词卡'
                : '选择分卷或本卷词条，上翻书页即可核对中文释义'}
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
          <div className="px-6 py-3 border-b border-[#ECECE7] space-y-2.5">
            <input
              id="wordlist-search"
              name="wordlist-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={`搜索当前列表 ${words.length} 个单词或中文释义…`}
              aria-label="Search wordlist"
              className="w-full h-10 px-3 rounded-md border border-[#DEDED8] bg-[#FAF9F5] text-base sm:text-sm text-[#141413] placeholder:text-[#8A8A82] outline-none focus:border-[#1E3A8A] focus:ring-2 focus:ring-[#1E3A8A]/10"
            />
            <div className="flex items-center gap-1 p-0.5 bg-[#F4F4F1] rounded-md">
              {(
                [
                  { id: 'all', label: '全部' },
                  { id: 'learning', label: '待强化' },
                  { id: 'mastered', label: '已掌握' },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setDrawerFilter(tab.id)}
                  className={`flex-1 py-1.5 text-xs font-medium rounded transition-colors cursor-pointer ${
                    drawerFilter === tab.id
                      ? 'bg-[#FFFFFF] text-[#141413] shadow-xs'
                      : 'text-[#64645E] hover:text-[#141413]'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-[#ECECE7]">
          {isWordlist ? (
            filtered.length === 0 ? (
              <p className="py-10 text-center text-xs text-[#64645E]">
                {term ? `没有匹配 “${query.trim()}” 的词条。` : '当前分类下暂无词条。'}
              </p>
            ) : (
              filtered.map(({ item, index }) => {
                const isCurrent = currentWordIndex === index;
                const status = getWordStatus(progress, item.id);
                const def = cleanDefinition(item.definition);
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
                        <div className="flex items-center gap-2 shrink-0 text-[11px]">
                          {status === 'mastered' && (
                            <span className="inline-flex items-center gap-0.5 text-[#1E3A8A] font-medium">
                              <Check className="w-3 h-3" aria-hidden="true" />
                              已掌握
                            </span>
                          )}
                          {status === 'learning' && (
                            <span className="inline-flex items-center gap-0.5 text-[#9A3412] font-medium">
                              <RotateCcw className="w-3 h-3" aria-hidden="true" />
                              待强化
                            </span>
                          )}
                          <span className="text-[#64645E]">{item.partOfSpeech}</span>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 text-xs text-[#64645E] mt-0.5">
                        {item.phonetic && (
                          <>
                            <span className="font-mono-tabular">{item.phonetic}</span>
                            <span aria-hidden="true">·</span>
                          </>
                        )}
                        <span className="truncate">{def}</span>
                      </div>
                    </div>
                  </button>
                );
              })
            )
          ) : (
            <div className="space-y-6 py-1">
              <div>
                <p className="text-xs font-medium text-[#64645E] pb-2">
                  选择学习分卷（共 {sessions.length} 卷）
                </p>
                <div className="divide-y divide-[#ECECE7]">
                  {sessions.map((session, sIdx) => {
                    const isCurrentSession = sIdx === activeSessionIndex;
                    const masteredInSession = session.cards.filter(
                      (c) => getWordStatus(progress, c.id) === 'mastered'
                    ).length;
                    return (
                      <button
                        key={session.id}
                        type="button"
                        onClick={() => {
                          onSelectSession(sIdx);
                          onClose();
                        }}
                        className={`w-full text-left py-3 px-2 -mx-2 rounded-md transition-colors flex items-baseline justify-between gap-3 cursor-pointer ${
                          isCurrentSession ? 'bg-[#F4F4F1]' : 'hover:bg-[#FAF9F5]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-mono-tabular text-xs font-medium ${
                                session.isReviewQueue
                                  ? 'text-[#9A3412]'
                                  : isCurrentSession
                                    ? 'text-[#1E3A8A]'
                                    : 'text-[#64645E]'
                              }`}
                            >
                              {session.number}
                            </span>
                            <span className="font-medium text-sm text-[#141413] truncate">
                              {session.title}
                            </span>
                          </div>
                          <p className="text-xs text-[#64645E] mt-0.5 pl-6">
                            {session.subtitle}
                          </p>
                        </div>
                        <span className="font-mono-tabular text-xs text-[#64645E] shrink-0">
                          {masteredInSession}/{session.cards.length}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeSession && (
                <div className="pt-4 border-t border-[#DEDED8]">
                  <p className="text-xs font-medium text-[#64645E] pb-2">
                    当前分卷词条 · {activeSession.title}
                  </p>
                  <div className="divide-y divide-[#ECECE7]">
                    {activeSession.cards.map((card, cIdx) => {
                      const isCurrent = currentFolioPage === cIdx;
                      const status = getWordStatus(progress, card.id);
                      return (
                        <button
                          key={card.id}
                          type="button"
                          onClick={() => {
                            onSelectFolioPage(cIdx);
                            onClose();
                          }}
                          className={`w-full text-left py-2.5 px-2 -mx-2 rounded-md transition-colors flex items-baseline justify-between gap-3 cursor-pointer ${
                            isCurrent ? 'bg-[#F4F4F1]' : 'hover:bg-[#FAF9F5]'
                          }`}
                        >
                          <div className="flex items-baseline gap-3 min-w-0">
                            <span className="font-mono-tabular text-xs text-[#64645E] shrink-0">
                              {card.index}
                            </span>
                            <span className="font-display text-base font-medium text-[#141413] truncate">
                              {card.word}
                            </span>
                          </div>
                          <span
                            className={`text-[11px] shrink-0 ${
                              status === 'mastered'
                                ? 'text-[#1E3A8A]'
                                : status === 'learning'
                                  ? 'text-[#9A3412]'
                                  : 'text-[#8A8A82]'
                            }`}
                          >
                            {status === 'mastered'
                              ? '已掌握'
                              : status === 'learning'
                                ? '待强化'
                                : '未标记'}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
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
            {isWordlist ? '回到第 1 词' : '回到本卷第 1 页'}
          </button>
          <span className="font-mono-tabular text-xs text-[#64645E]">
            {isWordlist
              ? `${String(words.length).padStart(3, '0')} Terms`
              : `${activeSession?.cards.length ?? 0} Cards`}
          </span>
        </div>
      </aside>
    </div>
  );
};
