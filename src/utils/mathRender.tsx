import React from 'react';
import katex from 'katex';

export interface MathSegment {
  kind: 'text' | 'inline' | 'display';
  content: string;
}

/**
 * Splits prose containing $$...$$ display math or $...$ inline LaTeX into typed segments.
 */
export function parseMathSegments(input: string): MathSegment[] {
  if (!input) return [];
  const segments: MathSegment[] = [];
  const regex = /(\$\$[\s\S]+?\$\$|\$(?!\s)[^$\n]+?\$(?!\d))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null = null;

  while ((match = regex.exec(input)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        kind: 'text',
        content: input.slice(lastIndex, match.index),
      });
    }
    const token = match[0];
    if (token.startsWith('$$') && token.endsWith('$$')) {
      segments.push({
        kind: 'display',
        content: token.slice(2, -2).trim(),
      });
    } else {
      segments.push({
        kind: 'inline',
        content: token.slice(1, -1).trim(),
      });
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < input.length) {
    segments.push({
      kind: 'text',
      content: input.slice(lastIndex),
    });
  }

  return segments;
}

interface LatexFormulaProps {
  latex: string;
  displayMode?: boolean;
  className?: string;
}

export const LatexFormula: React.FC<LatexFormulaProps> = ({
  latex,
  displayMode = true,
  className = '',
}) => {
  const html = React.useMemo(() => {
    try {
      return katex.renderToString(latex, {
        displayMode,
        throwOnError: false,
        strict: false,
      });
    } catch {
      return null;
    }
  }, [displayMode, latex]);

  if (!html) {
    return (
      <code className={`font-mono text-sm ${className}`}>{latex}</code>
    );
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
};

interface MathTextProps {
  text: string;
  className?: string;
}

export const MathText: React.FC<MathTextProps> = ({ text, className = '' }) => {
  const segments = React.useMemo(() => parseMathSegments(text), [text]);

  return (
    <span className={className}>
      {segments.map((seg, idx) => {
        if (seg.kind === 'text') {
          return <React.Fragment key={idx}>{seg.content}</React.Fragment>;
        }
        return (
          <LatexFormula
            key={idx}
            latex={seg.content}
            displayMode={seg.kind === 'display'}
            className={seg.kind === 'display' ? 'block my-2' : 'inline-block align-middle mx-0.5'}
          />
        );
      })}
    </span>
  );
};
