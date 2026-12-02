import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { BookDeckHandle, BookFolioDeck } from './BookFolioDeck';
import { BottomControls } from './BottomControls';
import { ContentsDrawer } from './ContentsDrawer';
import { ImpactSignal } from './ImpactFxOverlay';
import { StudyFeedbackBanner } from './StudyFeedbackBanner';
import { AppViewMode, TopBar } from './TopBar';
import { WordlistDeck } from './WordlistDeck';
import { STUDY_FOLIO_VOLUMES } from '../data/studyFolios';
import { WORDLIST_CARDS, WordCardSpec } from '../data/wordlist';
import { FeelPreset } from '../physics/bookFlipPhysics';
import {
  computeStudyStats,
  DeckFilterMode,
  drawChallengeHand,
  filterWordsByMode,
  findNextUngradedCardIndex,
  getWordStatus,
  HAND_DRAW_COUNT,
  LearningOutcomeEvent,
  LearningProgressState,
  loadLearningProgress,
  orderWordsByMode,
  recordHandClearBonus,
  recordWordReview,
  saveLearningProgress,
  WordMasteryStatus,
  WordOrderMode,
} from '../state/learningProgress';
import {
  playCardDealSound,
  playImpactStrike,
  playMasteredChime,
  playPaperFlick,
  playReviewTap,
} from '../utils/soundFeedback';

interface EnglishWordlistModuleProps {
  onBackToKnowledge: () => void;
  onOpenSettings?: () => void;
}

