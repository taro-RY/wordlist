import React from 'react';
import { Moon, Sun } from 'lucide-react';
import { ThemeMode } from '../../types/knowledge';

interface ThemeSwitcherProps {
  theme: ThemeMode;
  onToggle: () => void;
  variant?: 'sidebar' | 'topbar';
}

export const ThemeSwitcher: React.FC<ThemeSwitcherProps> = ({
  theme,
  onToggle,
  variant = 'topbar',
}) => {
  const isDark = theme === 'dark';

  if (variant === 'sidebar') {
    return (
      <button
        type="button"
        onClick={onToggle}
        aria-label={isDark ? '切换到浅色模式' : '切换到深色模式'}
        title={isDark ? '切换到浅色模式' : '切换到深色模式'}
        className="min-h-[36px] px-3 py-1.5 inline-flex items-center gap-1.5 text-xs font-medium rounded-full border border-[#2b2926]/20 dark:border-white/20 bg-[#fffef2]/70 dark:bg-transparent text-[#2b2926] dark:text-[#fffef2]/90 hover:border-[#b45309] dark:hover:border-[#f59e0b] hover:text-[#b45309] dark:hover:text-[#f59e0b] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f59e0b]"
      >
        {isDark ? (
          <>
            <Sun className="w-3.5 h-3.5 text-[#fbbf24]" aria-hidden="true" />
            <span>浅色</span>
          </>
        ) : (
          <>
            <Moon className="w-3.5 h-3.5 text-[#b45309]" aria-hidden="true" />
            <span>深色</span>
          </>
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={onToggle}
      aria-label={isDark ? '切换到浅色模式' : '切换到深色模式'}
      title={isDark ? '切换到浅色模式' : '切换到深色模式'}
      className="min-h-[38px] px-2.5 py-1.5 inline-flex items-center gap-1.5 text-xs font-medium rounded-full border border-[#2b2926]/20 dark:border-white/20 bg-[#fffef2]/70 dark:bg-transparent text-[#2b2926] dark:text-[#fffef2] hover:border-[#b45309] dark:hover:border-[#f59e0b] hover:text-[#b45309] dark:hover:text-[#f59e0b] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f59e0b]"
    >
      {isDark ? (
        <Sun className="w-3.5 h-3.5 text-[#fbbf24]" aria-hidden="true" />
      ) : (
        <Moon className="w-3.5 h-3.5 text-[#b45309]" aria-hidden="true" />
      )}
    </button>
  );
};
