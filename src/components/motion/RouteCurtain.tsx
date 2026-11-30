import React from 'react';

interface RouteCurtainProps {
  transitionKey: number;
  label: string;
  tone: 'editorial' | 'archival';
}

export const RouteCurtain: React.FC<RouteCurtainProps> = ({
  transitionKey,
  label,
  tone,
}) => {
  if (transitionKey === 0) return null;

  const isEditorial = tone === 'editorial';

  return (
    <div
      key={transitionKey}
      data-testid="route-curtain"
      aria-hidden="true"
      className={`fixed inset-0 z-[90] pointer-events-none animate-route-curtain flex items-center justify-center ${
        isEditorial
          ? 'bg-[#22201d] text-[#fffef2] border-y-2 border-[#f59e0b]'
          : 'bg-[#F4F4F1] text-[#141413] border-y-2 border-[#1E3A8A]'
      }`}
    >
      <div className="text-center px-6">
        <span
          className={`font-hand text-3xl sm:text-4xl block leading-none ${
            isEditorial ? 'text-[#f59e0b]' : 'text-[#1E3A8A]'
          }`}
        >
          Folio.
        </span>
        <span className="mt-2.5 block font-mono-tabular text-xs tracking-[0.2em] uppercase opacity-75">
          {label}
        </span>
      </div>
    </div>
  );
};
