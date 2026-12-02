import React from 'react';
import { Menu, Search, Settings } from 'lucide-react';
import { KnowledgeRoute, ThemeMode } from '../../types/knowledge';
import { ThemeSwitcher } from './ThemeSwitcher';

interface HeaderProps {
  theme: ThemeMode;
  onNavigate: (route: KnowledgeRoute) => void;
  onOpenSearch: () => void;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  onToggleMobileNav: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  theme,
  onNavigate,
  onOpenSearch,
  onToggleTheme,
  onOpenSettings,
  onToggleMobileNav,
}) => {
  return (
    <header className="lg:hidden h-14 w-full bg-[#f4efe2] dark:bg-[#12110f] text-[#2b2926] dark:text-[#fffef2] border-b-2 border-[#2b2926]/85 dark:border-[#4a453e] px-4 flex items-center justify-between gap-3 shrink-0 z-30">
      <div className="flex items-center gap-2.5 shrink-0">
        <button
          type="button"
          onClick={onToggleMobileNav}
          aria-label="打开学科导航菜单"
          className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-full border border-[#2b2926]/20 dark:border-white/20 bg-[#fffef2]/70 dark:bg-transparent text-[#2b2926] dark:text-[#fffef2] hover:border-[#b45309] dark:hover:border-[#f59e0b] hover:text-[#b45309] dark:hover:text-[#f59e0b] cursor-pointer"
        >
          <Menu className="w-4 h-4" aria-hidden="true" />
        </button>

        <button
          type="button"
          onClick={() => onNavigate({ view: 'dashboard' })}
          className="font-hand text-3xl leading-none text-[#b45309] dark:text-[#f59e0b] whitespace-nowrap shrink-0 cursor-pointer"
        >
          Folio.
        </button>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenSearch}
          aria-label="全局搜索"
          className="min-h-[38px] px-3 py-1.5 inline-flex items-center gap-1.5 text-xs font-medium rounded-full border border-[#2b2926]/20 dark:border-white/20 bg-[#fffef2]/70 dark:bg-transparent text-[#2b2926] dark:text-[#fffef2] hover:border-[#b45309] dark:hover:border-[#f59e0b] hover:text-[#b45309] dark:hover:text-[#f59e0b] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Search className="w-3.5 h-3.5" aria-hidden="true" />
          <span>搜索</span>
        </button>

        <ThemeSwitcher theme={theme} onToggle={onToggleTheme} variant="topbar" />

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="设置"
          title="偏好设置"
          className="min-h-[38px] min-w-[38px] inline-flex items-center justify-center rounded-full border border-[#2b2926]/20 dark:border-white/20 bg-[#fffef2]/70 dark:bg-transparent text-[#2b2926] dark:text-[#fffef2] hover:border-[#b45309] dark:hover:border-[#f59e0b] hover:text-[#b45309] dark:hover:text-[#f59e0b] transition-colors shrink-0 cursor-pointer"
        >
          <Settings className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </header>
  );
};
