import React, { useEffect, useRef } from 'react';
import { Plus, Search, Settings, X } from 'lucide-react';
import { SUBJECTS } from '../../data/knowledgeMockData';
import { KnowledgeRoute, ThemeMode } from '../../types/knowledge';
import { Header } from './Header';
import { ThemeSwitcher } from './ThemeSwitcher';

interface AppLayoutProps {
  route: KnowledgeRoute;
  theme: ThemeMode;
  favoritesCount: number;
  recentCount: number;
  mobileNavOpen: boolean;
  onCloseMobileNav: () => void;
  onToggleMobileNav: () => void;
  onNavigate: (route: KnowledgeRoute) => void;
  onOpenSearch: () => void;
  onToggleTheme: () => void;
  onOpenSettings: () => void;
  onOpenNewCard: () => void;
  children: React.ReactNode;
}

export const AppLayout: React.FC<AppLayoutProps> = ({
  route,
  theme,
  favoritesCount,
  recentCount,
  mobileNavOpen,
  onCloseMobileNav,
  onToggleMobileNav,
  onNavigate,
  onOpenSearch,
  onToggleTheme,
  onOpenSettings,
  onOpenNewCard,
  children,
}) => {
  const mainScrollRef = useRef<HTMLElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const scroller = mainScrollRef.current;
    const bar = progressBarRef.current;
    if (!scroller || !bar) return;

    const updateProgress = () => {
      const maxScroll = scroller.scrollHeight - scroller.clientHeight;
      const ratio = maxScroll > 4 ? Math.min(1, Math.max(0, scroller.scrollTop / maxScroll)) : 0;
      bar.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    updateProgress();
    scroller.addEventListener('scroll', updateProgress, { passive: true });
    window.addEventListener('resize', updateProgress, { passive: true });
    return () => {
      scroller.removeEventListener('scroll', updateProgress);
      window.removeEventListener('resize', updateProgress);
    };
  }, [route]);

  const isAllScope =
    route.view === 'collection' && route.scope.kind === 'all';
  const isFavScope =
    route.view === 'collection' && route.scope.kind === 'favorites';
  const isRecentScope =
    route.view === 'collection' && route.scope.kind === 'recent';

  const coreSubjects = SUBJECTS.filter((s) => s.category === 'core');
  const otherSubjects = SUBJECTS.filter((s) => s.category === 'other');

  const renderSubjectButton = (subject: (typeof SUBJECTS)[number]) => {
    const isActive =
      (route.view === 'subject' && route.subjectId === subject.id) ||
      ((route.view === 'collection' || route.view === 'study') &&
        'subjectId' in route.scope &&
        route.scope.subjectId === subject.id);
    return (
      <button
        key={subject.id}
        type="button"
        onClick={() => {
          onNavigate({ view: 'subject', subjectId: subject.id });
          onCloseMobileNav();
        }}
        className={`w-full py-1.5 text-left text-xs font-medium flex items-center justify-between gap-2 transition-colors cursor-pointer ${
          isActive
            ? 'text-[#f59e0b]'
            : 'text-[#fffef2]/75 hover:text-[#fffef2]'
        }`}
      >
        <span className="truncate">{subject.name}</span>
        {isActive ? (
          <span aria-hidden="true" className="shrink-0">
            →
          </span>
        ) : subject.shortName ? (
          <span className="text-[10px] font-mono text-[#fffef2]/40 shrink-0">
            {subject.shortName}
          </span>
        ) : null}
      </button>
    );
  };

  const sidebarContent = (
    <div className="flex flex-col h-full justify-between py-5 px-6 lg:py-6 lg:px-7">
      <div>
        <button
          type="button"
          onClick={() => {
            onNavigate({ view: 'dashboard' });
            onCloseMobileNav();
          }}
          className="font-hand text-[2.35rem] leading-none text-[#f59e0b] hover:opacity-90 transition-opacity cursor-pointer block text-left mb-5"
        >
          Folio.
        </button>

        <nav aria-label="知识库主导航" className="divide-y divide-white/10">
          <button
            type="button"
            onClick={() => {
              onNavigate({ view: 'dashboard' });
              onCloseMobileNav();
            }}
            className={`w-full py-2.5 text-[15px] font-medium flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap ${
              route.view === 'dashboard'
                ? 'text-[#f59e0b]'
                : 'text-[#fffef2] hover:text-[#f59e0b]'
            }`}
          >
            <span>概览</span>
            {route.view === 'dashboard' && (
              <span className="text-xs font-mono" aria-hidden="true">
                →
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              onNavigate({ view: 'collection', scope: { kind: 'all' } });
              onCloseMobileNav();
            }}
            className={`w-full py-2.5 text-[15px] font-medium flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap ${
              isAllScope
                ? 'text-[#f59e0b]'
                : 'text-[#fffef2] hover:text-[#f59e0b]'
            }`}
          >
            <span>知识库</span>
            {isAllScope && (
              <span className="text-xs font-mono" aria-hidden="true">
                →
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              onNavigate({ view: 'collection', scope: { kind: 'favorites' } });
              onCloseMobileNav();
            }}
            className={`w-full py-2.5 text-[15px] font-medium flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap ${
              isFavScope
                ? 'text-[#f59e0b]'
                : 'text-[#fffef2] hover:text-[#f59e0b]'
            }`}
          >
            <span>收藏夹</span>
            <span className="font-mono-tabular text-sm opacity-80">
              ({favoritesCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onNavigate({ view: 'collection', scope: { kind: 'recent' } });
              onCloseMobileNav();
            }}
            className={`w-full py-2.5 text-[15px] font-medium flex items-center justify-between transition-colors cursor-pointer whitespace-nowrap ${
              isRecentScope
                ? 'text-[#f59e0b]'
                : 'text-[#fffef2] hover:text-[#f59e0b]'
            }`}
          >
            <span>最近浏览</span>
            <span className="font-mono-tabular text-sm opacity-80">
              ({recentCount})
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              onNavigate({ view: 'english-folio' });
              onCloseMobileNav();
            }}
            className="w-full py-2.5 text-[15px] font-medium flex items-center justify-between text-[#f59e0b] hover:text-[#fbbf24] transition-colors cursor-pointer whitespace-nowrap"
          >
            <span>英语 3D</span>
            <span className="text-xs font-mono opacity-80">211 词</span>
          </button>
        </nav>

        {/* Quiet Subject Bookshelf Quick Jump: 11408 Core & Other */}
        <div className="mt-4 pt-4 border-t border-white/10 space-y-3.5">
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#f59e0b]/85 mb-1.5">
              11408 考研科目
            </p>
            <div className="space-y-0.5">
              {coreSubjects.map(renderSubjectButton)}
            </div>
          </div>

          <div className="pt-3 border-t border-white/10">
            <p className="text-[11px] uppercase tracking-[0.14em] text-[#fffef2]/45 mb-1.5">
              其他拓展
            </p>
            <div className="space-y-0.5">
              {otherSubjects.map(renderSubjectButton)}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Functional Controls (Search, Theme, Settings) */}
      <div className="mt-5 pt-4 border-t border-white/10 space-y-2.5">
        <div className="flex items-center gap-2 flex-wrap">
          <ThemeSwitcher
            theme={theme}
            onToggle={onToggleTheme}
            variant="sidebar"
          />

          <button
            type="button"
            onClick={() => {
              onOpenSettings();
              onCloseMobileNav();
            }}
            className="min-h-[36px] px-3 py-1.5 inline-flex items-center gap-1.5 text-xs font-medium rounded-full border border-white/20 text-[#fffef2]/90 hover:border-[#f59e0b] hover:text-[#f59e0b] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Settings className="w-3.5 h-3.5" aria-hidden="true" />
            <span>设置</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenSearch();
              onCloseMobileNav();
            }}
            aria-label="搜索档案"
            title="搜索档案 (⌘K)"
            className="min-h-[36px] min-w-[36px] inline-flex items-center justify-center rounded-full border border-white/20 text-[#fffef2]/90 hover:border-[#f59e0b] hover:text-[#f59e0b] transition-colors shrink-0 cursor-pointer"
          >
            <Search className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

        <p className="text-[11px] text-[#fffef2]/45">Knowledge Folio · 11408</p>
      </div>
    </div>
  );

  return (
    <div className="min-h-[100dvh] lg:h-[100dvh] lg:overflow-hidden w-full bg-[#fffef2] dark:bg-[#141311] text-[#2b2926] dark:text-[#f5f2e8] sm:p-2.5 lg:p-4 2xl:p-5">
      <div className="max-w-[1780px] mx-auto w-full min-h-[100dvh] sm:min-h-[calc(100dvh-1.25rem)] lg:h-full lg:min-h-0 lg:overflow-hidden bg-[#ffffff] dark:bg-[#1d1b18] sm:border-[3px] border-[#2b2926] dark:border-[#4a453e] sm:shadow-[12px_12px_0_#2b2926] dark:sm:shadow-[12px_12px_0_#070706] grid grid-cols-1 lg:grid-cols-[264px_1fr] xl:grid-cols-[276px_1fr] relative">
        {/* Desktop Dark Ink Sidebar — locked in place, zero scroll wobble */}
        <aside
          aria-label="Folio 主导航栏"
          className="hidden lg:flex lg:flex-col lg:h-full lg:min-h-0 lg:overflow-y-auto bg-[#2b2926] dark:bg-[#12110f] text-[#fffef2] border-r-[3px] border-[#2b2926] dark:border-[#4a453e]"
        >
          {sidebarContent}
        </aside>

        {/* Mobile/Tablet Slide-Over Drawer */}
        {mobileNavOpen && (
          <div
            className="fixed inset-0 z-50 lg:hidden flex"
            role="dialog"
            aria-modal="true"
            aria-label="移动端导航"
          >
            <div
              className="fixed inset-0 bg-[#2b2926]/55 dark:bg-black/70"
              onClick={onCloseMobileNav}
            />
            <aside className="relative w-72 max-w-[84vw] h-full bg-[#2b2926] dark:bg-[#12110f] text-[#fffef2] border-r-2 border-[#4a453e] z-10 overflow-y-auto">
              <button
                type="button"
                onClick={onCloseMobileNav}
                aria-label="关闭导航菜单"
                className="absolute top-6 right-5 p-2 rounded-full border border-white/20 text-[#fffef2] hover:border-[#f59e0b] hover:text-[#f59e0b] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
              {sidebarContent}
            </aside>
          </div>
        )}

        {/* Right Editorial Workspace — sole vertical scroll container on desktop */}
        <div className="flex flex-col min-w-0 min-h-0 lg:h-full relative">
          <div
            ref={progressBarRef}
            aria-hidden="true"
            style={{ transform: 'scaleX(0)' }}
            className="pointer-events-none hidden lg:block absolute top-0 left-0 right-0 h-[2px] bg-[#f59e0b] origin-left z-20 transition-transform duration-75"
          />
          <Header
            theme={theme}
            onNavigate={onNavigate}
            onOpenSearch={onOpenSearch}
            onToggleTheme={onToggleTheme}
            onOpenSettings={onOpenSettings}
            onToggleMobileNav={onToggleMobileNav}
          />

          <main
            ref={mainScrollRef}
            data-main-scroll
            className="flex-1 min-w-0 lg:overflow-y-auto overscroll-contain px-5 sm:px-8 lg:px-10 xl:px-12 py-6 sm:py-7 lg:py-8 relative"
          >
            {children}
          </main>
        </div>
      </div>

      {/* Floating Round New Card Button (Amber Editorial Accent) */}
      <button
        type="button"
        onClick={onOpenNewCard}
        title="新建知识卡片"
        aria-label="新建知识卡片"
        className="fixed bottom-6 right-6 sm:bottom-9 sm:right-9 z-40 w-14 h-14 rounded-full bg-[#f59e0b] text-[#ffffff] border-2 border-[#2b2926] dark:border-[#fffef2] shadow-[4px_4px_0_#2b2926] dark:shadow-[4px_4px_0_#000000] hover:scale-105 active:scale-95 transition-transform flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-[#f59e0b]"
      >
        <Plus className="w-6 h-6" strokeWidth={2.75} aria-hidden="true" />
      </button>
    </div>
  );
};
