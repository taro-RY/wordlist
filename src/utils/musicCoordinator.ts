export type MusicLoopMode = 'track' | 'all';

export type MusicPlaybackStatus = 'playing' | 'paused' | 'paused-for-speech';

export interface MusicTrack {
  id: string;
  title: string;
  composer: string;
  subtitle: string;
  src: string;
  licenseNote: string;
}

export const AGREEABLE_TRACKS: readonly MusicTrack[] = [
  {
    id: 'arabesque',
    title: 'Première Arabesque',
    composer: 'Claude Debussy',
    subtitle: '灵动流水钢琴 · 似风拂山丘',
    src: '/audio/arabesque.mp3',
    licenseNote: 'Public Domain · Perf. Patrizia Prati (Wikimedia Commons)',
  },
  {
    id: 'calmant',
    title: 'Calmant',
    composer: 'Kevin MacLeod',
    subtitle: '柔缓分解和弦 · 专注伴读',
    src: '/audio/calmant.mp3',
    licenseNote: 'CC BY 4.0 · Incompetech',
  },
  {
    id: 'gymnopedie',
    title: 'Gymnopédie No. 1',
    composer: 'Erik Satie',
    subtitle: '静谧极简钢琴 · 舒缓夜读',
    src: '/audio/gymnopedie.mp3',
    licenseNote: 'CC0 Public Domain · Wikimedia Commons',
  },
] as const;

export interface MusicCoordinatorState {
  trackId: string;
  isUserPlaying: boolean;
  activeSpeechCount: number;
  volume: number;
  loopMode: MusicLoopMode;
}

export interface PersistedMusicPreferences {
  trackId: string;
  volume: number;
  loopMode: MusicLoopMode;
}

export const MUSIC_PREFS_STORAGE_KEY = 'knowledge_folio_music_prefs_v1';

export function clampVolume(value: number): number {
  if (!Number.isFinite(value)) return 0.38;
  return Math.min(1, Math.max(0, Math.round(value * 100) / 100));
}

export function resolveTrack(trackId: string): MusicTrack {
  return (
    AGREEABLE_TRACKS.find((t) => t.id === trackId) ?? AGREEABLE_TRACKS[0]
  );
}

export function createInitialMusicState(
  prefs?: Partial<PersistedMusicPreferences>
): MusicCoordinatorState {
  const track = resolveTrack(prefs?.trackId ?? AGREEABLE_TRACKS[0].id);
  return {
    trackId: track.id,
    isUserPlaying: false,
    activeSpeechCount: 0,
    volume: clampVolume(prefs?.volume ?? 0.38),
    loopMode: prefs?.loopMode === 'all' ? 'all' : 'track',
  };
}

export function deriveMusicPlaybackStatus(
  state: MusicCoordinatorState
): MusicPlaybackStatus {
  if (!state.isUserPlaying) {
    return 'paused';
  }
  return state.activeSpeechCount > 0 ? 'paused-for-speech' : 'playing';
}

export function shouldAudioElementPlay(state: MusicCoordinatorState): boolean {
  return deriveMusicPlaybackStatus(state) === 'playing';
}

export function toggleUserPlayback(
  state: MusicCoordinatorState
): MusicCoordinatorState {
  return {
    ...state,
    isUserPlaying: !state.isUserPlaying,
  };
}

export function setUserPlayback(
  state: MusicCoordinatorState,
  playing: boolean
): MusicCoordinatorState {
  return {
    ...state,
    isUserPlaying: playing,
  };
}

export function setMusicTrack(
  state: MusicCoordinatorState,
  trackId: string
): MusicCoordinatorState {
  const resolved = resolveTrack(trackId);
  return {
    ...state,
    trackId: resolved.id,
  };
}

export function stepMusicTrack(
  state: MusicCoordinatorState,
  delta: 1 | -1
): MusicCoordinatorState {
  const idx = AGREEABLE_TRACKS.findIndex((t) => t.id === state.trackId);
  const safeIdx = idx >= 0 ? idx : 0;
  const nextIdx =
    (safeIdx + delta + AGREEABLE_TRACKS.length) % AGREEABLE_TRACKS.length;
  return {
    ...state,
    trackId: AGREEABLE_TRACKS[nextIdx].id,
  };
}

export function setMusicVolume(
  state: MusicCoordinatorState,
  volume: number
): MusicCoordinatorState {
  return {
    ...state,
    volume: clampVolume(volume),
  };
}

export function toggleLoopMode(
  state: MusicCoordinatorState
): MusicCoordinatorState {
  return {
    ...state,
    loopMode: state.loopMode === 'track' ? 'all' : 'track',
  };
}

export function beginPronunciationInterrupt(
  state: MusicCoordinatorState
): MusicCoordinatorState {
  return {
    ...state,
    activeSpeechCount: state.activeSpeechCount + 1,
  };
}

export function endPronunciationInterrupt(
  state: MusicCoordinatorState
): MusicCoordinatorState {
  return {
    ...state,
    activeSpeechCount: Math.max(0, state.activeSpeechCount - 1),
  };
}

export function loadMusicPreferences(): PersistedMusicPreferences {
  if (typeof window === 'undefined' || !window.localStorage) {
    return {
      trackId: AGREEABLE_TRACKS[0].id,
      volume: 0.38,
      loopMode: 'track',
    };
  }
  try {
    const raw = window.localStorage.getItem(MUSIC_PREFS_STORAGE_KEY);
    if (!raw) {
      return {
        trackId: AGREEABLE_TRACKS[0].id,
        volume: 0.38,
        loopMode: 'track',
      };
    }
    const parsed = JSON.parse(raw) as Partial<PersistedMusicPreferences>;
    return {
      trackId: resolveTrack(parsed.trackId ?? '').id,
      volume: clampVolume(parsed.volume ?? 0.38),
      loopMode: parsed.loopMode === 'all' ? 'all' : 'track',
    };
  } catch {
    return {
      trackId: AGREEABLE_TRACKS[0].id,
      volume: 0.38,
      loopMode: 'track',
    };
  }
}

export function saveMusicPreferences(state: MusicCoordinatorState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    const payload: PersistedMusicPreferences = {
      trackId: state.trackId,
      volume: state.volume,
      loopMode: state.loopMode,
    };
    window.localStorage.setItem(MUSIC_PREFS_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore storage quota errors
  }
}
