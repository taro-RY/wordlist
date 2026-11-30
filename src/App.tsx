/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AgreeableMusicBar } from './components/AgreeableMusicBar';
import { EnglishWordlistModule } from './components/EnglishWordlistModule';
import { MusicProvider } from './components/MusicContext';
import {
  CurtainPhase,
  FolioOpeningCurtain,
} from './components/motion/FolioOpeningCurtain';
import { RouteCurtain } from './components/motion/RouteCurtain';
import { AppLayout } from './components/knowledge/AppLayout';
import { CollectionView } from './components/knowledge/CollectionView';
import { CustomCardModal } from './components/knowledge/CustomCardModal';
import { Dashboard } from './components/knowledge/Dashboard';
import { Flashcard } from './components/knowledge/Flashcard';
import { GlobalSearchModal } from './components/knowledge/SearchBar';
import { SettingsModal } from './components/knowledge/SettingsModal';
import { SubjectDetail } from './components/knowledge/SubjectDetail';
import {
  addCustomKnowledgeCard,
  applyThemeClass,
  createDefaultKnowledgeState,
  getAllCards,
  getCardsForScope,
  loadKnowledgeState,
  recordRecentCard,
  saveKnowledgeState,
  setCardMasteryStatus,
  toggleFavoriteCard,
} from './state/knowledgeStore';
import {
  CardMasteryStatus,
  KnowledgeCard,
  KnowledgeRoute,
  KnowledgeUserState,
} from './types/knowledge';

export default function App() {
  return (
    <MusicProvider>
      <AppContent />
    </MusicProvider>
  );
}

