/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
import { EnglishReadingView } from './components/knowledge/EnglishReadingView';
import { Flashcard } from './components/knowledge/Flashcard';
import { QuizWorkbench } from './components/knowledge/QuizWorkbench';
import { GlobalSearchModal } from './components/knowledge/SearchBar';
import { SettingsModal } from './components/knowledge/SettingsModal';
import { SubjectDetail } from './components/knowledge/SubjectDetail';
import { SystemWorkspace } from './components/knowledge/SystemWorkspace';
import { WrongbookView } from './components/knowledge/WrongbookView';
import { WORDLIST_CARDS } from './data/wordlist';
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
  createDefaultPracticeState,
  getUnresolvedWrongCount,
  loadPracticeState,
  savePracticeState,
  setReadingFontSize,
} from './state/practiceStore';
import {
  CardMasteryStatus,
  KnowledgeCard,
  KnowledgeRoute,
  KnowledgeUserState,
} from './types/knowledge';
import { PracticeUserState } from './types/practice';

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
  const [practiceState, setPracticeState] = useState<PracticeUserState>(() =>
    loadPracticeState()
  );
  const [route, setRoute] = useState<KnowledgeRoute>({ view: 'dashboard' });
  const [collectionSearchQuery, setCollectionSearchQuery] = useState<string>('');
  const [isSearchOpen, setIsSearchOpen] = useState<boolean>(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [newCardSubjectId, setNewCardSubjectId] = useState<string | null>(null);
  const [mobileNavOpen, setMobileNavOpen] = useState<boolean>(false);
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

  useEffect(() => {
    savePracticeState(practiceState);
  }, [practiceState]);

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

  const unresolvedWrongCount = useMemo(
    () => getUnresolvedWrongCount(practiceState),
    [practiceState]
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
        label: enteringEnglish
          ? `Wordlist Folio · ${WORDLIST_CARDS.length}`
          : 'Knowledge Folio',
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
            onOpenSettings={() => setIsSettingsOpen(true)}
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
        unresolvedWrongCount={unresolvedWrongCount}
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
        onOpenNewCard={() => {
          if (route.view === 'subject') {
            setNewCardSubjectId(route.subjectId);
          } else if (route.view === 'system') {
            setNewCardSubjectId(
              route.systemId === 'gongkao'
                ? 'gongkao-xingce'
                : route.systemId === '11408'
                  ? 'math-1'
                  : 'custom'
            );
          } else if (
            route.view === 'practice-quiz' ||
            route.view === 'wrongbook' ||
            route.view === 'english-reading'
          ) {
            setNewCardSubjectId(
              route.view === 'english-reading'
                ? 'english-1'
                : route.subjectId || 'math-1'
            );
          } else {
            setNewCardSubjectId('custom');
          }
        }}
      >
        {route.view === 'dashboard' && (
          <Dashboard
            allCards={allCards}
            userState={userState}
            introReady={curtainPhase !== 'stamp'}
            onNavigate={navigateTo}
            onOpenSearch={() => setIsSearchOpen(true)}
          />
        )}

        {route.view === 'system' && (
          <SystemWorkspace
            systemId={route.systemId}
            allCards={allCards}
            userState={userState}
            unresolvedWrongCount={unresolvedWrongCount}
            onNavigate={navigateTo}
            onOpenNewCard={(subjectId) => setNewCardSubjectId(subjectId)}
            onOpenSearch={() => setIsSearchOpen(true)}
          />
        )}

        {route.view === 'subject' && (
          <SubjectDetail
            subjectId={route.subjectId}
            allCards={allCards}
            userState={userState}
            unresolvedWrongCount={unresolvedWrongCount}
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
            readingFontSize={practiceState.readingFontSize}
            disabled={isSearchOpen || isSettingsOpen || newCardSubjectId !== null}
            onSelectCard={(cardId) =>
              navigateTo({ view: 'study', scope: route.scope, cardId })
            }
            onNavigate={navigateTo}
            onToggleFavorite={handleToggleFavorite}
            onSetMastery={handleSetMastery}
          />
        )}

        {route.view === 'practice-quiz' && (
          <QuizWorkbench
            initialSubjectId={route.subjectId}
            initialMode={route.mode}
            practiceState={practiceState}
            onUpdatePracticeState={setPracticeState}
            onNavigate={navigateTo}
          />
        )}

        {route.view === 'wrongbook' && (
          <WrongbookView
            initialSubjectId={route.subjectId}
            practiceState={practiceState}
            onUpdatePracticeState={setPracticeState}
            onNavigate={navigateTo}
          />
        )}

        {route.view === 'english-reading' && (
          <EnglishReadingView
            initialPassageId={route.passageId}
            practiceState={practiceState}
            onUpdatePracticeState={setPracticeState}
            onNavigate={navigateTo}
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

      <CustomCardModal
        isOpen={newCardSubjectId !== null}
        defaultSubjectId={newCardSubjectId ?? 'custom'}
        onCreateCard={handleCreateCustomCard}
        onClose={() => setNewCardSubjectId(null)}
      />

      <FolioOpeningCurtain
        playKey={0}
        onPhaseChange={setCurtainPhase}
      />

      <RouteCurtain
        transitionKey={routeCurtain.key}
        label={routeCurtain.label}
        tone={routeCurtain.tone}
      />
        </>
      )}

      <SettingsModal
        isOpen={isSettingsOpen}
        theme={userState.theme}
        settings={userState.settings}
        readingFontSize={practiceState.readingFontSize}
        onChangeTheme={(theme) => setUserState((prev) => ({ ...prev, theme }))}
        onUpdateSettings={(settings) =>
          setUserState((prev) => ({ ...prev, settings }))
        }
        onChangeReadingFontSize={(fontSize) =>
          setPracticeState((prev) => setReadingFontSize(prev, fontSize))
        }
        onResetProgress={() => {
          const fresh = createDefaultKnowledgeState();
          setUserState((prev) => ({
            ...fresh,
            theme: prev.theme,
            customCards: prev.customCards,
          }));
          setPracticeState(createDefaultPracticeState());
        }}
        onClose={() => setIsSettingsOpen(false)}
      />
    </>
  );
}
