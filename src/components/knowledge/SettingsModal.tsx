import React, { useEffect, useRef, useState } from 'react';
import {
  Music,
  Pause,
  Play,
  Repeat,
  Repeat1,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { KnowledgeSettings, ThemeMode } from '../../types/knowledge';
import { ReadingFontSize } from '../../types/practice';
import { useMusic } from '../MusicContext';

interface SettingsModalProps {
  isOpen: boolean;
  theme: ThemeMode;
  settings: KnowledgeSettings;
  readingFontSize: ReadingFontSize;
  onChangeTheme: (theme: ThemeMode) => void;
  onUpdateSettings: (next: KnowledgeSettings) => void;
  onChangeReadingFontSize: (size: ReadingFontSize) => void;
  onResetProgress: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  theme,
  settings,
  readingFontSize,
  onChangeTheme,
  onUpdateSettings,
  onChangeReadingFontSize,
  onResetProgress,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);
  const {
    state: musicState,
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
  const lastNonZeroVolRef = useRef<number>(
    musicState.volume > 0 ? musicState.volume : 0.38
  );

  useEffect(() => {
    if (musicState.volume > 0) {
      lastNonZeroVolRef.current = musicState.volume;
    }
  }, [musicState.volume]);

  useEffect(() => {
    if (!isOpen) {
      setConfirmReset(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const isPlaying = playbackStatus === 'playing';
  const isDucked = playbackStatus === 'paused-for-speech';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Knowledge Folio 设置"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2b2926]/55 dark:bg-black/70"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md max-h-[88vh] overflow-y-auto rounded-[24px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] p-6 shadow-[10px_10px_0_#2b2926] dark:shadow-[10px_10px_0_#000000] space-y-5"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-dashed border-[#2b2926]/20 dark:border-white/15">
          <h2 className="font-display text-xl font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
            偏好设置
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="关闭设置"
            className="p-1.5 rounded-full text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] dark:hover:text-[#f5f2e8] cursor-pointer"
          >
            <X className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        {/* Theme Switch */}
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
            外观主题
          </p>
          <div className="flex items-center gap-1 p-1 rounded-full border border-[#2b2926]/20 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18]">
            <button
              type="button"
              onClick={() => onChangeTheme('light')}
              className={`px-3 py-1 text-xs font-semibold rounded-full cursor-pointer ${
                theme === 'light'
                  ? 'bg-[#2b2926] text-[#fffef2]'
                  : 'text-[#5c5852] dark:text-[#b5afa4]'
              }`}
            >
              浅色
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme('dark')}
              className={`px-3 py-1 text-xs font-semibold rounded-full cursor-pointer ${
                theme === 'dark'
                  ? 'bg-[#f59e0b] text-[#2b2926]'
                  : 'text-[#5c5852] dark:text-[#b5afa4]'
              }`}
            >
              深色
            </button>
          </div>
        </div>

        {/* Preferred Collection Layout */}
        <div className="flex items-center justify-between gap-4 pt-4 border-t border-dashed border-[#2b2926]/15 dark:border-white/15">
          <p className="text-sm font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
            知识集默认视图
          </p>
          <div className="flex items-center gap-1 p-1 rounded-full border border-[#2b2926]/20 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18]">
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ ...settings, preferredLayout: 'grid' })
              }
              className={`px-3 py-1 text-xs font-semibold rounded-full cursor-pointer ${
                settings.preferredLayout === 'grid'
                  ? 'bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926]'
                  : 'text-[#5c5852] dark:text-[#b5afa4]'
              }`}
            >
              网格
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdateSettings({ ...settings, preferredLayout: 'list' })
              }
              className={`px-3 py-1 text-xs font-semibold rounded-full cursor-pointer ${
                settings.preferredLayout === 'list'
                  ? 'bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926]'
                  : 'text-[#5c5852] dark:text-[#b5afa4]'
              }`}
            >
              列表
            </button>
          </div>
        </div>

        {/* Reading Font Size */}
        <div className="flex items-center justify-between gap-4 pt-4 border-t border-dashed border-[#2b2926]/15 dark:border-white/15">
          <p className="text-sm font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
            阅读字号
          </p>
          <div className="flex items-center gap-1 p-1 rounded-full border border-[#2b2926]/20 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18]">
            <button
              type="button"
              onClick={() => onChangeReadingFontSize('standard')}
              className={`px-3 py-1 text-xs font-semibold rounded-full cursor-pointer ${
                readingFontSize === 'standard'
                  ? 'bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926]'
                  : 'text-[#5c5852] dark:text-[#b5afa4]'
              }`}
            >
              标准
            </button>
            <button
              type="button"
              onClick={() => onChangeReadingFontSize('large')}
              className={`px-3 py-1 text-xs font-semibold rounded-full cursor-pointer ${
                readingFontSize === 'large'
                  ? 'bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926]'
                  : 'text-[#5c5852] dark:text-[#b5afa4]'
              }`}
            >
              偏大
            </button>
          </div>
        </div>

        {/* Background Music Controls (moved from main canvas into Settings) */}
        <section
          data-testid="settings-music-section"
          data-music-status={playbackStatus}
          data-track-id={currentTrack.id}
          aria-label="背景纯音乐设置"
          className="pt-4 border-t border-dashed border-[#2b2926]/15 dark:border-white/15 space-y-3"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-sm font-semibold text-[#2b2926] dark:text-[#f5f2e8] flex items-center gap-1.5">
                <Music className="w-3.5 h-3.5 text-[#b45309] dark:text-[#fbbf24]" aria-hidden="true" />
                <span>背景纯音乐</span>
              </p>
              <p className="text-[11px] text-[#5c5852] dark:text-[#b5afa4] mt-0.5">
                {isDucked
                  ? '朗读英文词汇时已自动暂避'
                  : '关闭设置弹窗后仍会在后台持续播放'}
              </p>
            </div>

            <button
              type="button"
              onClick={toggleLoop}
              aria-label={
                musicState.loopMode === 'track'
                  ? '当前：单曲循环（点击切换列表循环）'
                  : '当前：列表循环（点击切换单曲循环）'
              }
              className="px-2.5 py-1 rounded-full border border-[#2b2926]/20 dark:border-[#524c44] text-[11px] font-medium text-[#5c5852] dark:text-[#b5afa4] hover:border-[#b45309] hover:text-[#b45309] dark:hover:border-[#fbbf24] dark:hover:text-[#fbbf24] inline-flex items-center gap-1 transition-colors shrink-0 cursor-pointer"
            >
              {musicState.loopMode === 'track' ? (
                <Repeat1 className="w-3.5 h-3.5" aria-hidden="true" />
              ) : (
                <Repeat className="w-3.5 h-3.5" aria-hidden="true" />
              )}
              <span>{musicState.loopMode === 'track' ? '单曲' : '连播'}</span>
            </button>
          </div>

          {audioError && (
            <p className="text-[11px] text-[#9a3412] dark:text-[#fca5a5] bg-[#9a3412]/10 rounded-lg px-2.5 py-1.5">
              {audioError}
            </p>
          )}

          {/* Track List */}
          <div
            className="space-y-1.5 rounded-xl border border-[#2b2926]/15 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18] p-2"
            role="list"
            aria-label="纯音乐曲目列表"
          >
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
                      ? 'border-[#b45309] dark:border-[#fbbf24] bg-[#ffffff] dark:bg-[#24211d]'
                      : 'border-transparent hover:border-[#2b2926]/15 dark:hover:border-white/15 hover:bg-[#ffffff]/70 dark:hover:bg-[#24211d]/70'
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

          {/* Transport & Volume */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => stepTrack(-1)}
                aria-label="上一首"
                className="w-8 h-8 rounded-full border border-[#2b2926]/20 dark:border-[#524c44] flex items-center justify-center text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] dark:hover:text-[#f5f2e8] cursor-pointer"
              >
                <SkipBack className="w-3.5 h-3.5" aria-hidden="true" />
              </button>

              <button
                type="button"
                data-testid="music-toggle-btn"
                onClick={togglePlay}
                aria-label={musicState.isUserPlaying ? '暂停音乐' : '播放音乐'}
                className="w-9 h-9 rounded-full bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#141311] flex items-center justify-center hover:opacity-90 transition-opacity cursor-pointer"
              >
                {musicState.isUserPlaying ? (
                  <Pause className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Play className="w-4 h-4 ml-0.5" aria-hidden="true" />
                )}
              </button>

              <button
                type="button"
                onClick={() => stepTrack(1)}
                aria-label="下一首"
                className="w-8 h-8 rounded-full border border-[#2b2926]/20 dark:border-[#524c44] flex items-center justify-center text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] dark:hover:text-[#f5f2e8] cursor-pointer"
              >
                <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>

            <div className="flex items-center gap-2 flex-1 min-w-0">
              <button
                type="button"
                onClick={() =>
                  changeVolume(
                    musicState.volume > 0 ? 0 : lastNonZeroVolRef.current
                  )
                }
                aria-label={musicState.volume === 0 ? '取消静音' : '静音'}
                className="p-1 text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] dark:hover:text-[#f5f2e8] cursor-pointer shrink-0"
              >
                {musicState.volume === 0 ? (
                  <VolumeX className="w-4 h-4" aria-hidden="true" />
                ) : (
                  <Volume2 className="w-4 h-4" aria-hidden="true" />
                )}
              </button>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(musicState.volume * 100)}
                aria-label="背景音乐音量"
                onChange={(e) => changeVolume(Number(e.target.value) / 100)}
                className="w-full h-1.5 accent-[#b45309] dark:accent-[#f59e0b] cursor-pointer"
              />
            </div>
          </div>
        </section>

        {/* Reset Local Progress */}
        <div className="pt-4 border-t border-dashed border-[#2b2926]/15 dark:border-white/15 flex items-center justify-between gap-3">
          <div className="text-sm font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
            学习进度
          </div>
          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="px-3.5 py-1.5 text-xs font-semibold rounded-full border border-[#9a3412]/40 dark:border-[#f87171]/40 text-[#9a3412] dark:text-[#f87171] hover:border-[#9a3412] cursor-pointer whitespace-nowrap"
            >
              重置状态
            </button>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
                className="px-3 py-1.5 text-xs font-semibold rounded-full bg-[#9a3412] text-[#ffffff] cursor-pointer whitespace-nowrap"
              >
                确认重置
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="px-3 py-1.5 text-xs rounded-full border border-[#2b2926]/25 dark:border-[#524c44] cursor-pointer"
              >
                取消
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