export const EnglishWordlistModule: React.FC<EnglishWordlistModuleProps> = ({
  onBackToKnowledge,
  onOpenSettings,
}) => {
  const folioRef = useRef<BookDeckHandle | null>(null);
  const wordlistRef = useRef<BookDeckHandle | null>(null);
  const outcomeTimerRef = useRef<number | null>(null);
  const impactTimerRef = useRef<number | null>(null);

  const [viewMode, setViewMode] = useState<AppViewMode>('wordlist');
  const [deckFilter, setDeckFilter] = useState<DeckFilterMode>('all');
  const [activeVolumeIndex, setActiveVolumeIndex] = useState<number>(0);
  const [currentFolioPage, setCurrentFolioPage] = useState<number>(0);
  const [currentWordIndex, setCurrentWordIndex] = useState<number>(0);
  const [feel, setFeel] = useState<FeelPreset>('weighted');
  const [isContentsOpen, setIsContentsOpen] = useState<boolean>(false);

  const [challengeHand, setChallengeHand] = useState<WordCardSpec[] | null>(null);
  const [challengeGradedIds, setChallengeGradedIds] = useState<Record<string, boolean>>({});
  const [challengeDrawnHistory, setChallengeDrawnHistory] = useState<string[]>([]);
  const [lastChallengeHandIds, setLastChallengeHandIds] = useState<string[]>([]);
  const [dealEpoch, setDealEpoch] = useState<number>(1);

  const [progress, setProgress] = useState<LearningProgressState>(() =>
    loadLearningProgress()
  );
  const [shuffleSeed, setShuffleSeed] = useState<number>(() =>
    Math.floor(Math.random() * 1_000_000) + 1
  );
  const [lastOutcome, setLastOutcome] = useState<LearningOutcomeEvent | null>(null);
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

  const orderedWords = useMemo(
    () => orderWordsByMode(WORDLIST_CARDS, progress.wordOrder, shuffleSeed),
    [progress.wordOrder, shuffleSeed]
  );

  const filteredWords = useMemo(
    () => filterWordsByMode(orderedWords, progress, deckFilter),
    [orderedWords, progress, deckFilter]
  );

  const isChallengeHand = challengeHand !== null;
  const activeWordCards = challengeHand ?? filteredWords;
  const challengeCompleted =
    isChallengeHand &&
    challengeHand.length > 0 &&
    Object.keys(challengeGradedIds).length >= challengeHand.length;

  const activeVolume = STUDY_FOLIO_VOLUMES[activeVolumeIndex] ?? STUDY_FOLIO_VOLUMES[0];
  const totalFolioLeaves = activeVolume?.plates.length ?? 0;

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

      if (isChallengeHand && challengeHand) {
        const nextGraded = { ...challengeGradedIds, [wordId]: true };
        setChallengeGradedIds(nextGraded);

        if (Object.keys(nextGraded).length >= challengeHand.length) {
          const bonus = recordHandClearBonus(nextState, challengeHand.length);
          setProgress(bonus.nextState);
          triggerOutcomeAndImpact(bonus.event, progress.soundEnabled);
          return;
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
          const currentIdx = challengeHand.findIndex((c) => c.id === wordId);
          const nextUngradedIdx = findNextUngradedCardIndex(
            challengeHand,
            nextGraded,
            wordId
          );
          if (nextUngradedIdx !== null) {
            if (currentIdx >= 0 && nextUngradedIdx === currentIdx + 1) {
              wordlistRef.current?.stepBy(1);
            } else {
              wordlistRef.current?.jumpTo(nextUngradedIdx);
            }
          }
        }
        return;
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

      if (advanceNext && viewMode === 'wordlist') {
        const staysInList =
          deckFilter === 'all' ||
          (deckFilter === 'learning' && status === 'learning') ||
          (deckFilter === 'mastered' && status === 'mastered') ||
          (deckFilter === 'unmastered' && status !== 'mastered');
        if (staysInList) {
          wordlistRef.current?.stepBy(1);
        }
      }
    },
    [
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

  const handleChangeWordOrder = useCallback(
    (nextOrder: WordOrderMode) => {
      setChallengeHand(null);
      setChallengeGradedIds({});
      if (nextOrder === 'shuffle') {
        setShuffleSeed((prev) => {
          const candidate = Math.floor(Math.random() * 1_000_000) + 1;
          return candidate === prev ? candidate + 1 : candidate;
        });
      }
      setProgress((prev) => ({ ...prev, wordOrder: nextOrder }));
      setCurrentWordIndex(0);
      setDealEpoch((n) => n + 1);
      playCardDealSound(4, progress.soundEnabled);
    },
    [progress.soundEnabled]
  );

  const handleDrawHand = useCallback(() => {
    const historySet = new Set(challengeDrawnHistory);
    const freshUnmasteredRemaining = WORDLIST_CARDS.filter(
      (w) => getWordStatus(progress, w.id) !== 'mastered' && !historySet.has(w.id)
    ).length;

    const hand = drawChallengeHand(WORDLIST_CARDS, progress, HAND_DRAW_COUNT, Math.random, {
      excludeIds: challengeDrawnHistory,
      lastHandIds: lastChallengeHandIds,
    });
    const drawnIds = hand.map((c) => c.id);

    setViewMode('wordlist');
    setChallengeHand(hand);
    setChallengeGradedIds({});
    setLastChallengeHandIds(drawnIds);
    // Once all unmastered cards in the cycle have been drawn, start a fresh history cycle with this hand
    setChallengeDrawnHistory((prev) =>
      freshUnmasteredRemaining <= HAND_DRAW_COUNT ? drawnIds : [...prev, ...drawnIds]
    );
    setCurrentWordIndex(0);
    setDealEpoch((n) => n + 1);
    playCardDealSound(hand.length, progress.soundEnabled);
  }, [challengeDrawnHistory, lastChallengeHandIds, progress]);

  const handleExitChallengeHand = useCallback(() => {
    setChallengeHand(null);
    setChallengeGradedIds({});
    setCurrentWordIndex(0);
    setDealEpoch((n) => n + 1);
  }, []);

  const handleSelectVolume = useCallback((volumeIdx: number) => {
    const bounded = Math.min(
      Math.max(0, volumeIdx),
      Math.max(0, STUDY_FOLIO_VOLUMES.length - 1)
    );
    setActiveVolumeIndex(bounded);
    setCurrentFolioPage(0);
  }, []);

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
    setChallengeHand(null);
    setChallengeGradedIds({});
    setViewMode('wordlist');
    setDeckFilter('learning');
    setCurrentWordIndex(0);
    setDealEpoch((n) => n + 1);
  }, []);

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

      if (e.key === 'ArrowUp' || e.key === 'ArrowLeft' || e.key === 'PageUp') {
        e.preventDefault();
        handlePrev();
      } else if (
        e.key === 'ArrowDown' ||
        e.key === 'ArrowRight' ||
        e.key === 'PageDown'
      ) {
        e.preventDefault();
        handleNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev, isContentsOpen]);

  return (
    <div
      data-testid="english-folio-module"
      className="h-[100dvh] w-full flex flex-col bg-[#F4F4F1] text-[#141413] overflow-hidden"
    >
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
        onBackToKnowledge={onBackToKnowledge}
        onOpenSettings={onOpenSettings}
      />

      <StudyFeedbackBanner
        viewMode={viewMode}
        progress={progress}
        stats={stats}
        deckFilter={deckFilter}
        filteredCount={filteredWords.length}
        isChallengeHand={isChallengeHand}
        activeVolume={activeVolume}
        activeVolumeIndex={activeVolumeIndex}
        totalVolumes={STUDY_FOLIO_VOLUMES.length}
        lastOutcome={lastOutcome}
        onChangeFilter={handleChangeFilter}
        onDrawHand={handleDrawHand}
        onExitChallengeHand={handleExitChallengeHand}
        onSelectVolume={handleSelectVolume}
        onChangeRecallMask={(mode) =>
          setProgress((prev) => ({ ...prev, recallMask: mode }))
        }
        onChangeWordOrder={handleChangeWordOrder}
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
            remainingUnmasteredCount={stats.unseenCount + stats.learningCount}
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
            volumes={STUDY_FOLIO_VOLUMES}
            activeVolumeIndex={activeVolumeIndex}
            initialPage={currentFolioPage}
            feel={feel}
            disabled={isContentsOpen}
            onPageChange={setCurrentFolioPage}
            onSelectVolume={handleSelectVolume}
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
        volumes={STUDY_FOLIO_VOLUMES}
        activeVolumeIndex={activeVolumeIndex}
        currentFolioPage={currentFolioPage}
        currentWordIndex={activeCurrentIndex}
        progress={progress}
        onSelectVolume={handleSelectVolume}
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
};
