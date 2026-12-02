import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookmarkCheck,
  Check,
  CheckCircle2,
  ClipboardCheck,
  FileUp,
  RotateCcw,
  Star,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { SUBJECTS } from '../../data/knowledgeMockData';
import { MISTAKE_REASON_LABELS } from '../../data/practiceBank';
import {
  addCustomPracticeQuestion,
  getAllPracticeQuestions,
  gradePaperSession,
  gradeQuestion,
  importPracticeQuestionsFromJson,
  markWrongResolved,
  recordWrongQuestion,
  toggleStarredQuestion,
  toggleWrongReason,
  updateWrongNote,
} from '../../state/practiceStore';
import { KnowledgeRoute } from '../../types/knowledge';
import {
  MistakeReason,
  PracticeQuestion,
  PracticeUserState,
  ReadingFontSize,
} from '../../types/practice';
import { MathText } from '../../utils/mathRender';

interface QuizWorkbenchProps {
  initialSubjectId?: string;
  initialMode?: 'all' | 'topic' | 'redo' | 'starred';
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

export const QuizWorkbench: React.FC<QuizWorkbenchProps> = ({
  initialSubjectId,
  initialMode = 'all',
  practiceState,
  onUpdatePracticeState,
  onNavigate,
}) => {
  const [subjectFilter, setSubjectFilter] = useState<string>(
    initialSubjectId || 'all'
  );
  const [mode, setMode] = useState<'all' | 'topic' | 'redo' | 'starred'>(
    initialMode
  );
  const [selectedTopic, setSelectedTopic] = useState<string>('all');
  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [subjectiveScores, setSubjectiveScores] = useState<
    Record<string, boolean>
  >({});
  const [submittedResults, setSubmittedResults] = useState<Record<
    string,
    boolean | null
  > | null>(null);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const loggedWrongSessionRef = React.useRef<Set<string>>(new Set());
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);

  // Upload form state
  const [uploadSubject, setUploadSubject] = useState<string>('math-1');
  const [uploadTopic, setUploadTopic] = useState<string>('自传专题');
  const [uploadStem, setUploadStem] = useState<string>('');
  const [uploadOptionsRaw, setUploadOptionsRaw] = useState<string>(
    'A. \nB. \nC. \nD. '
  );
  const [uploadAnswer, setUploadAnswer] = useState<string>('A');
  const [uploadAnalysis, setUploadAnalysis] = useState<string>('');
  const [uploadImageUrl, setUploadImageUrl] = useState<string>('');
  const [jsonInput, setJsonInput] = useState<string>('');
  const [uploadMsg, setUploadMsg] = useState<string>('');

  useEffect(() => {
    if (initialSubjectId) setSubjectFilter(initialSubjectId);
  }, [initialSubjectId]);

  useEffect(() => {
    setMode(initialMode);
  }, [initialMode]);

  const allQuestions = useMemo(
    () => getAllPracticeQuestions(practiceState),
    [practiceState]
  );

  const availableTopics = useMemo(() => {
    const set = new Set<string>();
    for (const q of allQuestions) {
      if (subjectFilter === 'all' || q.subjectId === subjectFilter) {
        set.add(q.topic);
      }
    }
    return Array.from(set);
  }, [allQuestions, subjectFilter]);

  const filteredQuestions = useMemo(() => {
    return allQuestions.filter((q) => {
      if (subjectFilter !== 'all' && q.subjectId !== subjectFilter) {
        return false;
      }
      if (mode === 'redo') {
        const entry = practiceState.wrongbook[q.id];
        return Boolean(entry && !entry.resolved);
      }
      if (mode === 'starred') {
        return Boolean(practiceState.starredQuestionIds[q.id]);
      }
      if (mode === 'topic' && selectedTopic !== 'all') {
        return q.topic === selectedTopic;
      }
      return true;
    });
  }, [allQuestions, mode, practiceState.starredQuestionIds, practiceState.wrongbook, selectedTopic, subjectFilter]);

  const safeIndex = Math.min(
    currentIdx,
    Math.max(0, filteredQuestions.length - 1)
  );
  const currentQ: PracticeQuestion | undefined = filteredQuestions[safeIndex];
  const fontSize: ReadingFontSize = practiceState.readingFontSize;

