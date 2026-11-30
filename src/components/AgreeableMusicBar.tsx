import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Music,
  Pause,
  Play,
  Repeat,
  Repeat1,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { useMusic } from './MusicContext';

interface AgreeableMusicBarProps {
  isWordlistView: boolean;
}

export const AgreeableMusicBar: React.FC<AgreeableMusicBarProps> = ({
  isWordlistView,
}) => {
  const {
    state,
    currentTrack,
    tracks,
    playbackStatus,
    audioError,
    togglePlay,
    selectTrack,
    stepTrack,
    changeVolume,
    toggleLoop,
  } = useMusic();

  const [expanded, setExpanded] = useState(false);
  const lastNonZeroVolRef = useRef<number>(state.volume > 0 ? state.volume : 0.38);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (state.volume > 0) {
      lastNonZeroVolRef.current = state.volume;
    }
  }, [state.volume]);

  // Close drawer cleanly on outside click or Escape
  useEffect(() => {
    if (!expanded) return;
    const onPointerDown = (e: PointerEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setExpanded(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setExpanded(false);
      }
    };
    window.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [expanded]);

  const isPlaying = playbackStatus === 'playing';
  const isDucked = playbackStatus === 'paused-for-speech';

  const positionClass = isWordlistView
    ? 'fixed bottom-[66px] right-4 sm:bottom-[68px] sm:right-6 z-40'
    : 'fixed bottom-6 right-24 sm:bottom-9 sm:right-28 z-40';

  return (
    <div
      ref={containerRef}
      data-testid="music-widget"
      data-music-status={playbackStatus}
      data-track-id={currentTrack.id}
      className={`${positionClass} flex flex-col items-end gap-2 select-none`}
    >
      {/* Upward Expanded Track & Volume Panel */}
      {expanded && (
        <section
          aria-label="舒缓纯音乐播放器"
          className="w-[276px] sm:w-[296px] rounded-xl border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] text-[#2b2926] dark:text-[#f5f2e8] shadow-[6px_6px_0_#2b2926] dark:shadow-[6px_6px_0_#000000] p-3.5 space-y-3"
        >
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-dashed border-[#2b2926]/15 dark:border-white/15">
            <div className="min-w-0">
              <p className="text-xs font-semibold tracking-tight truncate">
                Agreeable Music
              </p>
              <p className="text-[11px] text-[#5c5852] dark:text-[#b5afa4] truncate">
                朗读英文词汇时自动暂避
              </p>
            </div>

            <button
              type="button"
              onClick={toggleLoop}
              aria-label={
                state.loopMode === 'track'
                  ? '当前：单曲循环（点击切换列表循环）'
                  : '当前：列表循环（点击切换单曲循环）'
              }
              title={state.loopMode === 'track' ? '单曲循环' : '列表循环'}
              className="px-2 py-1 rounded-md border border-[#2b2926]/20 dark:border-[#524c44] text-[11px] font-medium text-[#5c5852] dark:text-[#b5afa4] hover:border-[#b45309] hover:text-[#b45309] dark:hover:border-[#fbbf24] dark:hover:text-[#fbbf24] inline-flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
            >
              {state.loopMode === 'track' ? (
                <Repeat1 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{state.loopMode === 'track' ? '单曲' : '连播'}</span>
            </button>
          </div>

          {audioError && (
            <p className="text-[11px] text-[#9a3412] dark:text-[#fca5a5] bg-[#9a3412]/10 rounded-md px-2.5 py-1.5">
              {audioError}
            </p>
          )}

          {/* Curated Piano Tracks */}
          <div className="space-y-1.5" role="list" aria-label="纯音乐曲目列表">
            {tracks.map((track) => {
              const active = track.id === currentTrack.id;
              return (
                <button
                  key={track.id}
                  type="button"
                  role="listitem"
                  data-testid={`music-track-${track.id}`}
                  aria-current={active ? 'true' : undefined}
                  onClick={() => selectTrack(track.id, true)}
                  className={`w-full text-left px-2.5 py-2 rounded-lg border transition-colors cursor-pointer flex items-center justify-between gap-2 ${
                    active
                      ? 'border-[#b45309] dark:border-[#fbbf24] bg-[#fffef2] dark:bg-[#1d1b18]'
                      : 'border-transparent hover:border-[#2b2926]/15 dark:hover:border-white/15 hover:bg-[#fffef2]/60 dark:hover:bg-[#1d1b18]/60'
                  }`}
                >
                  <div className="min-w-0">
                    <p
                      className={`text-xs font-semibold truncate ${
                        active
                          ? 'text-[#b45309] dark:text-[#fbbf24]'
                          : 'text-[#2b2926] dark:text-[#f5f2e8]'
                      }`}
                    >
                      {track.title}
                    </p>
                    <p className="text-[10.5px] text-[#5c5852] dark:text-[#b5afa4] truncate">
                      {track.composer} · {track.subtitle}
                    </p>
                  </div>
                  {active && (
                    <span
                      className={`w-2 h-2 rounded-full shrink-0 ${
                        isPlaying
                          ? 'bg-[#b45309] dark:bg-[#fbbf24] animate-pulse'
                          : isDucked
                            ? 'bg-[#f59e0b]'
                            : 'bg-[#5c5852]/50'
                      }`}
                      aria-hidden="true"
                    />
                  )}
                </button>
              );
            })}
          </div>

          {/* Transport + Volume Slider */}
          <div className="pt-2 border-t border-dashed border-[#2b2926]/15 dark:border-white/15 flex items-center justify-between gap-3">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => stepTrack(-1)}
                aria-label="上一首"
                className="w-7 h-7 rounded-md flex items-center justify-center text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] dark:hover:text-[#f5f2e8] hover:bg-[#fffef2] dark:hover:bg-[#1d1b18] transition-colors cursor-pointer"
              >
                <SkipBack className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={togglePlay}
                aria-label={state.isUserPlaying ? '暂停音乐' : '播放音乐'}
                className="w-8 h-8 rounded-md bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#141311] flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer"
              >
                {state.isUserPlaying ? (
                  <Pause className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Play className="w-3.5 h-3.5 ml-0.5" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => stepTrack(1)}
                aria-label="下一首"
                className="w-7 h-7 rounded-md flex items-center justify-center text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] dark:hover:text-[#f5f2e8] hover:bg-[#fffef2] dark:hover:bg-[#1d1b18] transition-colors cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-1.5 flex-1 min-w-0">
              <button
                type="button"
                onClick={() =>
                  changeVolume(state.volume > 0 ? 0 : lastNonZeroVolRef.current)
                }
                aria-label={state.volume === 0 ? '取消静音' : '静音'}
                className="p-1 text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] dark:hover:text-[#f5f2e8] cursor-pointer shrink-0"
              >
                {state.volume === 0 ? (
                  <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(state.volume * 100)}
                aria-label="背景音乐音量"
                onChange={(e) => changeVolume(Number(e.target.value) / 100)}
                className="w-full h-1.5 accent-[#b45309] dark:accent-[#f59e0b] cursor-pointer"
              />
            </div>
          </div>

          <p className="text-[10px] leading-tight text-[#5c5852]/80 dark:text-[#b5afa4]/75 truncate">
            {currentTrack.licenseNote}
          </p>
        </section>
      )}

      {/* Compact Editorial Dock Bar */}
      <div className="h-10 rounded-lg border-[1.5px] border-[#2b2926] dark:border-[#524c44] bg-[#ffffff]/95 dark:bg-[#24211d]/95 text-[#2b2926] dark:text-[#f5f2e8] shadow-[3px_3px_0_#2b2926] dark:shadow-[3px_3px_0_#000000] backdrop-blur-xs flex items-center pl-1.5 pr-1 gap-1.5">
        <button
          type="button"
          data-testid="music-toggle-btn"
          onClick={togglePlay}
          aria-label={state.isUserPlaying ? '暂停舒缓纯音乐' : '播放舒缓纯音乐'}
          title={state.isUserPlaying ? '暂停背景音乐' : '播放舒缓纯音乐'}
          className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors cursor-pointer shrink-0 ${
            state.isUserPlaying
              ? 'bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#141311]'
              : 'bg-[#fffef2] dark:bg-[#1d1b18] text-[#2b2926] dark:text-[#f5f2e8] hover:text-[#b45309] dark:hover:text-[#fbbf24]'
          }`}
        >
          {state.isUserPlaying ? (
            <Pause className="w-3.5 h-3.5" aria-hidden="true" />
          ) : (
            <Play className="w-3.5 h-3.5 ml-0.5" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          data-testid="music-expand-btn"
          aria-expanded={expanded}
          aria-label="展开或收起纯音乐面板"
          onClick={() => setExpanded((v) => !v)}
          className="h-7 px-1.5 rounded-md hover:bg-[#fffef2] dark:hover:bg-[#1d1b18] flex items-center gap-1.5 text-left transition-colors cursor-pointer min-w-0"
        >
          <Music
            className={`w-3.5 h-3.5 shrink-0 ${
              isPlaying
                ? 'text-[#b45309] dark:text-[#fbbf24]'
                : 'text-[#5c5852] dark:text-[#b5afa4]'
            }`}
            aria-hidden="true"
          />

          <span className="text-xs font-medium truncate max-w-[96px] sm:max-w-[144px]">
            {isDucked ? '朗读暂避中' : currentTrack.title}
          </span>

          {isPlaying && (
            <span
              aria-hidden="true"
              className="hidden sm:inline-flex items-end gap-[2px] h-3 shrink-0"
            >
              <span className="w-[2px] h-2 bg-[#b45309] dark:bg-[#fbbf24] animate-pulse" />
              <span
                className="w-[2px] h-3 bg-[#b45309] dark:bg-[#fbbf24] animate-pulse"
                style={{ animationDelay: '180ms' }}
              />
              <span
                className="w-[2px] h-1.5 bg-[#b45309] dark:bg-[#fbbf24] animate-pulse"
                style={{ animationDelay: '340ms' }}
              />
            </span>
          )}

          {expanded ? (
            <ChevronDown
              className="w-3.5 h-3.5 text-[#5c5852] dark:text-[#b5afa4] shrink-0"
              aria-hidden="true"
            />
          ) : (
            <ChevronUp
              className="w-3.5 h-3.5 text-[#5c5852] dark:text-[#b5afa4] shrink-0"
              aria-hidden="true"
            />
          )}
        </button>
      </div>
    </div>
  );
};
