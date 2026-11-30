import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  AGREEABLE_TRACKS,
  beginPronunciationInterrupt,
  createInitialMusicState,
  deriveMusicPlaybackStatus,
  endPronunciationInterrupt,
  loadMusicPreferences,
  MusicCoordinatorState,
  MusicPlaybackStatus,
  MusicTrack,
  resolveTrack,
  saveMusicPreferences,
  setMusicTrack,
  setMusicVolume,
  setUserPlayback,
  shouldAudioElementPlay,
  stepMusicTrack,
  toggleLoopMode,
  toggleUserPlayback,
} from '../utils/musicCoordinator';
import {
  speakEnglishWithDucking,
  stopActivePronunciation,
} from '../utils/speechPronouncer';

interface MusicContextValue {
  state: MusicCoordinatorState;
  currentTrack: MusicTrack;
  tracks: readonly MusicTrack[];
  playbackStatus: MusicPlaybackStatus;
  isSpeaking: boolean;
  speakingText: string | null;
  audioError: string | null;
  togglePlay: () => void;
  selectTrack: (trackId: string, autoPlay?: boolean) => void;
  stepTrack: (delta: 1 | -1) => void;
  changeVolume: (volume: number) => void;
  toggleLoop: () => void;
  speakEnglish: (text: string) => void;
  stopSpeech: () => void;
}

const MusicContext = createContext<MusicContextValue | null>(null);

export const MusicProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [state, setState] = useState<MusicCoordinatorState>(() =>
    createInitialMusicState(loadMusicPreferences())
  );
  const [speakingText, setSpeakingText] = useState<string | null>(null);
  const [audioError, setAudioError] = useState<string | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const prevTrackIdRef = useRef<string>(state.trackId);

  const currentTrack = useMemo(
    () => resolveTrack(state.trackId),
    [state.trackId]
  );
  const playbackStatus = useMemo(
    () => deriveMusicPlaybackStatus(state),
    [state]
  );
  const shouldPlay = shouldAudioElementPlay(state);

  // Persist user preferences (track, volume, loopMode)
  useEffect(() => {
    saveMusicPreferences(state);
  }, [state.trackId, state.volume, state.loopMode, state]);

  // Synchronize <audio> element playback, source, volume, and loop mode
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = state.volume;
    audio.loop = state.loopMode === 'track';

    const trackChanged = prevTrackIdRef.current !== state.trackId;
    if (trackChanged) {
      prevTrackIdRef.current = state.trackId;
      audio.src = currentTrack.src;
      audio.load();
    }

    if (shouldPlay) {
      setAudioError(null);
      const playPromise = audio.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch((err: unknown) => {
          // Ignore AbortError caused by quick pause/track switch; surface real blocked/decode issues
          if (err instanceof DOMException && err.name === 'AbortError') return;
          setAudioError('浏览器限制自动播放，请点击播放按钮继续');
          setState((prev) => setUserPlayback(prev, false));
        });
      }
    } else if (!audio.paused) {
      audio.pause();
    }
  }, [currentTrack.src, shouldPlay, state.loopMode, state.trackId, state.volume]);

  // Clean up speech on unmount
  useEffect(() => {
    return () => {
      stopActivePronunciation();
    };
  }, []);

  const togglePlay = useCallback(() => {
    setAudioError(null);
    setState((prev) => toggleUserPlayback(prev));
  }, []);

  const selectTrack = useCallback((trackId: string, autoPlay = true) => {
    setAudioError(null);
    setState((prev) => {
      const switched = setMusicTrack(prev, trackId);
      return autoPlay ? setUserPlayback(switched, true) : switched;
    });
  }, []);

  const stepTrack = useCallback((delta: 1 | -1) => {
    setAudioError(null);
    setState((prev) => stepMusicTrack(prev, delta));
  }, []);

  const changeVolume = useCallback((volume: number) => {
    setState((prev) => setMusicVolume(prev, volume));
  }, []);

  const toggleLoop = useCallback(() => {
    setState((prev) => toggleLoopMode(prev));
  }, []);

  const speakEnglish = useCallback((text: string) => {
    const trimmed = text.trim();
    if (!trimmed) return;

    speakEnglishWithDucking(trimmed, {
      onStart: () => {
        // Pause <audio> immediately for zero-lag transition while state catches up
        if (audioRef.current && !audioRef.current.paused) {
          audioRef.current.pause();
        }
        setSpeakingText(trimmed);
        setState((prev) => beginPronunciationInterrupt(prev));
      },
      onEnd: () => {
        setSpeakingText((curr) => (curr === trimmed ? null : curr));
        setState((prev) => endPronunciationInterrupt(prev));
      },
    });
  }, []);

  const stopSpeech = useCallback(() => {
    stopActivePronunciation();
  }, []);

  const value = useMemo<MusicContextValue>(
    () => ({
      state,
      currentTrack,
      tracks: AGREEABLE_TRACKS,
      playbackStatus,
      isSpeaking: speakingText !== null,
      speakingText,
      audioError,
      togglePlay,
      selectTrack,
      stepTrack,
      changeVolume,
      toggleLoop,
      speakEnglish,
      stopSpeech,
    }),
    [
      audioError,
      changeVolume,
      currentTrack,
      playbackStatus,
      selectTrack,
      speakEnglish,
      speakingText,
      state,
      stepTrack,
      stopSpeech,
      toggleLoop,
      togglePlay,
    ]
  );

  return (
    <MusicContext.Provider value={value}>
      <audio
        ref={audioRef}
        src={currentTrack.src}
        preload="none"
        loop={state.loopMode === 'track'}
        onEnded={() => {
          if (state.loopMode === 'all') {
            setState((prev) => stepMusicTrack(prev, 1));
          }
        }}
        onError={() => {
          setAudioError('音频加载失败，请切换曲目重试');
          setState((prev) => setUserPlayback(prev, false));
        }}
      />
      {children}
    </MusicContext.Provider>
  );
};

export function useMusic(): MusicContextValue {
  const ctx = useContext(MusicContext);
  if (!ctx) {
    throw new Error('useMusic must be used within a MusicProvider');
  }
  return ctx;
}
