import React, { useMemo, useState } from 'react';
import {
  ArrowLeft,
  Check,
  Download,
  Play,
  Star,
  Trash2,
} from 'lucide-react';
import { SUBJECTS } from '../../data/knowledgeMockData';
import { MISTAKE_REASON_LABELS } from '../../data/practiceBank';
import {
  exportPracticeBackupJson,
  getAllPracticeQuestions,
  markWrongResolved,
  removeWrongEntry,
  toggleStarredQuestion,
  toggleWrongReason,
  updateWrongNote,
} from '../../state/practiceStore';
import { KnowledgeRoute } from '../../types/knowledge';
import { MistakeReason, PracticeUserState } from '../../types/practice';
import { MathText } from '../../utils/mathRender';

interface WrongbookViewProps {
  initialSubjectId?: string;
  practiceState: PracticeUserState;
  onUpdatePracticeState: (
    updater: (prev: PracticeUserState) => PracticeUserState
  ) => void;
  onNavigate: (route: KnowledgeRoute) => void;
}

const QUIZ_SUBJECTS = SUBJECTS.filter((s) =>
  ['math-1', 'cs-408', 'politics'].includes(s.id)
);

const ALL_REASONS: MistakeReason[] = [
  'concept',
  'calculation',
  'misread',
  'method',
  'memory',
];

