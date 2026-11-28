import React, { useState } from 'react';
import { PlateSpec } from '../data/plates';
import { ArchitecturalDiagram } from './ArchitecturalDiagram';

export interface LeafElementHandles {
  wrapper: HTMLDivElement | null;
  rectoHighlight: HTMLDivElement | null;
  rectoShade: HTMLDivElement | null;
  versoShade: HTMLDivElement | null;
  underlayShadow: HTMLDivElement | null;
}

interface BookLeafProps {
  plate: PlateSpec;
  index: number;
  totalLeaves: number;
  registerHandles: (index: number, handles: LeafElementHandles) => void;
}

export const BookLeaf: React.FC<BookLeafProps> = ({
  plate,
  index,
  totalLeaves,
  registerHandles,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const handlesRef = React.useRef<LeafElementHandles>({
    wrapper: null,
    rectoHighlight: null,
    rectoShade: null,
    versoShade: null,
    underlayShadow: null,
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
      {/* RECTO (Front face: visible when resting on lower stack, 0° -> 88°) */}
      <div className="absolute inset-0 backface-hidden bg-[#FFFFFF] border border-[#DEDED8] rounded-b-xl rounded-t-none shadow-[0_8px_24px_-12px_rgba(20,20,19,0.18)] overflow-hidden flex flex-col">
        {/* Subtle spine crease line right at the top fixed hinge */}
        <div className="h-[3px] w-full bg-gradient-to-b from-[#141413]/10 to-transparent shrink-0" />

        <div className="flex-1 p-4 sm:p-5 flex flex-col sm:grid sm:grid-cols-12 gap-3.5 sm:gap-5 min-h-0">
          {/* Plate Media Frame */}
          <div className="sm:col-span-7 h-[126px] sm:h-full w-full overflow-hidden rounded-md bg-[#EAE9E4] relative shrink-0">
            {plate.imageUrl && !imgFailed ? (
              <img
                src={plate.imageUrl}
                alt={`${plate.title} — ${plate.location}`}
                referrerPolicy="no-referrer"
                draggable={false}
                onError={() => setImgFailed(true)}
                className="w-full h-full object-cover select-none pointer-events-none"
              />
            ) : plate.diagramType ? (
              <ArchitecturalDiagram type={plate.diagramType} />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-[#EAE9E4]">
                <span className="font-mono-tabular text-xs text-[#64645E]">
                  Plate {plate.number}
                </span>
                <span className="font-display text-lg text-[#141413] mt-1">
                  {plate.title}
                </span>
              </div>
            )}
          </div>

          {/* Plate Editorial Typography */}
          <div className="sm:col-span-5 flex flex-col justify-between min-h-0">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#64645E]">
                <span className="font-mono-tabular font-medium text-[#1E3A8A]">
                  Plate {plate.number}
                </span>
                <span aria-hidden="true">·</span>
                <span>{plate.chapter}</span>
              </div>

              <h2 className="font-display text-lg sm:text-[24px] leading-[1.14] font-semibold text-[#141413] mt-1 sm:mt-1.5 text-balance">
                {plate.title}
              </h2>

              <p className="text-[12px] sm:text-[13px] leading-[1.48] text-[#4A4A45] mt-1.5 sm:mt-2">
                {plate.lead}
              </p>
            </div>

            <div className="pt-2.5 mt-2 border-t border-[#ECECE7] flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[11px] sm:text-xs text-[#64645E]">
              <span>{plate.location}</span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">{plate.year}</span>
              <span aria-hidden="true" className="hidden sm:inline">
                ·
              </span>
              <span className="hidden sm:inline truncate">{plate.material}</span>
            </div>
          </div>
        </div>

        {/* Dynamic page-turn lighting & cast shadow overlays (mutated directly by physics loop) */}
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

      {/* VERSO (Back face: visible when flipped UP over the spine, 88° -> 176°) */}
      <div
        style={{ transform: 'rotateX(180deg)' }}
        className="absolute inset-0 backface-hidden bg-[#FAF9F5] border border-[#DEDED8] rounded-t-xl rounded-b-none shadow-[0_-6px_22px_-12px_rgba(20,20,19,0.14)] overflow-hidden flex flex-col justify-between"
      >
        <div className="flex-1 p-4 sm:p-6 flex flex-col justify-between min-h-0">
          <div>
            <div className="flex items-center justify-between gap-4 text-xs text-[#64645E] pb-2 border-b border-[#E5E4DE]">
              <div className="flex items-center gap-2 min-w-0">
                <span className="font-mono-tabular text-[#1E3A8A] font-medium shrink-0">
                  Verso {plate.number}
                </span>
                <span aria-hidden="true">·</span>
                <span className="truncate">{plate.versoHeading}</span>
              </div>
              <span className="font-mono-tabular hidden sm:inline shrink-0">
                {plate.dimensions}
              </span>
            </div>

            <blockquote className="font-display italic text-[16px] sm:text-xl leading-snug text-[#141413] mt-2.5 sm:mt-3.5">
              “{plate.versoQuote}”
            </blockquote>

            <p className="text-[11.5px] sm:text-[13px] leading-[1.48] text-[#4A4A45] mt-1.5 sm:mt-2.5">
              {plate.versoNotes}
            </p>
          </div>

          <dl className="grid grid-cols-2 gap-x-6 gap-y-2 pt-3 border-t border-[#E5E4DE]">
            {plate.versoSpecs.map((spec) => (
              <div key={spec.label} className="min-w-0">
                <dt className="text-[10px] sm:text-[11px] text-[#64645E] truncate">
                  {spec.label}
                </dt>
                <dd className="font-mono-tabular text-[11px] sm:text-xs font-medium text-[#141413] truncate">
                  {spec.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Spine crease shadow right along the bottom edge (which meets the fixed top hinge) */}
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
