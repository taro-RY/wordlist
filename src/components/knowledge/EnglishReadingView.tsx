import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  BookOpenCheck,
  Download,
  Languages,
  Trash2,
  Volume2,
} from 'lucide-react';
import { READING_PASSAGES } from '../../data/practiceBank';
import {
  lookupReadingWord,
  toggleSavedReadingWord,
} from '../../state/practiceStore';
import { KnowledgeRoute } from '../../types/knowledge';
import { LexiconEntry, PracticeUserState } from '../../types/practice';
import { useMusic } from '../MusicContext';

interface EnglishReadingViewProps {
  initialPassageId?: string;
  practiceState: PracticeUserState;
  onUpdatePracticeState: (
    updater: (prev: PracticeUserState) => PracticeUserState
  ) => void;
  onNavigate: (route: KnowledgeRoute) => void;
}

export const EnglishReadingView: React.FC<EnglishReadingViewProps> = ({
  initialPassageId,
  practiceState,
  onUpdatePracticeState,
  onNavigate,
}) => {
  const { speakEnglish } = useMusic();
  const [activeTab, setActiveTab] = useState<'passage' | 'wordbook'>('passage');
  const [passageId, setPassageId] = useState<string>(
    initialPassageId || READING_PASSAGES[0].id
  );
  const [showTranslation, setShowTranslation] = useState<boolean>(true);
  const [selectedWord, setSelectedWord] = useState<{
    token: string;
    entry: LexiconEntry | null;
  } | null>(null);

  const passage = useMemo(
    () =>
      READING_PASSAGES.find((p) => p.id === passageId) ?? READING_PASSAGES[0],
    [passageId]
  );

  const savedList = useMemo(
    () => Object.values(practiceState.savedWords),
    [practiceState.savedWords]
  );

  const fontSize = practiceState.readingFontSize;
  const paragraphTextClass =
    fontSize === 'large'
      ? 'text-base sm:text-[18px] leading-[1.95]'
      : 'text-sm sm:text-[15.5px] leading-[1.85]';

  const handleTokenClick = (rawToken: string) => {
    const entry = lookupReadingWord(rawToken);
    const cleaned = rawToken.replace(/^[^a-zA-Z]+|[^a-zA-Z]+$/g, '');
    setSelectedWord({ token: cleaned || rawToken, entry });
    if (entry?.word) {
      speakEnglish(entry.word);
    } else if (cleaned.length >= 2) {
      speakEnglish(cleaned);
    }
  };

  const handleExportWords = () => {
    const lines = savedList.map(
      (w) => `${w.word}\t${w.phonetic}\t${w.meaning}\t${w.freqLabel}`
    );
    const blob = new Blob([lines.join('\n')], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my-reading-wordbook-${new Date().toISOString().slice(0, 10)}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div data-testid="english-reading-view" className="space-y-6 pb-24">
      {/* Top Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate({ view: 'system', systemId: '11408' })}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] dark:hover:text-[#f5f2e8] cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>返回 11408 考研</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-full border border-[#2b2926]/25 dark:border-[#524c44] p-0.5 bg-[#fffef2] dark:bg-[#24211d] text-xs">
            <button
              type="button"
              onClick={() =>
                onUpdatePracticeState((p) => ({
                  ...p,
                  readingFontSize: 'standard',
                }))
              }
              className={`px-2.5 py-1 rounded-full font-medium cursor-pointer ${
                fontSize === 'standard'
                  ? 'bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926]'
                  : 'text-[#5c5852] dark:text-[#b5afa4]'
              }`}
            >
              标准字号
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdatePracticeState((p) => ({
                  ...p,
                  readingFontSize: 'large',
                }))
              }
              className={`px-2.5 py-1 rounded-full font-medium cursor-pointer ${
                fontSize === 'large'
                  ? 'bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926]'
                  : 'text-[#5c5852] dark:text-[#b5afa4]'
              }`}
            >
              大字号
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ view: 'english-folio' })}
            className="min-h-[34px] px-3.5 py-1 inline-flex items-center gap-1.5 rounded-full border-2 border-[#b45309] dark:border-[#fbbf24] text-xs font-semibold text-[#b45309] dark:text-[#fbbf24] hover:bg-[#f59e0b]/10 cursor-pointer whitespace-nowrap"
          >
            <BookOpenCheck className="w-3.5 h-3.5" aria-hidden="true" />
            <span>去 3D 词库背词</span>
          </button>
        </div>
      </div>

      {/* Header & Tabs */}
      <header className="rounded-[22px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#fffef2] dark:bg-[#24211d] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
              英语真题精读与词本
            </h1>
            <p className="text-xs text-[#5c5852] dark:text-[#b5afa4] mt-1">
              点击文中英文单词查看语境释义与真题考频，支持一键收词并衔接 3D 词库
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('passage')}
              className={`min-h-[36px] px-4 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                activeTab === 'passage'
                  ? 'border-[#2b2926] bg-[#2b2926] text-[#fffef2] dark:border-[#f59e0b] dark:bg-[#f59e0b] dark:text-[#2b2926]'
                  : 'border-[#2b2926]/25 dark:border-[#524c44] bg-[#ffffff] dark:bg-[#1d1b18]'
              }`}
            >
              文章精读
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('wordbook')}
              className={`min-h-[36px] px-4 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                activeTab === 'wordbook'
                  ? 'border-[#2b2926] bg-[#2b2926] text-[#fffef2] dark:border-[#f59e0b] dark:bg-[#f59e0b] dark:text-[#2b2926]'
                  : 'border-[#2b2926]/25 dark:border-[#524c44] bg-[#ffffff] dark:bg-[#1d1b18]'
              }`}
            >
              我的词本 ({savedList.length})
            </button>
          </div>
        </div>

        {activeTab === 'passage' && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-dashed border-[#2b2926]/15 dark:border-white/15">
            <div className="flex flex-wrap items-center gap-2">
              {READING_PASSAGES.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setPassageId(p.id);
                    setSelectedWord(null);
                  }}
                  className={`px-3 py-1.5 rounded-full text-xs font-semibold border cursor-pointer ${
                    passage.id === p.id
                      ? 'border-[#b45309] bg-[#f59e0b]/15 text-[#b45309] dark:border-[#fbbf24] dark:text-[#fbbf24]'
                      : 'border-[#2b2926]/20 dark:border-[#524c44] text-[#5c5852] dark:text-[#b5afa4]'
                  }`}
                >
                  {p.year} {p.examType} · {p.title.split(' ').slice(0, 3).join(' ')}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setShowTranslation((v) => !v)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] dark:hover:text-[#f5f2e8] cursor-pointer"
            >
              <Languages className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{showTranslation ? '隐藏逐段译文' : '显示逐段译文'}</span>
            </button>
          </div>
        )}
      </header>

      {activeTab === 'passage' ? (
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_300px] gap-6 items-start">
          {/* Interactive Reading Sheet */}
          <article className="rounded-[24px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] p-6 sm:p-8 shadow-[6px_6px_0_#2b2926] dark:shadow-[6px_6px_0_#000000] space-y-6">
            <div className="pb-4 border-b border-dashed border-[#2b2926]/20 dark:border-white/15">
              <span className="text-xs font-semibold text-[#b45309] dark:text-[#fbbf24]">
                {passage.year} {passage.examType} · {passage.sectionLabel}
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b2926] dark:text-[#f5f2e8] mt-1">
                {passage.title}
              </h2>
              <p className="text-xs text-[#5c5852] dark:text-[#b5afa4] mt-1">
                {passage.sourceNote}
              </p>
            </div>

            <div className="space-y-6">
              {passage.paragraphs.map((para, pIdx) => {
                const tokens = para.en.split(/(\s+)/);
                return (
                  <div key={para.id} className="space-y-2.5">
                    <p
                      className={`${paragraphTextClass} text-[#2b2926] dark:text-[#f5f2e8] font-serif`}
                    >
                      <span className="font-mono-tabular text-xs text-[#b45309] dark:text-[#fbbf24] mr-2 select-none">
                        ¶{pIdx + 1}
                      </span>
                      {tokens.map((tok, tIdx) => {
                        if (/^\s+$/.test(tok)) {
                          return <span key={tIdx}>{tok}</span>;
                        }
                        const match = lookupReadingWord(tok);
                        const isSaved = match
                          ? Boolean(
                              practiceState.savedWords[match.word.toLowerCase()]
                            )
                          : false;
                        const isSelected =
                          selectedWord?.entry?.word &&
                          match?.word === selectedWord.entry.word;

                        return (
                          <button
                            key={tIdx}
                            type="button"
                            onClick={() => handleTokenClick(tok)}
                            className={`inline rounded px-0.5 transition-colors cursor-pointer ${
                              isSelected
                                ? 'bg-[#f59e0b]/30 text-[#2b2926] dark:text-[#fffef2]'
                                : isSaved
                                  ? 'bg-[#0f766e]/15 underline decoration-[#0f766e] decoration-2 underline-offset-4'
                                  : match
                                    ? 'underline decoration-dotted decoration-[#b45309]/55 dark:decoration-[#fbbf24]/55 underline-offset-4 hover:bg-[#f59e0b]/15'
                                    : 'hover:bg-[#2b2926]/8 dark:hover:bg-white/10'
                            }`}
                          >
                            {tok}
                          </button>
                        );
                      })}
                    </p>

                    {showTranslation && (
                      <p className="text-xs sm:text-sm text-[#5c5852] dark:text-[#b5afa4] leading-relaxed pl-6 border-l-2 border-[#b45309]/35 dark:border-[#fbbf24]/35">
                        {para.zh}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            <div className="pt-4 border-t border-dashed border-[#2b2926]/20 dark:border-white/15 text-xs text-[#5c5852] dark:text-[#b5afa4]">
              <span className="font-semibold text-[#b45309] dark:text-[#fbbf24]">
                精读提示：
              </span>
              {passage.keyTakeaway}
            </div>
          </article>

          {/* Word Inspector Side Card */}
          <aside className="rounded-[22px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#fffef2] dark:bg-[#24211d] p-5 space-y-4 xl:sticky xl:top-4">
            <h3 className="font-display text-base font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
              点词释义与考频
            </h3>

            {!selectedWord ? (
              <p className="text-xs text-[#5c5852] dark:text-[#b5afa4] leading-relaxed">
                点击左侧文章中的任意英文单词（带虚线下划线的为真题高频与核心词汇），即可查看音标、释义与真题考频，并一键收藏进「我的词本」。
              </p>
            ) : selectedWord.entry ? (
              <div data-testid="reading-word-card" className="space-y-3">
                <div className="flex items-baseline justify-between gap-2">
                  <div>
                    <p className="font-display text-2xl font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
                      {selectedWord.entry.word}
                    </p>
                    <p className="text-xs font-mono text-[#5c5852] dark:text-[#b5afa4]">
                      {selectedWord.entry.phonetic}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => speakEnglish(selectedWord.entry!.word)}
                    aria-label="朗读单词"
                    className="p-2 rounded-full border border-[#2b2926]/25 dark:border-[#524c44] hover:border-[#b45309] cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>

                <p className="text-sm text-[#2b2926] dark:text-[#f5f2e8] leading-relaxed">
                  {selectedWord.entry.meaning}
                </p>

                <div className="text-xs text-[#b45309] dark:text-[#fbbf24] font-medium">
                  真题考频 · {selectedWord.entry.freqCount} 次
                  {selectedWord.entry.inCoreWordlist && ' · 已在 256 核心词库'}
                </div>

                {(() => {
                  const key = selectedWord.entry!.word.toLowerCase();
                  const isSaved = Boolean(practiceState.savedWords[key]);
                  return (
                    <button
                      type="button"
                      data-testid="save-reading-word-btn"
                      onClick={() =>
                        onUpdatePracticeState((prev) =>
                          toggleSavedReadingWord(
                            prev,
                            selectedWord.entry!,
                            passage.id
                          )
                        )
                      }
                      className={`w-full min-h-[38px] px-4 py-1.5 inline-flex items-center justify-center gap-1.5 rounded-full text-xs font-semibold transition-colors cursor-pointer ${
                        isSaved
                          ? 'bg-[#0f766e] text-white'
                          : 'bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926]'
                      }`}
                    >
                      <Bookmark
                        className="w-3.5 h-3.5"
                        fill={isSaved ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                      <span>{isSaved ? '已收入我的词本' : '加入我的词本'}</span>
                    </button>
                  );
                })()}
              </div>
            ) : (
              <div className="space-y-2">
                <p className="font-display text-xl font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
                  {selectedWord.token}
                </p>
                <p className="text-xs text-[#5c5852] dark:text-[#b5afa4]">
                  基础功能词或常规词形；建议优先点击带虚线下划线的真题高频核心词进行收录。
                </p>
              </div>
            )}
          </aside>
        </div>
      ) : (
        /* My Wordbook Tab */
        <section className="rounded-[22px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-lg font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
              精读收藏生词本（{savedList.length} 词）
            </h2>

            <div className="flex items-center gap-2">
              {savedList.length > 0 && (
                <button
                  type="button"
                  onClick={handleExportWords}
                  className="min-h-[34px] px-3 py-1 inline-flex items-center gap-1.5 rounded-full border border-[#2b2926]/25 dark:border-[#524c44] text-xs font-semibold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>导出词表</span>
                </button>
              )}

              <button
                type="button"
                onClick={() => onNavigate({ view: 'english-folio' })}
                className="min-h-[34px] px-3.5 py-1 inline-flex items-center gap-1.5 rounded-full bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926] text-xs font-semibold cursor-pointer"
              >
                <span>进入 3D 翻卡复习</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          </div>

          {savedList.length === 0 ? (
            <p className="py-8 text-center text-sm text-[#5c5852] dark:text-[#b5afa4]">
              还没有收藏精读生词，切换回「文章精读」点击单词即可加入。
            </p>
          ) : (
            <div className="divide-y divide-[#2b2926]/10 dark:divide-white/10">
              {savedList.map((w) => (
                <div
                  key={w.word}
                  className="py-3 flex flex-wrap items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex items-baseline gap-2.5">
                      <span className="font-display text-lg font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
                        {w.word}
                      </span>
                      <span className="text-xs font-mono text-[#5c5852] dark:text-[#b5afa4]">
                        {w.phonetic}
                      </span>
                      <span className="text-xs text-[#b45309] dark:text-[#fbbf24]">
                        {w.freqLabel}
                      </span>
                    </div>
                    <p className="text-xs sm:text-sm text-[#4b4741] dark:text-[#d5cfc4] mt-0.5">
                      {w.meaning}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => speakEnglish(w.word)}
                      aria-label={`朗读 ${w.word}`}
                      className="p-1.5 rounded-full border border-[#2b2926]/20 dark:border-[#524c44] cursor-pointer"
                    >
                      <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePracticeState((prev) => {
                          const next = { ...prev.savedWords };
                          delete next[w.word.toLowerCase()];
                          return { ...prev, savedWords: next };
                        })
                      }
                      aria-label={`移除 ${w.word}`}
                      className="p-1.5 text-[#5c5852] hover:text-[#b91c1c] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
};
