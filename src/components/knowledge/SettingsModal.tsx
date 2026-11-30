import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { KnowledgeSettings, ThemeMode } from '../../types/knowledge';

interface SettingsModalProps {
  isOpen: boolean;
  theme: ThemeMode;
  settings: KnowledgeSettings;
  onChangeTheme: (theme: ThemeMode) => void;
  onUpdateSettings: (next: KnowledgeSettings) => void;
  onResetProgress: () => void;
  onReplayIntro: () => void;
  onClose: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  theme,
  settings,
  onChangeTheme,
  onUpdateSettings,
  onResetProgress,
  onReplayIntro,
  onClose,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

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

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Knowledge Folio 设置"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2b2926]/55 dark:bg-black/70"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-[24px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] p-6 shadow-[10px_10px_0_#2b2926] dark:shadow-[10px_10px_0_#000000] space-y-5"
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

        {/* Hide Answer By Default */}
        <div className="flex items-center justify-between gap-4 pt-4 border-t border-dashed border-[#2b2926]/15 dark:border-white/15">
          <p className="text-sm font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
            默认隐藏答案
          </p>
          <button
            type="button"
            role="switch"
            aria-checked={settings.hideAnswerByDefault}
            onClick={() =>
              onUpdateSettings({
                ...settings,
                hideAnswerByDefault: !settings.hideAnswerByDefault,
              })
            }
            className={`w-11 h-6 rounded-full transition-colors p-0.5 cursor-pointer shrink-0 ${
              settings.hideAnswerByDefault
                ? 'bg-[#2b2926] dark:bg-[#f59e0b]'
                : 'bg-[#d6d0c4] dark:bg-[#4a453e]'
            }`}
          >
            <span
              className={`block w-5 h-5 rounded-full bg-[#ffffff] transition-transform ${
                settings.hideAnswerByDefault ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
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

        {/* Replay Editorial Opening Curtain */}
        <div className="flex items-center justify-between gap-4 pt-4 border-t border-dashed border-[#2b2926]/15 dark:border-white/15">
          <p className="text-sm font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
            开场遮幕
          </p>
          <button
            type="button"
            onClick={onReplayIntro}
            className="px-3.5 py-1.5 text-xs font-semibold rounded-full border border-[#2b2926]/25 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18] text-[#2b2926] dark:text-[#f5f2e8] hover:border-[#b45309] dark:hover:border-[#fbbf24] transition-colors cursor-pointer whitespace-nowrap"
          >
            重播开场
          </button>
        </div>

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