export const WrongbookView: React.FC<WrongbookViewProps> = ({
  initialSubjectId,
  practiceState,
  onUpdatePracticeState,
  onNavigate,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<string>(
    initialSubjectId || 'all'
  );
  const [reasonFilter, setReasonFilter] = useState<MistakeReason | 'all'>('all');
  const [onlyUnresolved, setOnlyUnresolved] = useState<boolean>(true);
  const [onlyStarred, setOnlyStarred] = useState<boolean>(false);
  const [exportNotice, setExportNotice] = useState<string>('');

  const allQuestions = useMemo(
    () => getAllPracticeQuestions(practiceState),
    [practiceState]
  );

  const items = useMemo(() => {
    const qMap = new Map(allQuestions.map((q) => [q.id, q]));
    return Object.values(practiceState.wrongbook)
      .map((entry) => ({ entry, question: qMap.get(entry.questionId) }))
      .filter(
        (
          item
        ): item is {
          entry: PracticeUserState['wrongbook'][string];
          question: NonNullable<typeof item.question>;
        } => Boolean(item.question)
      )
      .filter(({ entry, question }) => {
        if (subjectFilter !== 'all' && question.subjectId !== subjectFilter) {
          return false;
        }
        if (reasonFilter !== 'all' && !entry.reasons.includes(reasonFilter)) {
          return false;
        }
        if (onlyUnresolved && entry.resolved) return false;
        if (onlyStarred && !practiceState.starredQuestionIds[question.id]) {
          return false;
        }
        return true;
      });
  }, [
    allQuestions,
    onlyStarred,
    onlyUnresolved,
    practiceState.starredQuestionIds,
    practiceState.wrongbook,
    reasonFilter,
    subjectFilter,
  ]);

  const handleExport = () => {
    const json = exportPracticeBackupJson(practiceState);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `11408-wrongbook-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setExportNotice('已导出错题与进度 JSON 备份');
    setTimeout(() => setExportNotice(''), 2500);
  };

  return (
    <div data-testid="wrongbook-view" className="space-y-6 pb-24">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => onNavigate({ view: 'system', systemId: '11408' })}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] dark:hover:text-[#f5f2e8] cursor-pointer whitespace-nowrap"
        >
          <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
          <span>返回 11408 考研</span>
        </button>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="min-h-[36px] px-3.5 py-1.5 inline-flex items-center gap-1.5 rounded-full border border-[#2b2926]/30 dark:border-[#524c44] text-xs font-semibold hover:border-[#b45309] dark:hover:border-[#fbbf24] cursor-pointer whitespace-nowrap"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
            <span>导出备份 JSON</span>
          </button>

          <button
            type="button"
            onClick={() =>
              onNavigate({
                view: 'practice-quiz',
                subjectId: subjectFilter === 'all' ? undefined : subjectFilter,
                mode: 'redo',
              })
            }
            className="min-h-[36px] px-4 py-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926] text-xs font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" aria-hidden="true" />
            <span>一键错题重做</span>
          </button>
        </div>
      </div>

      {exportNotice && (
        <p className="text-xs font-semibold text-[#0f766e] dark:text-[#2dd4bf]">
          {exportNotice}
        </p>
      )}

      {/* Header & Filters */}
      <header className="rounded-[22px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#fffef2] dark:bg-[#24211d] p-5 sm:p-6 space-y-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
            错题本与重点题复盘
          </h1>
          <p className="text-xs text-[#5c5852] dark:text-[#b5afa4] mt-1">
            按科目与错因筛选，补全复盘备注后一键重练
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-dashed border-[#2b2926]/15 dark:border-white/15">
          {[
            { id: 'all', label: '全部科目' },
            ...QUIZ_SUBJECTS.map((s) => ({ id: s.id, label: s.name })),
          ].map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setSubjectFilter(s.id)}
              className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                subjectFilter === s.id
                  ? 'border-[#2b2926] bg-[#2b2926] text-[#fffef2] dark:border-[#f59e0b] dark:bg-[#f59e0b] dark:text-[#2b2926]'
                  : 'border-[#2b2926]/25 dark:border-[#524c44] bg-[#ffffff] dark:bg-[#1d1b18]'
              }`}
            >
              {s.label}
            </button>
          ))}

          <span className="text-[#5c5852] px-1">|</span>

          <button
            type="button"
            onClick={() => setOnlyUnresolved((v) => !v)}
            className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
              onlyUnresolved
                ? 'border-[#b45309] bg-[#f59e0b]/15 text-[#b45309] dark:border-[#fbbf24] dark:text-[#fbbf24]'
                : 'border-[#2b2926]/20 dark:border-[#524c44] text-[#5c5852] dark:text-[#b5afa4]'
            }`}
          >
            仅看未攻克
          </button>

          <button
            type="button"
            onClick={() => setOnlyStarred((v) => !v)}
            className={`px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
              onlyStarred
                ? 'border-[#b45309] bg-[#f59e0b]/15 text-[#b45309] dark:border-[#fbbf24] dark:text-[#fbbf24]'
                : 'border-[#2b2926]/20 dark:border-[#524c44] text-[#5c5852] dark:text-[#b5afa4]'
            }`}
          >
            仅看重点题
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-[#5c5852] dark:text-[#b5afa4] mr-1">
            错因筛选：
          </span>
          <button
            type="button"
            onClick={() => setReasonFilter('all')}
            className={`px-2.5 py-1 rounded-full text-xs cursor-pointer ${
              reasonFilter === 'all'
                ? 'bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926] font-semibold'
                : 'text-[#5c5852] dark:text-[#b5afa4]'
            }`}
          >
            全部
          </button>
          {ALL_REASONS.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setReasonFilter(r)}
              className={`px-2.5 py-1 rounded-full text-xs cursor-pointer ${
                reasonFilter === r
                  ? 'bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926] font-semibold'
                  : 'text-[#5c5852] dark:text-[#b5afa4]'
              }`}
            >
              {MISTAKE_REASON_LABELS[r]}
            </button>
          ))}
        </div>
      </header>

      {items.length === 0 ? (
        <div className="rounded-[22px] border-2 border-dashed border-[#2b2926]/30 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#24211d] p-10 text-center space-y-3">
          <p className="text-sm text-[#5c5852] dark:text-[#b5afa4]">
            当前筛选下暂无错题记录。
          </p>
          <button
            type="button"
            onClick={() => onNavigate({ view: 'practice-quiz' })}
            className="min-h-[36px] px-4 py-1.5 rounded-full bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926] text-xs font-semibold cursor-pointer"
          >
            前往刷题工作台
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          {items.map(({ entry, question }) => {
            const subjectName =
              SUBJECTS.find((s) => s.id === question.subjectId)?.name ?? '11408';
            const starred = Boolean(
              practiceState.starredQuestionIds[question.id]
            );

            return (
              <article
                key={question.id}
                className="rounded-[20px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] p-5 sm:p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-dashed border-[#2b2926]/15 dark:border-white/15">
                  <div className="text-xs text-[#5c5852] dark:text-[#b5afa4] flex flex-wrap items-center gap-1.5">
                    <span className="font-semibold text-[#b45309] dark:text-[#fbbf24]">
                      {subjectName}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{question.topic}</span>
                    <span aria-hidden="true">·</span>
                    <span>错 {entry.wrongCount} 次</span>
                    <span aria-hidden="true">·</span>
                    <span>{entry.lastWrongAt}</span>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePracticeState((prev) =>
                          toggleStarredQuestion(prev, question.id)
                        )
                      }
                      className={`inline-flex items-center gap-1 text-xs font-semibold cursor-pointer ${
                        starred
                          ? 'text-[#b45309] dark:text-[#fbbf24]'
                          : 'text-[#5c5852] dark:text-[#b5afa4]'
                      }`}
                    >
                      <Star
                        className="w-3.5 h-3.5"
                        fill={starred ? 'currentColor' : 'none'}
                        aria-hidden="true"
                      />
                      <span>{starred ? '重点' : '标重点'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePracticeState((prev) =>
                          markWrongResolved(prev, question.id, !entry.resolved)
                        )
                      }
                      className={`px-2.5 py-1 rounded-full text-xs font-semibold border cursor-pointer inline-flex items-center gap-1 ${
                        entry.resolved
                          ? 'border-[#0f766e] bg-[#0f766e] text-white'
                          : 'border-[#2b2926]/25 dark:border-[#524c44]'
                      }`}
                    >
                      <Check className="w-3 h-3" aria-hidden="true" />
                      <span>{entry.resolved ? '已攻克' : '标记攻克'}</span>
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePracticeState((prev) =>
                          removeWrongEntry(prev, question.id)
                        )
                      }
                      aria-label="移出错题本"
                      className="p-1.5 text-[#5c5852] hover:text-[#b91c1c] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <div className="text-sm sm:text-base font-medium text-[#2b2926] dark:text-[#f5f2e8] leading-relaxed">
                  <MathText text={question.stem} />
                </div>

                <div className="rounded-xl bg-[#fffef2] dark:bg-[#1d1b18] border border-[#2b2926]/15 dark:border-[#524c44] p-3.5 text-xs space-y-1.5">
                  <p className="font-semibold text-[#0f766e] dark:text-[#2dd4bf]">
                    答案：<MathText text={question.answer} />
                  </p>
                  <p className="text-[#4b4741] dark:text-[#d5cfc4] leading-relaxed">
                    <MathText text={question.analysis} />
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-xs text-[#5c5852] dark:text-[#b5afa4]">
                    错因：
                  </span>
                  {ALL_REASONS.map((r) => {
                    const active = entry.reasons.includes(r);
                    return (
                      <button
                        key={r}
                        type="button"
                        onClick={() =>
                          onUpdatePracticeState((prev) =>
                            toggleWrongReason(prev, question.id, r)
                          )
                        }
                        className={`px-2.5 py-1 rounded-full text-xs border cursor-pointer ${
                          active
                            ? 'border-[#b45309] bg-[#f59e0b]/20 text-[#b45309] dark:border-[#fbbf24] dark:text-[#fbbf24] font-semibold'
                            : 'border-[#2b2926]/20 dark:border-[#524c44] text-[#5c5852] dark:text-[#b5afa4]'
                        }`}
                      >
                        {MISTAKE_REASON_LABELS[r]}
                      </button>
                    );
                  })}
                </div>

                <input
                  type="text"
                  value={entry.note}
                  onChange={(e) =>
                    onUpdatePracticeState((prev) =>
                      updateWrongNote(prev, question.id, e.target.value)
                    )
                  }
                  placeholder="添加个人错题复盘备注..."
                  className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#2b2926]/20 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18] text-[#2b2926] dark:text-[#f5f2e8] focus:outline-none focus:border-[#b45309]"
                />
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
