import React from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Eye,
  EyeOff,
  Flame,
  Layers,
  Sparkles,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { StudyFolioVolumeSpec } from '../data/studyFolios';
import {
  DeckFilterMode,
  LearningOutcomeEvent,
  LearningProgressState,
  RecallMaskMode,
  StudyStatsSummary,
  WordOrderMode,
} from '../state/learningProgress';
import { AppViewMode } from './TopBar';

interface StudyFeedbackBannerProps {
  viewMode: AppViewMode;
  progress: LearningProgressState;
  stats: StudyStatsSummary;
  deckFilter: DeckFilterMode;
  filteredCount: number;
  isChallengeHand: boolean;
  activeVolume?: StudyFolioVolumeSpec;
  activeVolumeIndex: number;
  totalVolumes: number;
  lastOutcome: LearningOutcomeEvent | null;
  onChangeFilter: (filter: DeckFilterMode) => void;
  onDrawHand: () => void;
  onExitChallengeHand: () => void;
  onSelectVolume: (idx: number) => void;
  onChangeRecallMask: (mode: RecallMaskMode) => void;
  onChangeWordOrder: (mode: WordOrderMode) => void;
  onToggleSound: () => void;
}

const FILTER_OPTIONS: Array<{ id: DeckFilterMode; label: string }> = [
  { id: 'all', label: '全部' },
  { id: 'unmastered', label: '待学' },
  { id: 'learning', label: '待强化' },
  { id: 'mastered', label: '已掌握' },
];

const MASK_MODE_OPTIONS: Array<{ id: RecallMaskMode; label: string }> = [
  { id: 'off', label: '全显' },
  { id: 'meaning', label: '遮释义' },
  { id: 'word', label: '遮单词' },
];

const ORDER_MODE_OPTIONS: Array<{ id: WordOrderMode; label: string }> = [
  { id: 'sequential', label: '顺序' },
  { id: 'shuffle', label: '乱序' },
];

