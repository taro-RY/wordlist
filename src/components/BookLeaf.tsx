import React from 'react';
import { StudyPlateSpec } from '../data/studyFolios';
import { StudyDiagram } from './StudyDiagram';

export interface LeafElementHandles {
  wrapper: HTMLDivElement | null;
  rectoHighlight: HTMLDivElement | null;
  rectoShade: HTMLDivElement | null;
  versoShade: HTMLDivElement | null;
  underlayShadow: HTMLDivElement | null;
  versoActions: HTMLDivElement | null;
}

interface BookLeafProps {
  rectoPlate: StudyPlateSpec;
  versoPlate: StudyPlateSpec | null;
  index: number;
  totalLeaves: number;
  volumeNumber: string;
  onJumpToStart: () => void;
  registerHandles: (index: number, handles: LeafElementHandles) => void;
}

export const BookLeaf: React.FC<BookLeafProps> = ({
  rectoPlate,
  versoPlate,
  index,
  totalLeaves,
  volumeNumber,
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
      {/* RECTO (Bottom half of spread `index`: Visual Plate — Architectural Photo or Technical Study Diagram) */}
      <div className="absolute inset-0 backface-hidden bg-[#FFFFFF] border border-[#DEDED8] rounded-b-xl rounded-t-none shadow-[0_8px_24px_-12px_rgba(20,20,19,0.18)] overflow-hidden flex flex-col justify-between">
        <div className="h-[3px] w-full bg-gradient-to-b from-[#141413]/10 to-transparent shrink-0" />

        <div className="flex-1 px-4 py-2.5 sm:px-6 sm:py-3 flex flex-col justify-between min-h-0">
          {/* Header Meta Strip */}
          <div className="flex items-center justify-between gap-2 text-[11px] sm:text-xs text-[#64645E] shrink-0">
            <div className="flex items-center gap-2 min-w-0">
              <span className="font-mono-tabular font-medium text-[#1E3A8A] shrink-0">
                PLATE {rectoPlate.number}
              </span>
              <span aria-hidden="true">·</span>
              <span className="truncate">{rectoPlate.chapter}</span>
            </div>

            <span className="font-mono-tabular whitespace-nowrap shrink-0 truncate max-w-[180px]">
              {rectoPlate.metaRight}
            </span>
          </div>

          {/* Center Hero Diagram / Archival Plate Image */}
          <div className="my-1.5 flex-1 min-h-0 w-full rounded-md overflow-hidden bg-[#F7F6F2]">
            {rectoPlate.diagramType ? (
              <StudyDiagram type={rectoPlate.diagramType} />
            ) : rectoPlate.imageUrl ? (
              <div className="relative w-full h-full border border-[#E5E4DE]">
                <img
                  src={rectoPlate.imageUrl}
                  alt={rectoPlate.title}
                  draggable={false}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : null}
          </div>

          {/* Bottom Plate Title & Volume Index */}
          <div className="pt-1.5 border-t border-[#ECECE7] flex items-baseline justify-between gap-3 shrink-0">
            <div className="min-w-0">
              <h2 className="font-display text-base sm:text-lg leading-tight font-semibold text-[#141413] truncate">
                {rectoPlate.title}
              </h2>
              <p className="text-[11px] text-[#64645E] truncate mt-0.5">
                {rectoPlate.subtitle}
              </p>
            </div>
            <span className="font-mono-tabular text-[11px] text-[#64645E] shrink-0 whitespace-nowrap">
              卷 {volumeNumber} · {String(index + 1).padStart(2, '0')}/{String(totalLeaves).padStart(2, '0')}
            </span>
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

      {/* VERSO (Top half of spread `index + 1`: Structured Breakdown & Specs matching `plates[index + 1]`) */}
      <div
        style={{ transform: 'rotateX(180deg)' }}
        className="absolute inset-0 backface-hidden bg-[#FAF9F5] border border-[#DEDED8] rounded-t-xl rounded-b-none shadow-[0_-6px_22px_-12px_rgba(20,20,19,0.14)] overflow-hidden flex flex-col justify-between"
      >
        {versoPlate ? (
          <div className="flex-1 px-4 py-3 sm:px-6 sm:py-4 flex flex-col justify-between min-h-0">
            <div className="flex items-center justify-between gap-3 text-[11px] sm:text-xs text-[#64645E] pb-1.5 border-b border-[#E5E4DE] shrink-0">
              <span className="font-mono-tabular text-[#1E3A8A] font-medium truncate">
                PLATE {versoPlate.number} · {versoPlate.title}
              </span>
              <span className="shrink-0">{versoPlate.chapter}</span>
            </div>

            <div className="my-auto py-1.5 min-h-0">
              <h3 className="text-sm sm:text-[15px] font-semibold text-[#141413] leading-snug truncate">
                {versoPlate.versoHeading}
              </h3>

              <p className="text-[11.5px] sm:text-xs leading-relaxed text-[#4A4A45] mt-1 line-clamp-2 sm:line-clamp-3">
                {versoPlate.versoNotes}
              </p>

              <div className="grid grid-cols-2 gap-1.5 mt-2">
                {versoPlate.versoSpecs.map((spec) => (
                  <div
                    key={spec.label}
                    className="px-2 py-1 rounded border border-[#E5E4DE] bg-[#FFFFFF]/85 min-w-0"
                  >
                    <span className="block text-[9.5px] text-[#64645E] truncate">
                      {spec.label}
                    </span>
                    <span className="block text-[11px] font-mono-tabular font-medium text-[#141413] truncate">
                      {spec.value}
                    </span>
                  </div>
                ))}
              </div>

              <p className="hidden sm:block mt-2 pl-2.5 border-l-2 border-[#1E3A8A]/40 text-[11px] italic text-[#575751] truncate">
                “{versoPlate.versoQuote}”
              </p>
            </div>

            <div className="pt-2 border-t border-[#E5E4DE] flex items-center justify-between gap-3 shrink-0">
              <span className="text-[11px] text-[#64645E] truncate">
                {versoPlate.lead}
              </span>
              <span className="font-mono-tabular text-[11px] text-[#64645E] shrink-0 whitespace-nowrap">
                {versoPlate.metaRight}
              </span>
            </div>
          </div>
        ) : (
          /* End of volume Verso (above Back Cover Colophon Summary) */
          <div className="flex-1 px-5 py-4 sm:px-7 sm:py-5 flex flex-col justify-between min-h-0">
            <div className="flex items-center justify-between text-xs text-[#64645E] pb-2 border-b border-[#E5E4DE]">
              <span className="font-mono-tabular">卷 {volumeNumber}</span>
              <span className="font-mono-tabular">{totalLeaves} / {totalLeaves}</span>
            </div>

            <div className="my-auto">
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#141413]">
                本卷图解已通览
              </h2>
              <p className="text-xs text-[#575751] mt-1.5">
                可重温首图细节，或切换至下一学习图谱分卷。
              </p>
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
                回到本卷第 1 图
              </button>
              <span className="font-mono-tabular text-[11px] text-[#64645E]">
                共 {totalLeaves} 幅图版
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
