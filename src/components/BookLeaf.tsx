import React from 'react';
import { Check, Eye, EyeOff, RotateCcw } from 'lucide-react';
import { WordCardSpec } from '../data/wordlist';
import {
  cleanDefinition,
  highlightWordSegments,
  WordMasteryStatus,
} from '../state/learningProgress';

export interface LeafElementHandles {
  wrapper: HTMLDivElement | null;
  rectoHighlight: HTMLDivElement | null;
  rectoShade: HTMLDivElement | null;
  versoShade: HTMLDivElement | null;
  underlayShadow: HTMLDivElement | null;
  versoActions: HTMLDivElement | null;
}

interface BookLeafProps {
  rectoCard: WordCardSpec;
  versoCard: WordCardSpec | null;
  versoStatus: WordMasteryStatus;
  rectoStatus: WordMasteryStatus;
  index: number;
  totalLeaves: number;
  sessionNumber: string;
  isVersoMasked: boolean;
  onToggleVersoMask: (wordId: string) => void;
  onMarkWord: (wordId: string, status: WordMasteryStatus, advanceNext?: boolean) => void;
  onJumpToStart: () => void;
  registerHandles: (index: number, handles: LeafElementHandles) => void;
}

export const BookLeaf: React.FC<BookLeafProps> = ({
  rectoCard,
  versoCard,
  versoStatus,
  rectoStatus,
  index,
  totalLeaves,
  sessionNumber,
  isVersoMasked,
  onToggleVersoMask,
  onMarkWord,
  onJumpToStart,
  registerHandles,
}) => {
  const handlesRef = React.useRef<LeafElementHandles>({
    wrapper: null,
    rectoHighlight: null,
    rectoShade: null,
    versoShade: null,
    underlayShadow: null,
    versoActions: null,
  });

  const syncRegistration = React.useCallback(() => {
    registerHandles(index, handlesRef.current);
  }, [index, registerHandles]);

  const exampleSegments = highlightWordSegments(rectoCard.example, rectoCard.word);
  const versoDef = versoCard ? cleanDefinition(versoCard.definition) : '';
  const isMasked = Boolean(versoCard && isVersoMasked);

  return (
    <div
      ref={(el) => {
        handlesRef.current.wrapper = el;
        syncRegistration();
      }}
      data-testid={`book-leaf-${index}`}
      style={{
        transformOrigin: '50% 0%',
        transform: `translate3d(0, 0, ${index === 0 ? 0 : -Math.min(index, 6) * 2}px) rotateX(0deg)`,
        zIndex: totalLeaves - index,
      }}
      className="absolute left-0 top-0 w-full h-full preserve-3d will-change-transform select-none"
    >
      {/* RECTO (Bottom half of spread index: Word `index` English headword + context) */}
      <div className="absolute inset-0 backface-hidden bg-[#FFFFFF] border border-[#DEDED8] rounded-b-xl rounded-t-none shadow-[0_8px_24px_-12px_rgba(20,20,19,0.18)] overflow-hidden flex flex-col justify-between">
        <div className="h-[3px] w-full bg-gradient-to-b from-[#141413]/10 to-transparent shrink-0" />

        <div className="flex-1 px-5 py-4 sm:px-7 sm:py-5 flex flex-col justify-between min-h-0">
          <div className="flex items-center justify-between gap-3 text-xs text-[#64645E]">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono-tabular font-medium text-[#1E3A8A] shrink-0">
                #{rectoCard.index}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{rectoCard.partOfSpeech}</span>
              <span aria-hidden="true" className="hidden sm:inline">·</span>
              <span className="hidden sm:inline truncate">{rectoCard.domain}</span>
            </div>

            {rectoStatus !== 'unseen' ? (
              <span
                className={`font-medium whitespace-nowrap shrink-0 ${
                  rectoStatus === 'mastered' ? 'text-[#1E3A8A]' : 'text-[#9A3412]'
                }`}
              >
                {rectoStatus === 'mastered' ? '已掌握' : '待强化'}
              </span>
            ) : (
              <span className="font-mono-tabular whitespace-nowrap shrink-0">
                {String(index + 1).padStart(2, '0')} / {String(totalLeaves).padStart(2, '0')}
              </span>
            )}
          </div>

          <div className="my-auto py-2">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
              <h2 className="font-display text-3xl sm:text-[40px] leading-[1.06] font-semibold tracking-tight text-[#141413]">
                {rectoCard.word}
              </h2>
              {rectoCard.phonetic && (
                <span className="font-mono-tabular text-xs sm:text-sm text-[#64645E]">
                  {rectoCard.phonetic}
                </span>
              )}
            </div>

            <p className="font-display italic text-[15px] sm:text-[17px] leading-snug text-[#4A4A45] mt-2.5 sm:mt-3 line-clamp-3">
              “
              {exampleSegments.map((seg, idx) =>
                seg.matched ? (
                  <span
                    key={idx}
                    className="not-italic font-semibold text-[#1E3A8A] underline decoration-[#1E3A8A]/35 underline-offset-4"
                  >
                    {seg.text}
                  </span>
                ) : (
                  <React.Fragment key={idx}>{seg.text}</React.Fragment>
                )
              )}
              ”
            </p>
          </div>

          <div className="pt-2.5 border-t border-[#ECECE7] flex items-center justify-end text-[11px] sm:text-xs text-[#64645E]">
            <span className="font-mono-tabular">卷 {sessionNumber}</span>
          </div>
        </div>

        <div
          ref={(el) => {
            handlesRef.current.rectoHighlight = el;
            syncRegistration();
          }}
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-white/70 via-white/20 to-transparent opacity-0"
        />
        <div
          ref={(el) => {
            handlesRef.current.rectoShade = el;
            syncRegistration();
          }}
          className="pointer-events-none absolute inset-0 bg-[#141413] opacity-0"
        />
        <div
          ref={(el) => {
            handlesRef.current.underlayShadow = el;
            syncRegistration();
          }}
          className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#141413]/45 via-[#141413]/20 to-transparent opacity-0"
        />
      </div>

      {/* VERSO (Top half of spread `index + 1`: Matches `cards[index + 1]` on bottom Recto!) */}
      <div
        style={{ transform: 'rotateX(180deg)' }}
        className="absolute inset-0 backface-hidden bg-[#FAF9F5] border border-[#DEDED8] rounded-t-xl rounded-b-none shadow-[0_-6px_22px_-12px_rgba(20,20,19,0.14)] overflow-hidden flex flex-col justify-between"
      >
        {versoCard ? (
          <div className="flex-1 px-5 py-4 sm:px-7 sm:py-5 flex flex-col justify-between min-h-0">
            <div className="flex items-center justify-between gap-3 text-xs text-[#64645E] pb-2 border-b border-[#E5E4DE]">
              <span className="font-mono-tabular text-[#1E3A8A] font-medium shrink-0">
                #{versoCard.index} · {versoCard.word}
              </span>
              {versoCard.synonym && versoCard.synonym.trim() !== versoDef && (
                <span className="hidden sm:inline truncate max-w-[160px]">
                  近义 · {versoCard.synonym}
                </span>
              )}
            </div>

            <div className="my-auto py-2 min-h-0">
              {isMasked ? (
                <button
                  type="button"
                  data-testid={`folio-leaf-${index}-reveal-btn`}
                  aria-label="显示释义"
                  title="显示释义"
                  onClick={() => onToggleVersoMask(versoCard.id)}
                  className="w-full py-3.5 rounded-md border border-dashed border-[#CFCFC7] bg-[#FFFFFF] hover:border-[#1E3A8A] text-[#1E3A8A] transition-colors flex items-center justify-center cursor-pointer"
                >
                  <Eye className="w-4 h-4" aria-hidden="true" />
                </button>
              ) : (
                <div className="flex items-start justify-between gap-3 animate-paper-unmask">
                  <div className="min-w-0">
                    <p className="text-lg sm:text-xl font-semibold text-[#141413] leading-snug">
                      {versoDef}
                    </p>
                    {versoCard.exampleZh && (
                      <p className="text-xs sm:text-[13.5px] leading-relaxed text-[#4A4A45] mt-2">
                        {versoCard.exampleZh}
                      </p>
                    )}
                  </div>
                  <button
                    type="button"
                    data-testid={`folio-leaf-${index}-hide-btn`}
                    aria-label="隐藏释义"
                    title="隐藏释义"
                    onClick={() => onToggleVersoMask(versoCard.id)}
                    className="p-1 rounded text-[#64645E] hover:text-[#141413] hover:bg-[#ECECE7]/70 transition-colors shrink-0 cursor-pointer"
                  >
                    <EyeOff className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              )}
            </div>

            <div
              ref={(el) => {
                handlesRef.current.versoActions = el;
                syncRegistration();
              }}
              className="pt-2.5 border-t border-[#E5E4DE] flex items-center justify-end gap-3"
            >
              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={() => onMarkWord(versoCard.id, 'learning', true)}
                  className={`min-h-[36px] px-3 py-1.5 flex items-center gap-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                    versoStatus === 'learning'
                      ? 'border-[#9A3412] bg-[#9A3412]/10 text-[#9A3412]'
                      : 'border-[#DEDED8] bg-[#FFFFFF] text-[#4A4A45] hover:border-[#9A3412] hover:text-[#9A3412]'
                  }`}
                >
                  <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>再记一下</span>
                </button>

                <button
                  type="button"
                  onClick={() => onMarkWord(versoCard.id, 'mastered', true)}
                  className={`min-h-[36px] px-3.5 py-1.5 flex items-center gap-1.5 text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                    versoStatus === 'mastered'
                      ? 'border-[#1E3A8A] bg-[#1E3A8A] text-[#FFFFFF]'
                      : 'border-[#141413] bg-[#141413] text-[#FFFFFF] hover:bg-[#1E3A8A] hover:border-[#1E3A8A]'
                  }`}
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>已掌握</span>
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* End of session Verso (above the Back Cover Colophon Summary) */
          <div className="flex-1 px-5 py-4 sm:px-7 sm:py-5 flex flex-col justify-between min-h-0">
            <div className="flex items-center justify-between text-xs text-[#64645E] pb-2 border-b border-[#E5E4DE]">
              <span className="font-mono-tabular">卷 {sessionNumber}</span>
              <span className="font-mono-tabular">{totalLeaves} / {totalLeaves}</span>
            </div>

            <div className="my-auto">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#141413]">
                本卷已翻完
              </h2>
            </div>

            <div
              ref={(el) => {
                handlesRef.current.versoActions = el;
                syncRegistration();
              }}
              className="pt-2.5 border-t border-[#E5E4DE] flex items-center justify-between"
            >
              <button
                type="button"
                onClick={onJumpToStart}
                className="min-h-[36px] px-3.5 py-1.5 text-xs font-medium rounded-md border border-[#DEDED8] bg-[#FFFFFF] text-[#141413] hover:border-[#141413] cursor-pointer"
              >
                回到本卷第 1 词
              </button>
              <span className="font-mono-tabular text-[11px] text-[#64645E]">
                共 {totalLeaves} 词
              </span>
            </div>
          </div>
        )}

        <div className="h-[4px] w-full bg-gradient-to-t from-[#141413]/12 to-transparent shrink-0" />

        <div
          ref={(el) => {
            handlesRef.current.versoShade = el;
            syncRegistration();
          }}
          className="pointer-events-none absolute inset-0 bg-[#141413] opacity-0"
        />
      </div>
    </div>
  );
};
