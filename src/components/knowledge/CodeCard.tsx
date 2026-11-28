import React, { useState } from 'react';
import { Check, Copy } from 'lucide-react';
import { CodeCardPayload } from '../../types/knowledge';
import { HighlightedCode } from '../../utils/codeHighlight';

interface CodeCardProps {
  payload: CodeCardPayload;
}

const LANG_LABEL: Record<CodeCardPayload['language'], string> = {
  typescript: 'TypeScript',
  javascript: 'JavaScript',
  c: 'C',
  cpp: 'C++',
  python: 'Python',
};

export const CodeCard: React.FC<CodeCardProps> = ({ payload }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(payload.code);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    }
  };

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border-2 border-[#2b2926]/25 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#141311] overflow-hidden">
        <div className="px-4 py-2.5 border-b border-[#2b2926]/15 dark:border-white/15 flex items-center justify-between gap-3 bg-[#f7f4e4] dark:bg-[#1d1b18]">
          <span className="font-mono text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4]">
            {LANG_LABEL[payload.language]}
          </span>

          <button
            type="button"
            onClick={handleCopy}
            className="inline-flex items-center gap-1.5 px-3 py-1 text-xs font-semibold rounded-full border border-[#2b2926]/30 dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] text-[#2b2926] dark:text-[#f5f2e8] hover:border-[#b45309] dark:hover:border-[#fbbf24] transition-colors cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#0f766e] dark:text-[#2dd4bf]" aria-hidden="true" />
                <span>已复制</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>复制代码</span>
              </>
            )}
          </button>
        </div>

        <HighlightedCode code={payload.code} />
      </div>

      {payload.complexity && (
        <p className="font-mono-tabular text-xs font-medium text-[#b45309] dark:text-[#fbbf24]">
          复杂度与特征 · {payload.complexity}
        </p>
      )}

      {payload.keyPoints.length > 0 && (
        <div className="pt-3 border-t border-dashed border-[#2b2926]/15 dark:border-white/15">
          <p className="text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4] mb-2">
            关键解析
          </p>
          <ul className="space-y-1.5 text-sm text-[#4b4741] dark:text-[#d5cfc4] list-disc pl-4">
            {payload.keyPoints.map((point, idx) => (
              <li key={idx} className="leading-relaxed">
                {point}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};
