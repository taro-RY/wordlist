import React from 'react';
import { ComparisonCardPayload } from '../../types/knowledge';

interface ComparisonCardProps {
  payload: ComparisonCardPayload;
}

export const ComparisonCard: React.FC<ComparisonCardProps> = ({ payload }) => {
  return (
    <div className="space-y-4">
      <div className="overflow-x-auto rounded-2xl border-2 border-[#2b2926]/20 dark:border-[#524c44]">
        <table className="w-full text-left border-collapse text-xs sm:text-sm">
          <thead>
            <tr className="bg-[#fffef2] dark:bg-[#1d1b18] border-b border-[#2b2926]/20 dark:border-white/15">
              <th className="py-2.5 px-3.5 font-semibold text-[#5c5852] dark:text-[#b5afa4] w-[26%]">
                对比维度
              </th>
              {payload.items.map((item, idx) => (
                <th
                  key={idx}
                  className="py-2.5 px-3.5 font-semibold text-[#2b2926] dark:text-[#f5f2e8]"
                >
                  {item}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-[#2b2926]/10 dark:divide-white/10">
            {payload.rows.map((row, rIdx) => (
              <tr key={rIdx} className="bg-[#ffffff] dark:bg-[#24211d]">
                <td className="py-2.5 px-3.5 font-medium text-[#b45309] dark:text-[#fbbf24] align-top">
                  {row.dimension}
                </td>
                {row.values.map((val, vIdx) => (
                  <td
                    key={vIdx}
                    className="py-2.5 px-3.5 text-[#2b2926] dark:text-[#f5f2e8] leading-relaxed align-top"
                  >
                    {val}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {payload.summary && (
        <div className="pt-2">
          <p className="text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4] mb-1">
            一句话总结
          </p>
          <p className="text-sm text-[#4b4741] dark:text-[#d5cfc4] leading-relaxed">
            {payload.summary}
          </p>
        </div>
      )}
    </div>
  );
};