function AppContent() {
  const [userState, setUserState] = useState<KnowledgeUserState>(() =>
    loadKnowledgeState()
  );
  const [route, setRoute] = useState<KnowledgeRoute>({ view: 'dashboard' });
  const [collectionSearchQuery, setCollectionSearchQuery] = useState<string>('');
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [newCardSubjectId, setNewCardSubjectId] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
  const [introPlayKey, setIntroPlayKey] = useState<number>(0);
  const [curtainPhase, setCurtainPhase] = useState<CurtainPhase>('stamp');
  const [routeCurtain, setRouteCurtain] = useState<{
    key: number;
    label: string;
    tone: 'editorial' | 'archival';
  }>({ key: 0, label: '', tone: 'archival' });
  const routeTimerRef = useRef<number | null>(null);
  const routeClearRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (routeTimerRef.current !== null) window.clearTimeout(routeTimerRef.current);
      if (routeClearRef.current !== null) window.clearTimeout(routeClearRef.current);
    };
  }, []);

  // Sync theme to <html class="dark"> and persist LocalStorage state
  useEffect(() => {
    applyThemeClass(
      route.view === 'english-folio' ? 'light' : userState.theme
    );
  }, [route.view, userState.theme]);

  useEffect(() => {
    saveKnowledgeState(userState);
  }, [userState]);

  // Global Cmd/Ctrl + K search shortcut when inside Knowledge Folio
  useEffect(() => {
    if (route.view === 'english-folio') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [route.view]);

  const allCards = useMemo(() => getAllCards(userState), [userState]);

  const favoritesCount = useMemo(
    () => allCards.filter((c) => userState.favorites[c.id]).length,
    [allCards, userState.favorites]
  );

  const applyRouteImmediate = useCallback((nextRoute: KnowledgeRoute) => {
    if (nextRoute.view === 'study') {
      setUserState((prev) => recordRecentCard(prev, nextRoute.cardId));
    }
    if (nextRoute.view !== 'collection') {
      setCollectionSearchQuery('');
    }
    setRoute(nextRoute);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'auto' });
      document
        .querySelector('[data-main-scroll]')
        ?.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  const navigateTo = useCallback(
    (nextRoute: KnowledgeRoute) => {
      const crossingModules =
        (route.view === 'english-folio' && nextRoute.view !== 'english-folio') ||
        (route.view !== 'english-folio' && nextRoute.view === 'english-folio');

      const reducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia('(prefers-reduced-motion: reduce)').matches;

      if (!crossingModules || reducedMotion) {
        applyRouteImmediate(nextRoute);
        return;
      }

      if (routeTimerRef.current !== null) window.clearTimeout(routeTimerRef.current);
      if (routeClearRef.current !== null) window.clearTimeout(routeClearRef.current);

      const enteringEnglish = nextRoute.view === 'english-folio';
      setRouteCurtain((prev) => ({
        key: prev.key + 1,
        label: enteringEnglish ? 'Wordlist Folio · 211' : 'Knowledge Folio · 11408',
        tone: enteringEnglish ? 'archival' : 'editorial',
      }));

      routeTimerRef.current = window.setTimeout(() => {
        applyRouteImmediate(nextRoute);
        routeTimerRef.current = null;
      }, 210);

      routeClearRef.current = window.setTimeout(() => {
        setRouteCurtain((prev) => ({ ...prev, key: 0 }));
        routeClearRef.current = null;
      }, 540);
    },
    [applyRouteImmediate, route.view]
  );

  const handleToggleFavorite = useCallback((cardId: string) => {
    setUserState((prev) => toggleFavoriteCard(prev, cardId));
  }, []);

  const handleSetMastery = useCallback(
    (cardId: string, status: CardMasteryStatus) => {
      setUserState((prev) => setCardMasteryStatus(prev, cardId, status));
    },
    []
  );

  const handleCreateCustomCard = useCallback((card: KnowledgeCard) => {
    setUserState((prev) => {
      const withCard = addCustomKnowledgeCard(prev, card);
      return recordRecentCard(withCard, card.id);
    });
    setRoute({
      view: 'study',
      scope: { kind: 'subject', subjectId: card.subjectId },
      cardId: card.id,
    });
  }, []);

  return (
    <>
      {route.view === 'english-folio' ? (
        <>
          <EnglishWordlistModule
            onBackToKnowledge={() => navigateTo({ view: 'dashboard' })}
          />
          <RouteCurtain
            transitionKey={routeCurtain.key}
            label={routeCurtain.label}
            tone={routeCurtain.tone}
          />
        </>
      ) : (
        <>
          <AppLayout
        route={route}
        theme={userState.theme}
        favoritesCount={favoritesCount}
        recentCount={userState.recentIds.length}
        mobileNavOpen={mobileNavOpen}
        onCloseMobileNav={() => setMobileNavOpen(false)}
        onToggleMobileNav={() => setMobileNavOpen((o) => !o)}
        onNavigate={navigateTo}
        onOpenSearch={() => setIsSearchOpen(true)}
        onToggleTheme={() =>
          setUserState((prev) => ({
            ...prev,
            theme: prev.theme === 'dark' ? 'light' : 'dark',
          }))
        }
        onOpenSettings={() => setIsSettingsOpen(true)}
        onOpenNewCard={() => setNewCardSubjectId('custom')}
      >
        {route.view === 'dashboard' && (
          <Dashboard
            allCards={allCards}
            userState={userState}
            introReady={curtainPhase !== 'stamp'}
            onNavigate={navigateTo}
            onOpenNewCard={() => setNewCardSubjectId('custom')}
            onOpenSearch={() => setIsSearchOpen(true)}
          />
        )}

        {route.view === 'subject' && (
          <SubjectDetail
            subjectId={route.subjectId}
            allCards={allCards}
            userState={userState}
            onNavigate={navigateTo}
            onOpenNewCard={(subjectId) => setNewCardSubjectId(subjectId)}
          />
        )}

        {route.view === 'collection' && (
          <CollectionView
            scope={route.scope}
            initialQuery={collectionSearchQuery}
            allCards={allCards}
            userState={userState}
            onNavigate={navigateTo}
            onToggleFavorite={handleToggleFavorite}
          />
        )}

        {route.view === 'study' && (
          <Flashcard
            cards={getCardsForScope(allCards, userState, route.scope)}
            currentCardId={route.cardId}
            scope={route.scope}
            userState={userState}
            disabled={isSearchOpen || isSettingsOpen || newCardSubjectId !== null}
            onSelectCard={(cardId) =>
              navigateTo({ view: 'study', scope: route.scope, cardId })
            }
            onNavigate={navigateTo}
            onToggleFavorite={handleToggleFavorite}
            onSetMastery={handleSetMastery}
          />
        )}
      </AppLayout>

      <GlobalSearchModal
        isOpen={isSearchOpen}
        allCards={allCards}
        userState={userState}
        onSelectCard={(card) =>
          navigateTo({
            view: 'study',
            scope: { kind: 'subject', subjectId: card.subjectId },
            cardId: card.id,
          })
        }
        onSearchInAll={(query) => {
          setCollectionSearchQuery(query);
          setRoute({ view: 'collection', scope: { kind: 'all' } });
        }}
        onClose={() => setIsSearchOpen(false)}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        theme={userState.theme}
        settings={userState.settings}
        onChangeTheme={(theme) => setUserState((prev) => ({ ...prev, theme }))}
        onUpdateSettings={(settings) =>
          setUserState((prev) => ({ ...prev, settings }))
        }
        onResetProgress={() => {
          const fresh = createDefaultKnowledgeState();
          setUserState((prev) => ({
            ...fresh,
            theme: prev.theme,
            customCards: prev.customCards,
          }));
        }}
        onReplayIntro={() => {
          setIsSettingsOpen(false);
          setIntroPlayKey((k) => k + 1);
        }}
        onClose={() => setIsSettingsOpen(false)}
      />

      <CustomCardModal
        isOpen={newCardSubjectId !== null}
        defaultSubjectId={newCardSubjectId ?? 'custom'}
        onCreateCard={handleCreateCustomCard}
        onClose={() => setNewCardSubjectId(null)}
      />

      <FolioOpeningCurtain
        playKey={introPlayKey}
        onPhaseChange={setCurtainPhase}
      />

      <RouteCurtain
        transitionKey={routeCurtain.key}
        label={routeCurtain.label}
        tone={routeCurtain.tone}
      />
        </>
      )}

      <AgreeableMusicBar isWordlistView={route.view === 'english-folio'} />
    </>
  );
}
