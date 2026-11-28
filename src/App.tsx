import { useCallback, useEffect, useRef, useState } from 'react';
import { MONOGRAPH_PLATES } from './data/plates';
import { WORDLIST_CARDS } from './data/wordlist';
import { FeelPreset } from './physics/bookFlipPhysics';
import { AppViewMode, TopBar } from './components/TopBar';
import { BookDeckHandle, BookFolioDeck } from './components/BookFolioDeck';
import { WordlistDeck, WordlistDeckHandle } from './components/WordlistDeck';
import { BottomControls } from './components/BottomControls';
import { ContentsDrawer } from './components/ContentsDrawer';

export default function App() {
  const folioRef = useRef<BookDeckHandle | null>(null);
  const wordlistRef = useRef<WordlistDeckHandle | null>(null);

  const [viewMode, setViewMode] = useState<AppViewMode>('wordlist');
  const [currentFolioPage, setCurrentFolioPage] = useState(0);
  const [currentWordIndex, setCurrentWordIndex] = useState(0);
  const [feel, setFeel] = useState<FeelPreset>('weighted');
  const [contentsOpen, setContentsOpen] = useState(false);

  const handleJumpToFolioPage = useCallback((pageIndex: number) => {
    setViewMode('folio');
    // Wait one tick if switching from wordlist so folioRef is mounted
    requestAnimationFrame(() => {
      folioRef.current?.jumpTo(pageIndex);
    });
  }, []);

  const handleJumpToWord = useCallback((wordIndex: number) => {
    setViewMode('wordlist');
    requestAnimationFrame(() => {
      wordlistRef.current?.jumpTo(wordIndex);
    });
  }, []);

  const handlePrev = useCallback(() => {
    if (viewMode === 'wordlist') {
      wordlistRef.current?.stepBy(-1);
    } else {
      folioRef.current?.stepBy(-1);
    }
  }, [viewMode]);

  const handleNext = useCallback(() => {
    if (viewMode === 'wordlist') {
      wordlistRef.current?.stepBy(1);
    } else {
      folioRef.current?.stepBy(1);
    }
  }, [viewMode]);

  const handleChangeFeel = useCallback((nextFeel: FeelPreset) => {
    setFeel(nextFeel);
    folioRef.current?.setFeel(nextFeel);
    wordlistRef.current?.setFeel(nextFeel);
  }, []);

  // Global keyboard navigation for whichever deck is active
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (contentsOpen) return;
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement ||
        e.target instanceof HTMLSelectElement
      ) {
        return;
      }

      const activeDeck =
        viewMode === 'wordlist' ? wordlistRef.current : folioRef.current;

      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        e.preventDefault();
        activeDeck?.stepBy(1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        e.preventDefault();
        activeDeck?.stepBy(-1);
      } else if (e.key === 'Home') {
        e.preventDefault();
        activeDeck?.jumpTo(0);
      } else if (e.key === 'End') {
        e.preventDefault();
        activeDeck?.jumpTo(
          viewMode === 'wordlist'
            ? WORDLIST_CARDS.length - 1
            : MONOGRAPH_PLATES.length
        );
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [contentsOpen, viewMode]);

  return (
    <div className="h-[100dvh] w-full flex flex-col bg-[#F4F4F1] text-[#141413] overflow-hidden">
      <TopBar
        viewMode={viewMode}
        currentFolioPage={currentFolioPage}
        onChangeView={setViewMode}
        onJumpToFolioPage={handleJumpToFolioPage}
        onOpenContents={() => setContentsOpen(true)}
      />

      <main className="flex-1 flex flex-col min-h-0 relative">
        {viewMode === 'folio' ? (
          <BookFolioDeck
            ref={folioRef}
            plates={MONOGRAPH_PLATES}
            initialPage={currentFolioPage}
            feel={feel}
            disabled={contentsOpen}
            onPageChange={setCurrentFolioPage}
          />
        ) : (
          <WordlistDeck
            ref={wordlistRef}
            cards={WORDLIST_CARDS}
            initialIndex={currentWordIndex}
            feel={feel}
            disabled={contentsOpen}
            onIndexChange={setCurrentWordIndex}
          />
        )}
      </main>

      <BottomControls
        viewMode={viewMode}
        currentIndex={viewMode === 'wordlist' ? currentWordIndex : currentFolioPage}
        maxIndex={
          viewMode === 'wordlist'
            ? WORDLIST_CARDS.length - 1
            : MONOGRAPH_PLATES.length
        }
        totalCount={
          viewMode === 'wordlist'
            ? WORDLIST_CARDS.length
            : MONOGRAPH_PLATES.length
        }
        feel={feel}
        onPrev={handlePrev}
        onNext={handleNext}
        onChangeFeel={handleChangeFeel}
      />

      <ContentsDrawer
        isOpen={contentsOpen}
        viewMode={viewMode}
        plates={MONOGRAPH_PLATES}
        words={WORDLIST_CARDS}
        currentFolioPage={currentFolioPage}
        currentWordIndex={currentWordIndex}
        onSelectFolioPage={handleJumpToFolioPage}
        onSelectWordIndex={handleJumpToWord}
        onClose={() => setContentsOpen(false)}
      />
    </div>
  );
}
