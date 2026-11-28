import React from 'react';
import { FormulaCardPayload } from '../../types/knowledge';
import { LatexFormula, MathText } from '../../utils/mathRender';

interface FormulaCardProps {
  payload: FormulaCardPayload;
}

export const FormulaCard: React.FC<FormulaCardProps> = ({ payload }) => {
  return (
    <div className="space-y-5">
      {/* Main LaTeX Formula Display Stage */}
      <div className="rounded-2xl border-2 border-[#2b2926]/20 dark:border-white/15 bg-[#fffef2] dark:bg-[#1d1b18] px-5 py-6 text-center overflow-x-auto text-[#2b2926] dark:text-[#f5f2e8]">
        <LatexFormula latex={payload.formulaLatex} displayMode />
      </div>

      {payload.conditions && (
        <div>
          <p className="text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4] mb-1">
            适用条件与前提
          </p>
          <p className="text-sm text-[#2b2926] dark:text-[#f5f2e8] leading-relaxed">
            <MathText text={payload.conditions} />
          </p>
        </div>
      )}

      {payload.variables && payload.variables.length > 0 && (
        <div className="pt-3 border-t border-dashed border-[#2b2926]/15 dark:border-white/15">
          <p className="text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4] mb-2">
            符号与参数说明
          </p>
          <dl className="space-y-2">
            {payload.variables.map((v, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row sm:items-baseline gap-1 sm:gap-3 text-sm"
              >
                <dt className="font-mono text-xs text-[#b45309] dark:text-[#fbbf24] min-w-[96px] shrink-0">
                  <LatexFormula latex={v.symbol} displayMode={false} />
                </dt>
                <dd className="text-[#4b4741] dark:text-[#d5cfc4] leading-relaxed">
                  {v.meaning}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      )}

      {payload.derivation && (
        <div className="pt-3 border-t border-dashed border-[#2b2926]/15 dark:border-white/15">
          <p className="text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4] mb-1">
            推导提示与易错点
          </p>
          <p className="text-xs sm:text-sm text-[#5c5852] dark:text-[#b5afa4] leading-relaxed">
            <MathText text={payload.derivation} />
          </p>
        </div>
      )}
    </div>
  );
};