  const resetSession = (nextMode?: 'all' | 'topic' | 'redo' | 'starred') => {
    if (nextMode) setMode(nextMode);
    setCurrentIdx(0);
    setAnswers({});
    setSubjectiveScores({});
    setSubmittedResults(null);
    setRevealedIds({});
    loggedWrongSessionRef.current.clear();
  };

  const toggleMultiOption = (qId: string, letter: string) => {
    const prev = answers[qId] ?? '';
    const chars = prev.split('').filter(Boolean);
    const next = chars.includes(letter)
      ? chars.filter((c) => c !== letter).sort().join('')
      : [...chars, letter].sort().join('');
    setAnswers((p) => ({ ...p, [qId]: next }));
  };

  const handleSubmitPaper = () => {
    if (filteredQuestions.length === 0) return;
    const subjectLabel =
      subjectFilter === 'all'
        ? '11408 综合练习'
        : SUBJECTS.find((s) => s.id === subjectFilter)?.name ?? '专项练习';
    const modeLabel =
      mode === 'redo'
        ? '错题重做'
        : mode === 'starred'
          ? '重点题复盘'
          : mode === 'topic' && selectedTopic !== 'all'
            ? selectedTopic
            : '真题练习';

    const { record, wrongIds, results } = gradePaperSession(
      filteredQuestions,
      answers,
      subjectiveScores,
      `${subjectLabel} · ${modeLabel}`,
      subjectFilter
    );

    setSubmittedResults(results);
    const allRevealed: Record<string, boolean> = {};
    for (const q of filteredQuestions) {
      if (results[q.id] !== null) {
        allRevealed[q.id] = true;
      }
    }
    setRevealedIds((prev) => ({ ...prev, ...allRevealed }));

    const newWrongIds = wrongIds.filter(
      (id) => !loggedWrongSessionRef.current.has(id)
    );
    for (const id of newWrongIds) {
      loggedWrongSessionRef.current.add(id);
    }

    onUpdatePracticeState((prev) => {
      let next: PracticeUserState = {
        ...prev,
        scoreRecords: [record, ...prev.scoreRecords].slice(0, 15),
      };
      for (const wId of newWrongIds) {
        next = recordWrongQuestion(next, wId, 'concept');
      }
      if (mode === 'redo') {
        for (const q of filteredQuestions) {
          if (results[q.id] === true && next.wrongbook[q.id]) {
            next = markWrongResolved(next, q.id, true);
          }
        }
      }
      return next;
    });
  };

