import React from 'react';

export type TokenKind =
  | 'plain'
  | 'keyword'
  | 'string'
  | 'comment'
  | 'number'
  | 'type';

export interface CodeToken {
  kind: TokenKind;
  text: string;
}

const KEYWORDS = new Set([
  'const',
  'let',
  'var',
  'function',
  'return',
  'if',
  'else',
  'for',
  'while',
  'typedef',
  'struct',
  'void',
  'int',
  'char',
  'bool',
  'true',
  'false',
  'null',
  'nullptr',
  'async',
  'await',
  'import',
  'export',
  'from',
  'extends',
  'new',
  'sizeof',
  'def',
  'class',
  'in',
]);

const TYPES = new Set([
  'Promise',
  'ReturnType',
  'Parameters',
  'LNode',
  'LinkList',
  'BiTree',
  'queue',
  'string',
  'number',
  'boolean',
  'unknown',
  'console',
  'setTimeout',
  'clearTimeout',
  'malloc',
]);

export function tokenizeCodeLine(line: string): CodeToken[] {
  const tokens: CodeToken[] = [];
  const pattern =
    /(\/\/.*$|#.*$|'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\b\d+(?:\.\d+)?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null = null;

  while ((match = pattern.exec(line)) !== null) {
    if (match.index > lastIndex) {
      tokens.push({ kind: 'plain', text: line.slice(lastIndex, match.index) });
    }
    const word = match[0];
    let kind: TokenKind = 'plain';
    if (word.startsWith('//') || word.startsWith('#')) {
      kind = 'comment';
    } else if (
      word.startsWith("'") ||
      word.startsWith('"') ||
      word.startsWith('`')
    ) {
      kind = 'string';
    } else if (/^\d/.test(word)) {
      kind = 'number';
    } else if (KEYWORDS.has(word)) {
      kind = 'keyword';
    } else if (TYPES.has(word)) {
      kind = 'type';
    }
    tokens.push({ kind, text: word });
    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < line.length) {
    tokens.push({ kind: 'plain', text: line.slice(lastIndex) });
  }

  return tokens;
}

const TOKEN_CLASSES: Record<TokenKind, string> = {
  plain: 'text-[#1E293B] dark:text-[#E2E8F0]',
  keyword: 'text-[#1E3A8A] dark:text-[#93C5FD] font-medium',
  string: 'text-[#0F766E] dark:text-[#5EEAD4]',
  comment: 'text-[#78716C] dark:text-[#8B949E] italic',
  number: 'text-[#B45309] dark:text-[#FCD34D]',
  type: 'text-[#6D28D9] dark:text-[#C4B5FD]',
};

interface HighlightedCodeProps {
  code: string;
}

export const HighlightedCode: React.FC<HighlightedCodeProps> = ({ code }) => {
  const lines = React.useMemo(() => code.split('\n'), [code]);

  return (
    <pre className="overflow-x-auto text-[13px] leading-relaxed font-mono-tabular [font-variant-ligatures:none] py-3.5 px-4 m-0">
      <code>
        {lines.map((line, lineIdx) => {
          const tokens = tokenizeCodeLine(line);
          return (
            <div key={lineIdx} className="table-row">
              <span
                aria-hidden="true"
                className="table-cell select-none pr-4 text-right text-[11px] text-[#9A9A92] dark:text-[#6E7681]"
              >
                {lineIdx + 1}
              </span>
              <span className="table-cell whitespace-pre">
                {tokens.length === 0 ? (
                  '\u00A0'
                ) : (
                  tokens.map((tok, tokIdx) => (
                    <span key={tokIdx} className={TOKEN_CLASSES[tok.kind]}>
                      {tok.text}
                    </span>
                  ))
                )}
              </span>
            </div>
          );
        })}
      </code>
    </pre>
  );
};
