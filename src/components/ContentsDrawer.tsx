import React, { useEffect, useState } from 'react';
import { Check, RotateCcw, X } from 'lucide-react';
import { StudyFolioVolumeSpec } from '../data/studyFolios';
import { WordCardSpec } from '../data/wordlist';
import {
  cleanDefinition,
  DeckFilterMode,
  getPlateStatus,
  getWordStatus,
  LearningProgressState,
} from '../state/learningProgress';
import { AppViewMode } from './TopBar';

interface ContentsDrawerProps {
  isOpen: boolean;
  viewMode: AppViewMode;
  words: WordCardSpec[];
  volumes: StudyFolioVolumeSpec[];
  activeVolumeIndex: number;
  currentFolioPage: number;
  currentWordIndex: number;
  progress: LearningProgressState;
  onSelectVolume: (volumeIndex: number) => void;
  onSelectFolioPage: (index: number) => void;
  onSelectWordIndex: (index: number) => void;
  onClose: () => void;
}

export const ContentsDrawer: React.FC<ContentsDrawerProps> = ({
  isOpen,
  viewMode,
  words,
  volumes,
  activeVolumeIndex,
  currentFolioPage,
  currentWordIndex,
  progress,
  onSelectVolume,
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
  const activeVolume = volumes[activeVolumeIndex];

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
              {isWordlist ? '词表目录' : 'Study Folio 分卷'}
            </h2>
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
              placeholder={`搜索 ${words.length} 词…`}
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
                  选择图谱分卷（共 {volumes.length} 卷）
                </p>
                <div className="divide-y divide-[#ECECE7]">
                  {volumes.map((volume, vIdx) => {
                    const isCurrentVolume = vIdx === activeVolumeIndex;
                    return (
                      <button
                        key={volume.id}
                        type="button"
                        onClick={() => {
                          onSelectVolume(vIdx);
                          onClose();
                        }}
                        className={`w-full text-left py-3 px-2 -mx-2 rounded-md transition-colors flex items-baseline justify-between gap-3 cursor-pointer ${
                          isCurrentVolume ? 'bg-[#F4F4F1]' : 'hover:bg-[#FAF9F5]'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span
                              className={`font-mono-tabular text-xs font-medium shrink-0 ${
                                isCurrentVolume ? 'text-[#1E3A8A]' : 'text-[#64645E]'
                              }`}
                            >
                              卷 {volume.number}
                            </span>
                            <span className="font-medium text-sm text-[#141413] truncate">
                              {volume.title}
                            </span>
                          </div>
                          <p className="text-xs text-[#64645E] mt-0.5 truncate">
                            {volume.subtitle}
                          </p>
                        </div>
                        <span className="font-mono-tabular text-xs text-[#64645E] shrink-0">
                          {volume.plates.length} 幅
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {activeVolume && (
                <div className="pt-4 border-t border-[#DEDED8]">
                  <p className="text-xs font-medium text-[#64645E] pb-2">
                    当前分卷图版 · {activeVolume.title}
                  </p>
                  <div className="divide-y divide-[#ECECE7]">
                    {activeVolume.plates.map((plate, pIdx) => {
                      const isCurrent = currentFolioPage === pIdx;
                      return (
                        <button
                          key={plate.id}
                          type="button"
                          onClick={() => {
                            onSelectFolioPage(pIdx);
                            onClose();
                          }}
                          className={`w-full text-left py-2.5 px-2 -mx-2 rounded-md transition-colors flex items-baseline justify-between gap-3 cursor-pointer ${
                            isCurrent ? 'bg-[#F4F4F1]' : 'hover:bg-[#FAF9F5]'
                          }`}
                        >
                          <div className="min-w-0 flex-1">
                            <div className="flex items-baseline gap-2.5 min-w-0">
                              <span className="font-mono-tabular text-xs text-[#64645E] shrink-0">
                                {plate.number}
                              </span>
                              <span className="font-display text-sm font-medium text-[#141413] truncate">
                                {plate.title}
                              </span>
                            </div>
                            <span className="block text-[11px] text-[#64645E] pl-6 truncate">
                              {plate.chapter}
                            </span>
                          </div>
                          <span className="font-mono-tabular text-[11px] text-[#64645E] shrink-0">
                            {plate.metaRight}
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
            {isWordlist ? '回到第 1 词' : '回到本卷第 1 图'}
          </button>
          <span className="font-mono-tabular text-xs text-[#64645E]">
            {isWordlist
              ? `${String(words.length).padStart(3, '0')} Terms`
              : `${activeVolume?.plates.length ?? 0} Plates`}
          </span>
        </div>
      </aside>
    </div>
  );
};