  const handleImageFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setUploadImageUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleCreateCustomQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadStem.trim()) {
      setUploadMsg('请填写题目内容。');
      return;
    }
    const opts = uploadOptionsRaw
      .split('\n')
      .map((s) => s.trim())
      .filter((s) => s.length > 2);

    const newQ: PracticeQuestion = {
      id: `pq-custom-${Date.now()}`,
      subjectId: uploadSubject,
      paperLabel: '自传题库',
      year: 2026,
      topic: uploadTopic.trim() || '自传专题',
      kind: opts.length >= 2 ? 'choice' : 'subjective',
      stem: uploadStem.trim(),
      options: opts.length >= 2 ? opts : undefined,
      answer: uploadAnswer.trim() || 'A',
      analysis: uploadAnalysis.trim() || '个人自传题目解析',
      imageUrl: uploadImageUrl || undefined,
      isCustom: true,
    };

    onUpdatePracticeState((prev) => addCustomPracticeQuestion(prev, newQ));
    setUploadStem('');
    setUploadAnalysis('');
    setUploadImageUrl('');
    setUploadMsg('已加入个人自传题库，可直接练习。');
    setTimeout(() => {
      setShowUploadModal(false);
      setUploadMsg('');
    }, 600);
  };

  const handleImportJson = () => {
    if (!jsonInput.trim()) return;
    let importedCount = 0;
    let errorMsg: string | undefined;
    onUpdatePracticeState((prev) => {
      const res = importPracticeQuestionsFromJson(prev, jsonInput);
      importedCount = res.importedCount;
      errorMsg = res.error;
      return res.nextState;
    });
    if (errorMsg) {
      setUploadMsg(errorMsg);
    } else {
      setUploadMsg(`成功导入 ${importedCount} 道题目。`);
      setJsonInput('');
    }
  };

  const stemTextClass =
    fontSize === 'large'
      ? 'text-base sm:text-lg leading-loose'
      : 'text-sm sm:text-base leading-relaxed';

  const currentWrongEntry = currentQ
    ? practiceState.wrongbook[currentQ.id]
    : undefined;
  const isStarred = currentQ
    ? Boolean(practiceState.starredQuestionIds[currentQ.id])
    : false;
  const isRevealed = currentQ ? Boolean(revealedIds[currentQ.id]) : false;

  const latestRecord = practiceState.scoreRecords[0];

  return (
    <div data-testid="quiz-workbench" className="space-y-6 pb-24">
      {/* Top Bar */}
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
          <div className="inline-flex items-center rounded-full border border-[#2b2926]/25 dark:border-[#524c44] p-0.5 bg-[#fffef2] dark:bg-[#24211d] text-xs">
            <button
              type="button"
              onClick={() =>
                onUpdatePracticeState((p) => ({
                  ...p,
                  readingFontSize: 'standard',
                }))
              }
              className={`px-2.5 py-1 rounded-full font-medium cursor-pointer ${
                fontSize === 'standard'
                  ? 'bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926]'
                  : 'text-[#5c5852] dark:text-[#b5afa4]'
              }`}
            >
              标准字号
            </button>
            <button
              type="button"
              onClick={() =>
                onUpdatePracticeState((p) => ({
                  ...p,
                  readingFontSize: 'large',
                }))
              }
              className={`px-2.5 py-1 rounded-full font-medium cursor-pointer ${
                fontSize === 'large'
                  ? 'bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926]'
                  : 'text-[#5c5852] dark:text-[#b5afa4]'
              }`}
            >
              大字号
            </button>
          </div>

          <button
            type="button"
            onClick={() => onNavigate({ view: 'wrongbook' })}
            className="min-h-[34px] px-3 py-1 inline-flex items-center gap-1.5 rounded-full border border-[#2b2926]/30 dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] text-xs font-semibold text-[#2b2926] dark:text-[#f5f2e8] hover:border-[#b45309] dark:hover:border-[#fbbf24] cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>错题本</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setUploadMsg('');
              setShowUploadModal(true);
            }}
            className="min-h-[34px] px-3.5 py-1 inline-flex items-center gap-1.5 rounded-full bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926] text-xs font-semibold hover:opacity-90 cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-3.5 h-3.5" aria-hidden="true" />
            <span>上传 / 导入题库</span>
          </button>
        </div>
      </div>

      {/* Header & Filters */}
      <header className="rounded-[22px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#fffef2] dark:bg-[#24211d] p-5 sm:p-6 space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
              真题与专项刷题
            </h1>
            <p className="text-xs text-[#5c5852] dark:text-[#b5afa4] mt-1">
              答题卡自动判分、错题一键标记错因并进入重做队列
            </p>
          </div>
          {latestRecord && (
            <div className="text-xs font-mono-tabular text-[#b45309] dark:text-[#fbbf24]">
              最近成绩：{latestRecord.label} · {latestRecord.correctCount}/
              {latestRecord.totalCount}（{latestRecord.score} 分）
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-dashed border-[#2b2926]/15 dark:border-white/15">
          {[
            { id: 'all', label: '全部科目' },
            ...QUIZ_SUBJECTS.map((s) => ({ id: s.id, label: s.name })),
          ].map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                setSubjectFilter(item.id);
                setSelectedTopic('all');
                resetSession();
              }}
              className={`min-h-[32px] px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                subjectFilter === item.id
                  ? 'border-[#2b2926] bg-[#2b2926] text-[#fffef2] dark:border-[#f59e0b] dark:bg-[#f59e0b] dark:text-[#2b2926]'
                  : 'border-[#2b2926]/25 dark:border-[#524c44] bg-[#ffffff] dark:bg-[#1d1b18] text-[#2b2926] dark:text-[#f5f2e8]'
              }`}
            >
              {item.label}
            </button>
          ))}

          <span className="text-[#5c5852] dark:text-[#b5afa4] px-1">|</span>

          {(
            [
              { id: 'all', label: '真题套练' },
              { id: 'topic', label: '按知识点专项' },
              { id: 'redo', label: '错题重做' },
              { id: 'starred', label: '重点题' },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => resetSession(m.id)}
              className={`min-h-[32px] px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                mode === m.id
                  ? 'border-[#b45309] bg-[#f59e0b]/15 text-[#b45309] dark:border-[#fbbf24] dark:text-[#fbbf24]'
                  : 'border-[#2b2926]/20 dark:border-[#524c44] text-[#5c5852] dark:text-[#b5afa4]'
              }`}
            >
              {m.label}
            </button>
          ))}
        </div>

        {mode === 'topic' && (
          <div className="flex flex-wrap items-center gap-2 pt-2">
            <span className="text-xs text-[#5c5852] dark:text-[#b5afa4]">
              知识点筛选：
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedTopic('all');
                setCurrentIdx(0);
              }}
              className={`px-2.5 py-1 rounded-lg text-xs cursor-pointer ${
                selectedTopic === 'all'
                  ? 'bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926] font-semibold'
                  : 'text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926]'
              }`}
            >
              全部知识点
            </button>
            {availableTopics.map((topic) => (
              <button
                key={topic}
                type="button"
                onClick={() => {
                  setSelectedTopic(topic);
                  setCurrentIdx(0);
                }}
                className={`px-2.5 py-1 rounded-lg text-xs cursor-pointer ${
                  selectedTopic === topic
                    ? 'bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926] font-semibold'
                    : 'text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926]'
                }`}
              >
                {topic}
              </button>
            ))}
          </div>
        )}
      </header>

      {filteredQuestions.length === 0 ? (
        <div className="rounded-[22px] border-2 border-dashed border-[#2b2926]/30 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#24211d] p-10 text-center space-y-3">
          <p className="text-sm text-[#5c5852] dark:text-[#b5afa4]">
            {mode === 'redo'
              ? '当前筛选下没有未攻克的错题，太棒了！'
              : mode === 'starred'
                ? '还没有标记重点题，做题时点击右上角星标即可收藏。'
                : '当前筛选下暂无题目。'}
          </p>
          <button
            type="button"
            onClick={() => resetSession('all')}
            className="min-h-[36px] px-4 py-1.5 rounded-full bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926] text-xs font-semibold cursor-pointer"
          >
            切回全部练习
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-[1fr_270px] gap-6 items-start">
          {/* Active Question Card */}
          {currentQ && (
            <article className="rounded-[24px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] p-6 sm:p-7 shadow-[6px_6px_0_#2b2926] dark:shadow-[6px_6px_0_#000000] space-y-5">
              {/* Meta Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-3.5 border-b border-dashed border-[#2b2926]/20 dark:border-white/15">
                <div className="text-xs text-[#5c5852] dark:text-[#b5afa4] flex flex-wrap items-center gap-1.5">
                  <span className="font-mono-tabular font-semibold text-[#b45309] dark:text-[#fbbf24]">
                    第 {String(safeIndex + 1).padStart(2, '0')} /{' '}
                    {String(filteredQuestions.length).padStart(2, '0')} 题
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>{currentQ.paperLabel}</span>
                  <span aria-hidden="true">·</span>
                  <span>{currentQ.topic}</span>
                </div>

                <button
                  type="button"
                  onClick={() =>
                    onUpdatePracticeState((prev) =>
                      toggleStarredQuestion(prev, currentQ.id)
                    )
                  }
                  className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors ${
                    isStarred
                      ? 'bg-[#f59e0b]/15 text-[#b45309] dark:text-[#fbbf24]'
                      : 'text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] dark:hover:text-[#f5f2e8]'
                  }`}
                >
                  <Star
                    className="w-3.5 h-3.5"
                    fill={isStarred ? 'currentColor' : 'none'}
                    aria-hidden="true"
                  />
                  <span>{isStarred ? '已标重点' : '标重点题'}</span>
                </button>
              </div>

              {/* Stem + Optional Uploaded Image */}
              <div className={`${stemTextClass} text-[#2b2926] dark:text-[#f5f2e8] font-medium`}>
                <MathText text={currentQ.stem} />
              </div>

              {currentQ.imageUrl && (
                <div className="rounded-xl border border-[#2b2926]/20 dark:border-[#524c44] overflow-hidden bg-[#fffef2] dark:bg-[#1d1b18] p-2">
                  <img
                    src={currentQ.imageUrl}
                    alt="上传题目图片"
                    className="max-h-72 w-auto mx-auto object-contain rounded"
                  />
                </div>
              )}

              {/* Options or Subjective Self-Score */}
              {currentQ.kind !== 'subjective' && currentQ.options ? (
                <div className="space-y-2.5">
                  {currentQ.options.map((opt) => {
                    const letter = opt.trim().charAt(0).toUpperCase();
                    const selected =
                      currentQ.kind === 'multi'
                        ? (answers[currentQ.id] ?? '').includes(letter)
                        : answers[currentQ.id] === letter;
                    const isCorrectOpt = currentQ.answer
                      .toUpperCase()
                      .includes(letter);

                    let optClass =
                      'border-[#2b2926]/25 dark:border-[#524c44] bg-[#fffef2]/50 dark:bg-[#1d1b18] hover:border-[#b45309] dark:hover:border-[#fbbf24]';
                    if (isRevealed) {
                      if (isCorrectOpt) {
                        optClass =
                          'border-[#0f766e] bg-[#0f766e]/10 dark:border-[#2dd4bf] dark:bg-[#2dd4bf]/10';
                      } else if (selected && !isCorrectOpt) {
                        optClass =
                          'border-[#b91c1c] bg-[#b91c1c]/10 dark:border-[#f87171] dark:bg-[#f87171]/10';
                      }
                    } else if (selected) {
                      optClass =
                        'border-[#2b2926] bg-[#f59e0b]/15 dark:border-[#fbbf24] dark:bg-[#f59e0b]/20';
                    }

                    return (
                      <button
                        key={opt}
                        type="button"
                        onClick={() => {
                          if (currentQ.kind === 'multi') {
                            toggleMultiOption(currentQ.id, letter);
                          } else {
                            setAnswers((p) => ({ ...p, [currentQ.id]: letter }));
                          }
                        }}
                        className={`w-full text-left px-4 py-3 rounded-xl border-2 transition-colors flex items-start gap-3 cursor-pointer ${stemTextClass} ${optClass}`}
                      >
                        <MathText text={opt} />
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-xs text-[#5c5852] dark:text-[#b5afa4]">
                    主观题自评：
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setSubjectiveScores((p) => ({
                        ...p,
                        [currentQ.id]: true,
                      }))
                    }
                    className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                      subjectiveScores[currentQ.id] === true
                        ? 'border-[#0f766e] bg-[#0f766e] text-white'
                        : 'border-[#2b2926]/25 dark:border-[#524c44] text-[#2b2926] dark:text-[#f5f2e8]'
                    }`}
                  >
                    自己做对了
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSubjectiveScores((p) => ({
                        ...p,
                        [currentQ.id]: false,
                      }));
                      onUpdatePracticeState((prev) =>
                        recordWrongQuestion(prev, currentQ.id, 'method')
                      );
                    }}
                    className={`min-h-[34px] px-3 py-1 rounded-full text-xs font-semibold border cursor-pointer ${
                      subjectiveScores[currentQ.id] === false
                        ? 'border-[#b91c1c] bg-[#b91c1c] text-white'
                        : 'border-[#2b2926]/25 dark:border-[#524c44] text-[#2b2926] dark:text-[#f5f2e8]'
                    }`}
                  >
                    没做对 · 记入错题本
                  </button>
                </div>
              )}

              {/* Check Answer / Navigation Strip */}
              <div className="pt-4 border-t border-dashed border-[#2b2926]/20 dark:border-white/15 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    disabled={safeIndex === 0}
                    onClick={() => setCurrentIdx((i) => Math.max(0, i - 1))}
                    className="min-h-[38px] px-3.5 py-1.5 inline-flex items-center gap-1 rounded-full border border-[#2b2926]/30 dark:border-[#524c44] text-xs font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>上一题</span>
                  </button>
                  <button
                    type="button"
                    disabled={safeIndex >= filteredQuestions.length - 1}
                    onClick={() =>
                      setCurrentIdx((i) =>
                        Math.min(filteredQuestions.length - 1, i + 1)
                      )
                    }
                    className="min-h-[38px] px-3.5 py-1.5 inline-flex items-center gap-1 rounded-full border border-[#2b2926]/30 dark:border-[#524c44] text-xs font-semibold disabled:opacity-40 cursor-pointer"
                  >
                    <span>下一题</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const nextRevealed = !isRevealed;
                      setRevealedIds((p) => ({
                        ...p,
                        [currentQ.id]: nextRevealed,
                      }));
                      if (nextRevealed && currentQ.kind !== 'subjective') {
                        const ok = gradeQuestion(
                          currentQ,
                          answers[currentQ.id],
                          subjectiveScores[currentQ.id]
                        );
                        if (
                          ok === false &&
                          answers[currentQ.id] &&
                          !loggedWrongSessionRef.current.has(currentQ.id)
                        ) {
                          loggedWrongSessionRef.current.add(currentQ.id);
                          onUpdatePracticeState((prev) =>
                            recordWrongQuestion(prev, currentQ.id, 'concept')
                          );
                        }
                      }
                    }}
                    className="min-h-[38px] px-4 py-1.5 rounded-full border-2 border-[#2b2926] dark:border-[#524c44] text-xs font-semibold hover:border-[#b45309] dark:hover:border-[#fbbf24] cursor-pointer"
                  >
                    {isRevealed ? '收起解析' : '核对本题答案'}
                  </button>

                  {mode === 'redo' && currentWrongEntry && !currentWrongEntry.resolved && (
                    <button
                      type="button"
                      onClick={() =>
                        onUpdatePracticeState((prev) =>
                          markWrongResolved(prev, currentQ.id, true)
                        )
                      }
                      className="min-h-[38px] px-4 py-1.5 inline-flex items-center gap-1.5 rounded-full bg-[#0f766e] text-white text-xs font-semibold cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>标记已攻克</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Analysis + Mistake Reason Tagging */}
              {isRevealed && (
                <div className="rounded-2xl border border-[#2b2926]/20 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18] p-4 sm:p-5 space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-semibold text-[#0f766e] dark:text-[#2dd4bf]">
                      参考答案：<MathText text={currentQ.answer} />
                    </span>

                    {!currentWrongEntry ? (
                      <button
                        type="button"
                        onClick={() =>
                          onUpdatePracticeState((prev) =>
                            recordWrongQuestion(prev, currentQ.id, 'concept')
                          )
                        }
                        className="text-xs font-semibold text-[#b45309] dark:text-[#fbbf24] hover:underline cursor-pointer"
                      >
                        + 记入错题本
                      </button>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#b45309] dark:text-[#fbbf24]">
                        <BookmarkCheck className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>
                          已在错题本（错 {currentWrongEntry.wrongCount} 次）
                        </span>
                      </span>
                    )}
                  </div>

                  <div className="text-xs sm:text-sm text-[#4b4741] dark:text-[#d5cfc4] leading-relaxed">
                    <MathText text={currentQ.analysis} />
                  </div>

                  {/* Mistake Reason Chips */}
                  <div className="pt-3 border-t border-dashed border-[#2b2926]/15 dark:border-white/15 space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-xs text-[#5c5852] dark:text-[#b5afa4] mr-1">
                        错因标记：
                      </span>
                      {ALL_REASONS.map((reason) => {
                        const active =
                          currentWrongEntry?.reasons.includes(reason) ?? false;
                        return (
                          <button
                            key={reason}
                            type="button"
                            onClick={() =>
                              onUpdatePracticeState((prev) =>
                                toggleWrongReason(prev, currentQ.id, reason)
                              )
                            }
                            className={`px-2.5 py-1 rounded-full text-xs border transition-colors cursor-pointer ${
                              active
                                ? 'border-[#b45309] bg-[#f59e0b]/20 text-[#b45309] dark:border-[#fbbf24] dark:text-[#fbbf24] font-semibold'
                                : 'border-[#2b2926]/20 dark:border-[#524c44] text-[#5c5852] dark:text-[#b5afa4]'
                            }`}
                          >
                            {MISTAKE_REASON_LABELS[reason]}
                          </button>
                        );
                      })}
                    </div>

                    {currentWrongEntry && (
                      <input
                        type="text"
                        value={currentWrongEntry.note}
                        onChange={(e) =>
                          onUpdatePracticeState((prev) =>
                            updateWrongNote(prev, currentQ.id, e.target.value)
                          )
                        }
                        placeholder="写一句错题复盘备注（例如：忘记检验定义域）..."
                        className="w-full px-3 py-1.5 text-xs rounded-lg border border-[#2b2926]/20 dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] text-[#2b2926] dark:text-[#f5f2e8] focus:outline-none focus:border-[#b45309]"
                      />
                    )}
                  </div>
                </div>
              )}
            </article>
          )}

          {/* Answer Sheet Sidebar */}
          <aside className="rounded-[22px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#fffef2] dark:bg-[#24211d] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-base font-semibold text-[#2b2926] dark:text-[#f5f2e8] flex items-center gap-1.5">
                <ClipboardCheck className="w-4 h-4 text-[#b45309] dark:text-[#fbbf24]" aria-hidden="true" />
                <span>答题卡</span>
              </h2>
              <span className="font-mono-tabular text-xs text-[#5c5852] dark:text-[#b5afa4]">
                已答 {Object.keys(answers).length + Object.keys(subjectiveScores).length} /{' '}
                {filteredQuestions.length}
              </span>
            </div>

            <div className="grid grid-cols-5 gap-2">
              {filteredQuestions.map((q, idx) => {
                const isCurrent = idx === safeIndex;
                const hasAns =
                  q.kind === 'subjective'
                    ? subjectiveScores[q.id] !== undefined
                    : Boolean(answers[q.id]);
                const res = submittedResults ? submittedResults[q.id] : undefined;

                let cellClass =
                  'border-[#2b2926]/25 dark:border-[#524c44] bg-[#ffffff] dark:bg-[#1d1b18] text-[#2b2926] dark:text-[#f5f2e8]';
                if (res === true) {
                  cellClass =
                    'border-[#0f766e] bg-[#0f766e] text-white';
                } else if (res === false) {
                  cellClass =
                    'border-[#b91c1c] bg-[#b91c1c] text-white';
                } else if (hasAns) {
                  cellClass =
                    'border-[#b45309] bg-[#f59e0b]/20 text-[#b45309] dark:text-[#fbbf24] font-semibold';
                }

                return (
                  <button
                    key={q.id}
                    type="button"
                    onClick={() => setCurrentIdx(idx)}
                    className={`h-9 rounded-lg border text-xs font-mono-tabular transition-all cursor-pointer ${cellClass} ${
                      isCurrent ? 'ring-2 ring-[#2b2926] dark:ring-[#fbbf24]' : ''
                    }`}
                  >
                    {String(idx + 1).padStart(2, '0')}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              data-testid="submit-paper-btn"
              onClick={handleSubmitPaper}
              className="w-full min-h-[40px] rounded-full bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926] text-xs font-semibold hover:opacity-90 cursor-pointer"
            >
              交卷自动判分并记录错题
            </button>

            {submittedResults && (
              <div className="rounded-xl border border-[#2b2926]/20 dark:border-[#524c44] bg-[#ffffff] dark:bg-[#1d1b18] p-3 text-xs space-y-1">
                <div className="flex items-center gap-1.5 font-semibold text-[#0f766e] dark:text-[#2dd4bf]">
                  <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>
                    答对{' '}
                    {Object.values(submittedResults).filter((v) => v === true).length} /{' '}
                    {filteredQuestions.length} 题
                  </span>
                </div>
                {Object.values(submittedResults).some((v) => v === false) && (
                  <div className="flex items-center gap-1.5 text-[#b91c1c] dark:text-[#f87171]">
                    <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>答错题目已收录至错题本</span>
                  </div>
                )}
                {Object.values(submittedResults).some((v) => v === null) && (
                  <p className="text-[11px] text-[#5c5852] dark:text-[#b5afa4]">
                    未作答题目保持待答状态，未计入错题本。
                  </p>
                )}
              </div>
            )}
          </aside>
        </div>
      )}

      {/* Upload / Import Modal */}
      {showUploadModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="上传题目或导入 JSON 题库"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#2b2926]/55 dark:bg-black/70"
          onClick={() => setShowUploadModal(false)}
        >
          <div
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-[24px] border-2 border-[#2b2926] dark:border-[#524c44] bg-[#ffffff] dark:bg-[#24211d] p-6 shadow-[10px_10px_0_#2b2926] dark:shadow-[10px_10px_0_#000000] space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-dashed border-[#2b2926]/20 dark:border-white/15">
              <h2 className="font-display text-xl font-semibold text-[#2b2926] dark:text-[#f5f2e8]">
                上传题目 / 导入本地题库
              </h2>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                aria-label="关闭上传弹窗"
                className="p-1.5 rounded-full text-[#5c5852] dark:text-[#b5afa4] hover:text-[#2b2926] cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleCreateCustomQuestion} className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">科目</label>
                  <select
                    value={uploadSubject}
                    onChange={(e) => setUploadSubject(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#2b2926]/25 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18]"
                  >
                    {QUIZ_SUBJECTS.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">知识点标签</label>
                  <input
                    type="text"
                    value={uploadTopic}
                    onChange={(e) => setUploadTopic(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#2b2926]/25 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  题干（支持 `$...$` 数学公式）
                </label>
                <textarea
                  rows={2}
                  value={uploadStem}
                  onChange={(e) => setUploadStem(e.target.value)}
                  placeholder="输入题目题干或拍照补充文字说明..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#2b2926]/25 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">
                    选项（每行一个，留空则为解答题）
                  </label>
                  <textarea
                    rows={3}
                    value={uploadOptionsRaw}
                    onChange={(e) => setUploadOptionsRaw(e.target.value)}
                    className="w-full px-3 py-2 text-xs rounded-xl border border-[#2b2926]/25 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18]"
                  />
                </div>
                <div className="space-y-2">
                  <div>
                    <label className="block text-xs font-semibold mb-1">答案</label>
                    <input
                      type="text"
                      value={uploadAnswer}
                      onChange={(e) => setUploadAnswer(e.target.value)}
                      className="w-full px-3 py-2 text-xs rounded-xl border border-[#2b2926]/25 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1">
                      上传题目截图（可选，本地存储）
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageFile}
                      className="block w-full text-xs text-[#5c5852]"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">解析</label>
                <input
                  type="text"
                  value={uploadAnalysis}
                  onChange={(e) => setUploadAnalysis(e.target.value)}
                  placeholder="简要解题思路..."
                  className="w-full px-3 py-2 text-xs rounded-xl border border-[#2b2926]/25 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18]"
                />
              </div>

              <button
                type="submit"
                className="min-h-[38px] px-4 py-1.5 rounded-full bg-[#2b2926] dark:bg-[#f59e0b] text-[#fffef2] dark:text-[#2b2926] text-xs font-semibold cursor-pointer"
              >
                保存到本地题库
              </button>
            </form>

            <div className="pt-4 border-t border-dashed border-[#2b2926]/20 dark:border-white/15 space-y-2">
              <p className="text-xs font-semibold flex items-center gap-1.5">
                <FileUp className="w-3.5 h-3.5" aria-hidden="true" />
                <span>批量导入 JSON 题库（可导入外部 JSON 分片）</span>
              </p>
              <textarea
                rows={3}
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                placeholder='[{"subjectId":"math-1","topic":"极限","stem":"...","options":["A. 1","B. 2"],"answer":"A","analysis":"..."}]'
                className="w-full px-3 py-2 text-xs font-mono rounded-xl border border-[#2b2926]/25 dark:border-[#524c44] bg-[#fffef2] dark:bg-[#1d1b18]"
              />
              <div className="flex items-center justify-between gap-3">
                <button
                  type="button"
                  onClick={handleImportJson}
                  className="min-h-[34px] px-3.5 py-1 rounded-full border border-[#2b2926]/30 dark:border-[#524c44] text-xs font-semibold cursor-pointer"
                >
                  导入 JSON
                </button>
                {uploadMsg && (
                  <span className="text-xs text-[#b45309] dark:text-[#fbbf24]">
                    {uploadMsg}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