export const StudyFeedbackBanner: React.FC<StudyFeedbackBannerProps> = ({
  viewMode,
  progress,
  stats,
  deckFilter,
  filteredCount,
  isChallengeHand,
  activeVolume,
  activeVolumeIndex,
  totalVolumes,
  lastOutcome,
  onChangeFilter,
  onDrawHand,
  onExitChallengeHand,
  onSelectVolume,
  onChangeRecallMask,
  onChangeWordOrder,
  onToggleSound,
}) => {
  const dailyPct = Math.min(
    100,
    Math.round((progress.dailyReviewedCount / Math.max(1, progress.dailyGoal)) * 100)
  );

  return (
    <section
      aria-label="学习进度与控制"
      className="w-full border-b border-[#E3E2DC] bg-[#F8F7F3]/90 px-4 sm:px-8 py-2 shrink-0 z-20"
    >
      <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        {/* Left: Clean unboxed readout */}
        {viewMode === 'wordlist' ? (
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#575751]">
            <span className="font-medium text-[#141413] whitespace-nowrap">
              {stats.rankTitle}
            </span>
            <span aria-hidden="true" className="text-[#CFCFC7]">·</span>
            <span className="font-mono-tabular whitespace-nowrap">
              已掌握 <strong className="font-medium text-[#141413]">{stats.masteredCount}</strong>/{stats.totalWords}
            </span>
            <span aria-hidden="true" className="text-[#CFCFC7]">·</span>
            <span className="font-mono-tabular whitespace-nowrap">
              待强化 <strong className="font-medium text-[#9A3412]">{stats.learningCount}</strong>
            </span>
            <span aria-hidden="true" className="hidden sm:inline text-[#CFCFC7]">·</span>
            <span
              data-testid="streak-counter"
              className={`inline-flex items-center gap-1 font-mono-tabular whitespace-nowrap ${
                progress.streak >= 3 ? 'text-[#1E3A8A] font-medium' : 'text-[#575751]'
              }`}
            >
              <Flame className="w-3.5 h-3.5" aria-hidden="true" />
              <span>连胜 ×{progress.streak}</span>
            </span>
            <span aria-hidden="true" className="hidden md:inline text-[#CFCFC7]">·</span>
            <span
              data-testid="xp-counter"
              className="hidden md:inline font-mono-tabular whitespace-nowrap"
            >
              {progress.xp} XP
            </span>
            <span aria-hidden="true" className="hidden lg:inline text-[#CFCFC7]">·</span>
            <span className="hidden lg:inline-flex items-center gap-2 font-mono-tabular whitespace-nowrap">
              <span>今日 {progress.dailyReviewedCount}/{progress.dailyGoal}</span>
              <span
                aria-hidden="true"
                className="inline-block w-14 h-1.5 rounded-full bg-[#E3E2DC] overflow-hidden"
              >
                <span
                  className="block h-full bg-[#1E3A8A] transition-transform duration-200 origin-left"
                  style={{ transform: `scaleX(${dailyPct / 100})` }}
                />
              </span>
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-2.5 text-xs text-[#575751] min-w-0">
            <span className="font-medium text-[#141413] whitespace-nowrap shrink-0">
              图解卷册
            </span>
            <span aria-hidden="true" className="hidden md:inline text-[#CFCFC7]">·</span>
            <span className="hidden md:inline truncate max-w-md">
              {activeVolume?.subtitle}
            </span>
          </div>
        )}

        {/* Right: Mode-specific study controls */}
        <div className="flex flex-wrap items-center gap-2 ml-auto">
          {lastOutcome && (
            <div
              key={`${lastOutcome.id}-${lastOutcome.wordId}`}
              role="status"
              aria-live="polite"
              data-testid="outcome-feedback"
              className={`inline-flex items-center gap-1.5 text-[11px] sm:text-xs font-medium whitespace-nowrap transition-opacity duration-200 ${
                lastOutcome.action === 'mastered'
                  ? 'text-[#1E3A8A]'
                  : 'text-[#9A3412]'
              }`}
            >
              {lastOutcome.milestoneUnlocked ? (
                <>
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>「{lastOutcome.milestoneUnlocked}」 +{lastOutcome.xpDelta} XP</span>
                </>
              ) : lastOutcome.action === 'mastered' ? (
                <span>
                  +{lastOutcome.xpDelta} XP
                  {lastOutcome.impactLabel
                    ? ` · ${lastOutcome.impactLabel}`
                    : lastOutcome.newStreak >= 2
                      ? ` · 连胜 ×${lastOutcome.newStreak}`
                      : ' · 已掌握'}
                </span>
              ) : (
                <span>已加入待强化 · +{lastOutcome.xpDelta} XP</span>
              )}
            </div>
          )}

          {viewMode === 'wordlist' ? (
            <>
              <div
                role="group"
                aria-label="筛选词卡范围"
                className="flex items-center gap-0.5 p-0.5 bg-[#E7E6E0] rounded-md"
              >
                {FILTER_OPTIONS.map((opt) => {
                  const active = !isChallengeHand && deckFilter === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onChangeFilter(opt.id)}
                      aria-pressed={active}
                      className={`px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                        active
                          ? 'bg-[#FFFFFF] text-[#141413] shadow-xs'
                          : 'text-[#64645E] hover:text-[#141413]'
                      }`}
                    >
                      {opt.label}
                      {active ? ` (${filteredCount})` : ''}
                    </button>
                  );
                })}
              </div>

              <button
                type="button"
                onClick={isChallengeHand ? onExitChallengeHand : onDrawHand}
                aria-pressed={isChallengeHand}
                className={`min-h-[32px] px-2.5 py-1 flex items-center gap-1.5 text-[11px] sm:text-xs font-medium rounded-md border transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                  isChallengeHand
                    ? 'border-[#B45309] bg-[#B45309] text-[#FFFFFF]'
                    : 'border-[#DEDED8] bg-[#FFFFFF] text-[#141413] hover:border-[#B45309] hover:text-[#B45309]'
                }`}
              >
                <Layers className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isChallengeHand ? '退出抽卡' : '五连抽词'}</span>
              </button>

              <div
                role="group"
                aria-label="词卡排列顺序"
                className="flex items-center gap-0.5 p-0.5 bg-[#E7E6E0] rounded-md shrink-0"
              >
                {ORDER_MODE_OPTIONS.map((opt) => {
                  const active = !isChallengeHand && progress.wordOrder === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      data-testid={`word-order-${opt.id}`}
                      onClick={() => onChangeWordOrder(opt.id)}
                      aria-pressed={active}
                      title={
                        opt.id === 'shuffle'
                          ? '乱序排列（再次点击可重新洗牌）'
                          : '按词表原顺序排列'
                      }
                      className={`px-2 py-1 text-[11px] sm:text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                        active
                          ? 'bg-[#FFFFFF] text-[#141413] shadow-xs'
                          : 'text-[#64645E] hover:text-[#141413]'
                      }`}
                    >
                      {opt.label}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={activeVolumeIndex <= 0}
                onClick={() => onSelectVolume(activeVolumeIndex - 1)}
                aria-label="上一卷"
                className="min-h-[32px] px-2 py-1 inline-flex items-center gap-1 text-xs font-medium rounded-md border border-[#DEDED8] bg-[#FFFFFF] text-[#141413] hover:border-[#141413] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">上一卷</span>
              </button>

              <span className="font-mono-tabular text-xs font-medium text-[#141413] px-1.5 whitespace-nowrap">
                卷 {activeVolume?.number ?? 'I'} · {activeVolume?.title ?? '408 数据结构图解'} ({activeVolumeIndex + 1}/{totalVolumes})
              </span>

              <button
                type="button"
                disabled={activeVolumeIndex >= totalVolumes - 1}
                onClick={() => onSelectVolume(activeVolumeIndex + 1)}
                aria-label="下一卷"
                className="min-h-[32px] px-2 py-1 inline-flex items-center gap-1 text-xs font-medium rounded-md border border-[#DEDED8] bg-[#FFFFFF] text-[#141413] hover:border-[#141413] disabled:opacity-40 disabled:pointer-events-none cursor-pointer"
              >
                <span className="hidden sm:inline">下一卷</span>
                <ChevronRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}

          {viewMode === 'wordlist' && (
            <div
              role="group"
              aria-label="单词双向遮盖模式"
              className="flex items-center gap-0.5 p-0.5 bg-[#E7E6E0] rounded-md shrink-0"
            >
              <span className="px-1.5 text-[#575751]" aria-hidden="true">
                {progress.recallMask === 'off' ? (
                  <Eye className="w-3.5 h-3.5" />
                ) : (
                  <EyeOff className="w-3.5 h-3.5 text-[#1E3A8A]" />
                )}
              </span>
              {MASK_MODE_OPTIONS.map((opt) => {
                const active = progress.recallMask === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    data-testid={`mask-mode-${opt.id}`}
                    onClick={() => onChangeRecallMask(opt.id)}
                    aria-pressed={active}
                    className={`px-2 sm:px-2.5 py-1 text-[11px] sm:text-xs font-medium rounded transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A] ${
                      active
                        ? opt.id === 'off'
                          ? 'bg-[#FFFFFF] text-[#141413] shadow-xs'
                          : 'bg-[#1E3A8A] text-[#FFFFFF] shadow-xs'
                        : 'text-[#64645E] hover:text-[#141413]'
                    }`}
                  >
                    {opt.label}
                  </button>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={onToggleSound}
            aria-pressed={progress.soundEnabled}
            aria-label={progress.soundEnabled ? '关闭学习音效' : '开启学习音效'}
            title={progress.soundEnabled ? '音效已开启' : '音效已关闭'}
            className="w-8 h-8 flex items-center justify-center rounded-md border border-[#DEDED8] bg-[#FFFFFF] text-[#575751] hover:text-[#141413] hover:border-[#141413] transition-colors shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-[#1E3A8A]"
          >
            {progress.soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
};
