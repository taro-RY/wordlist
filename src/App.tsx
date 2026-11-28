/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookDeckHandle, BookFolioDeck } from './components/BookFolioDeck';
import { BottomControls } from './components/BottomControls';
import { ContentsDrawer } from './components/ContentsDrawer';
import { ImpactSignal } from './components/ImpactFxOverlay';
import { StudyFeedbackBanner } from './components/StudyFeedbackBanner';
import { AppViewMode, TopBar } from './components/TopBar';
import { WordlistDeck } from './components/WordlistDeck';
import { WORDLIST_CARDS, WordCardSpec } from './data/wordlist';
import { FeelPreset } from './physics/bookFlipPhysics';
import {
  buildFolioSessions,
  computeStudyStats,
  DeckFilterMode,
  drawChallengeHand,
  filterWordsByMode,
  HAND_DRAW_COUNT,
  LearningOutcomeEvent,
  LearningProgressState,
  loadLearningProgress,
  recordHandClearBonus,
  recordWordReview,
  saveLearningProgress,
  WordMasteryStatus,
} from './state/learningProgress';
import {
  playCardDealSound,
  playImpactStrike,
  playMasteredChime,
  playPaperFlick,
  playReviewTap,
} from './utils/soundFeedback';

export default function App() {
  const folioRef = useRef<BookDeckHandle | null>(null);
  const wordlistRef = useRef<BookDeckHandle | null>(null);
  const outcomeTimerRef = useRef<number | null>(null);
  const impactTimerRef = useRef<number | null>(null);

  const [viewMode, setViewMode] = useState<AppViewMode>('wordlist');
  const [deckFilter, setDeckFilter] = useState<DeckFilterMode>('all');
  const [activeSessionId, setActiveSessionId] = useState<string>('session-01');
  const [currentFolioPage, setCurrentFolioPage] = useState<number>(0);
  const [currentWordIndex, setCurrentWordIndex] = useState<number>(0);
  const [feel, setFeel] = useState<FeelPreset>('weighted');
  const [isContentsOpen, setIsContentsOpen] = useState<boolean>(false);

  // Yu-Gi-Oh inspired 5-card draw duel state + deal epoch counter
  const [challengeHand, setChallengeHand] = useState<WordCardSpec[] | null>(null);
  const [challengeGradedIds, setChallengeGradedIds] = useState<Record<string, boolean>>({});
  const [dealEpoch, setDealEpoch] = useState<number>(1);

  const [progress, setProgress] = useState<LearningProgressState>(() =>
    loadLearningProgress()
  );
  const [lastOutcome, setLastOutcome] = useState<LearningOutcomeEvent | null>(
    null
  );
  const [impactSignal, setImpactSignal] = useState<ImpactSignal | null>(null);

  useEffect(() => {
    saveLearningProgress(progress);
  }, [progress]);

  useEffect(() => {
    setImpactSignal(null);
  }, [viewMode]);

  useEffect(() => {
    return () => {
      if (outcomeTimerRef.current !== null) {
        window.clearTimeout(outcomeTimerRef.current);
      }
      if (impactTimerRef.current !== null) {
        window.clearTimeout(impactTimerRef.current);
      }
    };
  }, []);

  const stats = useMemo(
    () => computeStudyStats(progress, WORDLIST_CARDS),
    [progress]
  );

  const filteredWords = useMemo(
    () => filterWordsByMode(WORDLIST_CARDS, progress, deckFilter),
    [progress, deckFilter]
  );

  const isChallengeHand = challengeHand !== null;
  const activeWordCards = challengeHand ?? filteredWords;
  const challengeCompleted =
    isChallengeHand &&
    challengeHand.length > 0 &&
    Object.keys(challengeGradedIds).length >= challengeHand.length;

  const folioSessions = useMemo(
    () => buildFolioSessions(WORDLIST_CARDS, progress),
    [progress]
  );

  const activeSessionIndex = useMemo(() => {
    const found = folioSessions.findIndex((s) => s.id === activeSessionId);
    return found !== -1 ? found : 0;
  }, [activeSessionId, folioSessions]);

  const activeSession = folioSessions[activeSessionIndex];
  const totalFolioLeaves = activeSession?.cards.length ?? 0;

  const activeTotalCount =
    viewMode === 'wordlist' ? activeWordCards.length : totalFolioLeaves;
  const activeMaxIndex =
    viewMode === 'wordlist'
      ? Math.max(0, activeWordCards.length - 1)
      : totalFolioLeaves;
  const activeCurrentIndex =
    viewMode === 'wordlist'
      ? Math.min(currentWordIndex, Math.max(0, activeWordCards.length - 1))
      : currentFolioPage;

  const triggerOutcomeAndImpact = useCallback(
    (event: LearningOutcomeEvent, soundEnabled: boolean) => {
      setLastOutcome(event);
      if (outcomeTimerRef.current !== null) {
        window.clearTimeout(outcomeTimerRef.current);
      }
      outcomeTimerRef.current = window.setTimeout(() => {
        setLastOutcome(null);
        outcomeTimerRef.current = null;
      }, 2400);

      if (event.impactTier !== 'none') {
        setImpactSignal({
          id: event.id,
          tier: event.impactTier,
          label: event.impactLabel,
        });
        playImpactStrike(event.impactTier, soundEnabled);
        if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
          try {
            navigator.vibrate(
              event.impactTier === 'milestone' ? [18, 28, 28] : 18
            );
          } catch {
            // Ignore unsupported vibration calls
          }
        }
        if (impactTimerRef.current !== null) {
          window.clearTimeout(impactTimerRef.current);
        }
        impactTimerRef.current = window.setTimeout(() => {
          setImpactSignal(null);
          impactTimerRef.current = null;
        }, 850);
      }
    },
    []
  );

  const handlePrev = useCallback(() => {
    playPaperFlick(progress.soundEnabled);
    if (viewMode === 'wordlist') {
      wordlistRef.current?.stepBy(-1);
    } else {
      folioRef.current?.stepBy(-1);
    }
  }, [progress.soundEnabled, viewMode]);

  const handleNext = useCallback(() => {
    playPaperFlick(progress.soundEnabled);
    if (viewMode === 'wordlist') {
      wordlistRef.current?.stepBy(1);
    } else {
      folioRef.current?.stepBy(1);
    }
  }, [progress.soundEnabled, viewMode]);

  const handleMarkWord = useCallback(
    (wordId: string, status: WordMasteryStatus, advanceNext = true) => {
      const { nextState, event } = recordWordReview(
        progress,
        wordId,
        status,
        WORDLIST_CARDS
      );

      // Check 5-card challenge hand completion
      if (isChallengeHand && challengeHand) {
        const nextGraded = { ...challengeGradedIds, [wordId]: true };
        setChallengeGradedIds(nextGraded);

        if (Object.keys(nextGraded).length >= challengeHand.length) {
          const bonus = recordHandClearBonus(nextState, challengeHand.length);
          setProgress(bonus.nextState);
          triggerOutcomeAndImpact(bonus.event, progress.soundEnabled);
          return;
        }
      }

      setProgress(nextState);
      triggerOutcomeAndImpact(event, progress.soundEnabled);

      if (event.impactTier === 'none') {
        if (status === 'mastered') {
          playMasteredChime(event.newStreak, progress.soundEnabled);
        } else if (status === 'learning') {
          playReviewTap(progress.soundEnabled);
        }
      }

      if (advanceNext) {
        if (viewMode === 'wordlist') {
          const staysInList =
            isChallengeHand ||
            deckFilter === 'all' ||
            (deckFilter === 'learning' && status === 'learning') ||
            (deckFilter === 'mastered' && status === 'mastered') ||
            (deckFilter === 'unmastered' && status !== 'mastered');
          if (staysInList) {
            wordlistRef.current?.stepBy(1);
          }
        } else {
          const staysInSession =
            !activeSession?.isReviewQueue || status === 'learning';
          if (staysInSession) {
            folioRef.current?.stepBy(1);
          }
        }
      }
    },
    [
      activeSession?.isReviewQueue,
      challengeGradedIds,
      challengeHand,
      deckFilter,
      isChallengeHand,
      progress,
      triggerOutcomeAndImpact,
      viewMode,
    ]
  );

  const handleChangeFilter = useCallback(
    (nextFilter: DeckFilterMode) => {
      setChallengeHand(null);
      setChallengeGradedIds({});
      setDeckFilter(nextFilter);
      setCurrentWordIndex(0);
      setDealEpoch((n) => n + 1);
      playCardDealSound(4, progress.soundEnabled);
    },
    [progress.soundEnabled]
  );

  const handleDrawHand = useCallback(() => {
    const hand = drawChallengeHand(WORDLIST_CARDS, progress, HAND_DRAW_COUNT);
    setViewMode('wordlist');
    setChallengeHand(hand);
    setChallengeGradedIds({});
    setCurrentWordIndex(0);
    setDealEpoch((n) => n + 1);
    playCardDealSound(hand.length, progress.soundEnabled);
  }, [progress]);

  const handleExitChallengeHand = useCallback(() => {
    setChallengeHand(null);
    setChallengeGradedIds({});
    setCurrentWordIndex(0);
    setDealEpoch((n) => n + 1);
  }, []);

  const handleSelectSession = useCallback(
    (sessionIdx: number) => {
      const target = folioSessions[sessionIdx];
      if (target) {
        setActiveSessionId(target.id);
      }
      setCurrentFolioPage(0);
    },
    [folioSessions]
  );

  const handleJumpToStart = useCallback(() => {
    setViewMode('wordlist');
    setChallengeHand(null);
    setChallengeGradedIds({});
    setDeckFilter('all');
    setCurrentWordIndex(0);
    setDealEpoch((n) => n + 1);
    playCardDealSound(4, progress.soundEnabled);
  }, [progress.soundEnabled]);

  const handleOpenReviewQueue = useCallback(() => {
    const reviewSession = folioSessions.find((s) => s.isReviewQueue);
    if (viewMode === 'folio' && reviewSession) {
      setActiveSessionId(reviewSession.id);
      setCurrentFolioPage(0);
    } else {
      setChallengeHand(null);
      setChallengeGradedIds({});
      setViewMode('wordlist');
      setDeckFilter('learning');
      setCurrentWordIndex(0);
      setDealEpoch((n) => n + 1);
    }
  }, [folioSessions, viewMode]);

  const handleChangeFeel = useCallback((nextFeel: FeelPreset) => {
    setFeel(nextFeel);
    folioRef.current?.setFeel(nextFeel);
    wordlistRef.current?.setFeel(nextFeel);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (isContentsOpen) return;
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      if (e.key === 'ArrowUp' || e.key === 'ArrowRight' || e.key === 'PageDown') {
        e.preventDefault();
        handleNext();
      } else if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowLeft' ||
        e.key === 'PageUp'
      ) {
        e.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev, isContentsOpen]);

  return (
    <div className="h-[100dvh] w-full flex flex-col bg-[#F4F4F1] text-[#141413] overflow-hidden">
      <TopBar
        viewMode={viewMode}
        totalWordsCount={WORDLIST_CARDS.length}
        learningCount={stats.learningCount}
        onChangeView={(mode) => {
          setImpactSignal(null);
          setViewMode(mode);
        }}
        onJumpToStart={handleJumpToStart}
        onOpenReviewQueue={handleOpenReviewQueue}
        onOpenContents={() => setIsContentsOpen(true)}
      />

      <StudyFeedbackBanner
        viewMode={viewMode}
        progress={progress}
        stats={stats}
        deckFilter={deckFilter}
        filteredCount={filteredWords.length}
        isChallengeHand={isChallengeHand}
        activeSession={activeSession}
        activeSessionIndex={activeSessionIndex}
        totalSessions={folioSessions.length}
        lastOutcome={lastOutcome}
        onChangeFilter={handleChangeFilter}
        onDrawHand={handleDrawHand}
        onExitChallengeHand={handleExitChallengeHand}
        onSelectSession={handleSelectSession}
        onToggleRecallMask={() =>
          setProgress((prev) => ({ ...prev, recallMask: !prev.recallMask }))
        }
        onToggleSound={() =>
          setProgress((prev) => ({ ...prev, soundEnabled: !prev.soundEnabled }))
        }
      />

      <main className="flex-1 min-h-0 flex flex-col relative">
        {viewMode === 'wordlist' ? (
          <WordlistDeck
            ref={wordlistRef}
            cards={activeWordCards}
            totalCorpusCount={WORDLIST_CARDS.length}
            activeFilter={deckFilter}
            isChallengeHand={isChallengeHand}
            challengeCompleted={challengeCompleted}
            dealEpoch={dealEpoch}
            initialIndex={activeCurrentIndex}
            feel={feel}
            disabled={isContentsOpen}
            progress={progress}
            impactSignal={impactSignal}
            onIndexChange={setCurrentWordIndex}
            onMarkWord={handleMarkWord}
            onResetFilter={() => handleChangeFilter('all')}
            onDrawNewHand={handleDrawHand}
            onExitChallengeHand={handleExitChallengeHand}
          />
        ) : (
          <BookFolioDeck
            ref={folioRef}
            sessions={folioSessions}
            activeSessionIndex={activeSessionIndex}
            initialPage={currentFolioPage}
            feel={feel}
            disabled={isContentsOpen}
            progress={progress}
            impactSignal={impactSignal}
            onPageChange={setCurrentFolioPage}
            onSelectSession={handleSelectSession}
            onMarkWord={handleMarkWord}
          />
        )}
      </main>

      <BottomControls
        viewMode={viewMode}
        currentIndex={activeCurrentIndex}
        maxIndex={activeMaxIndex}
        totalCount={activeTotalCount}
        feel={feel}
        onPrev={handlePrev}
        onNext={handleNext}
        onChangeFeel={handleChangeFeel}
      />

      <ContentsDrawer
        isOpen={isContentsOpen}
        viewMode={viewMode}
        words={activeWordCards}
        sessions={folioSessions}
        activeSessionIndex={activeSessionIndex}
        currentFolioPage={currentFolioPage}
        currentWordIndex={activeCurrentIndex}
        progress={progress}
        onSelectSession={handleSelectSession}
        onSelectFolioPage={(pageIdx) => {
          setCurrentFolioPage(pageIdx);
          folioRef.current?.jumpTo(pageIdx);
        }}
        onSelectWordIndex={(wordIdx) => {
          setCurrentWordIndex(wordIdx);
          wordlistRef.current?.jumpTo(wordIdx);
        }}
        onClose={() => setIsContentsOpen(false)}
      />
    </div>
  );
}
