import React from 'react';
import { ConceptCardPayload } from '../../types/knowledge';
import { MathText } from '../../utils/mathRender';

interface ConceptCardProps {
  payload: ConceptCardPayload;
}

export const ConceptCard: React.FC<ConceptCardProps> = ({ payload }) => {
  return (
    <div className="space-y-4">
      <div>
        <p className="text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4] mb-1">
          核心定义
        </p>
        <p className="text-sm sm:text-base font-medium text-[#2b2926] dark:text-[#f5f2e8] leading-relaxed">
          <MathText text={payload.definition} />
        </p>
      </div>

      <div className="pt-3 border-t border-dashed border-[#2b2926]/15 dark:border-white/15">
        <p className="text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4] mb-1">
          原理解析
        </p>
        <p className="text-sm text-[#4b4741] dark:text-[#d5cfc4] leading-relaxed">
          <MathText text={payload.mechanism} />
        </p>
      </div>

      {payload.example && (
        <div className="pt-3 border-t border-dashed border-[#2b2926]/15 dark:border-white/15">
          <p className="text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4] mb-1">
            应用示例
          </p>
          <p className="text-sm text-[#4b4741] dark:text-[#d5cfc4] leading-relaxed">
            <MathText text={payload.example} />
          </p>
        </div>
      )}

      {payload.pitfall && (
        <div className="pt-3 border-t border-dashed border-[#2b2926]/15 dark:border-white/15">
          <p className="text-xs font-semibold text-[#b45309] dark:text-[#fbbf24] mb-1">
            常见误区提醒
          </p>
          <p className="text-xs sm:text-sm text-[#5c5852] dark:text-[#b5afa4] leading-relaxed">
            {payload.pitfall}
          </p>
        </div>
      )}
    </div>
  );
};
