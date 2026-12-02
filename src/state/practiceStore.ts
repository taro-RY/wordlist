import {
  PASSAGE_EXTRA_LEXICON,
  PRACTICE_QUESTIONS,
} from '../data/practiceBank';
import { WORDLIST_CARDS } from '../data/wordlist';
import {
  LexiconEntry,
  MistakeReason,
  PracticeQuestion,
  PracticeUserState,
  QuizScoreRecord,
  ReadingFontSize,
  SavedReadingWord,
} from '../types/practice';
import { cleanDefinition } from './learningProgress';

export const PRACTICE_STORAGE_KEY = 'kf_practice_state_v1';

const WORDLIST_MAP = new Map<string, { word: string; phonetic: string; meaning: string }>();
for (const card of WORDLIST_CARDS) {
  WORDLIST_MAP.set(card.word.toLowerCase(), {
    word: card.word,
    phonetic: card.phonetic || '',
    meaning: cleanDefinition(card.definition),
  });
}

export function createDefaultPracticeState(): PracticeUserState {
  return {
    wrongbook: {
      'pq-408-2024-cache': {
        questionId: 'pq-408-2024-cache',
        wrongCount: 1,
        reasons: ['calculation'],
        note: '注意 4 路组相联要先用总行数除以 4 得到组数，再算组号位数。',
        lastWrongAt: '2026-12-01',
        resolved: false,
      },
    },
    starredQuestionIds: {
      'pq-math-2025-limit': true,
      'pq-408-2024-cache': true,
    },
    savedWords: {},
    scoreRecords: [],
    customQuestions: [],
    readingFontSize: 'standard',
    recentPassageIds: [],
  };
}

export function loadPracticeState(): PracticeUserState {
  const defaults = createDefaultPracticeState();
  if (typeof window === 'undefined' || !window.localStorage) return defaults;
  try {
    const raw = window.localStorage.getItem(PRACTICE_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<PracticeUserState>;
    return {
      wrongbook:
        parsed.wrongbook && typeof parsed.wrongbook === 'object'
          ? parsed.wrongbook
          : defaults.wrongbook,
      starredQuestionIds:
        parsed.starredQuestionIds && typeof parsed.starredQuestionIds === 'object'
          ? parsed.starredQuestionIds
          : defaults.starredQuestionIds,
      savedWords:
        parsed.savedWords && typeof parsed.savedWords === 'object'
          ? parsed.savedWords
          : defaults.savedWords,
      scoreRecords: Array.isArray(parsed.scoreRecords)
        ? parsed.scoreRecords
        : defaults.scoreRecords,
      customQuestions: Array.isArray(parsed.customQuestions)
        ? parsed.customQuestions
        : defaults.customQuestions,
      readingFontSize:
        parsed.readingFontSize === 'large' ? 'large' : 'standard',
      recentPassageIds: Array.isArray(parsed.recentPassageIds)
        ? parsed.recentPassageIds.filter((x): x is string => typeof x === 'string')
        : defaults.recentPassageIds,
    };
  } catch {
    return defaults;
  }
}

export function savePracticeState(state: PracticeUserState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(PRACTICE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors
  }
}

export function getAllPracticeQuestions(
  state: PracticeUserState
): PracticeQuestion[] {
  return [...state.customQuestions, ...PRACTICE_QUESTIONS];
}

export function normalizeChoiceAnswer(ans: string): string {
  return ans
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .split('')
    .filter((ch, idx, arr) => arr.indexOf(ch) === idx)
    .sort()
    .join('');
}

export function gradeQuestion(
  question: PracticeQuestion,
  userAnswer: string | undefined,
  subjectiveSelfCorrect?: boolean
): boolean | null {
  if (question.kind === 'subjective') {
    return typeof subjectiveSelfCorrect === 'boolean'
      ? subjectiveSelfCorrect
      : null;
  }
  if (!userAnswer || !userAnswer.trim()) return null;
  return normalizeChoiceAnswer(userAnswer) === normalizeChoiceAnswer(question.answer);
}

export function gradePaperSession(
  questions: PracticeQuestion[],
  answers: Record<string, string>,
  subjectiveSelfScores: Record<string, boolean>,
  label: string,
  subjectId: string,
  completedAt = new Date().toISOString().slice(0, 10)
): {
  record: QuizScoreRecord;
  wrongIds: string[];
  results: Record<string, boolean | null>;
} {
  let correctCount = 0;
  const wrongIds: string[] = [];
  const results: Record<string, boolean | null> = {};

  for (const q of questions) {
    const graded = gradeQuestion(q, answers[q.id], subjectiveSelfScores[q.id]);
    results[q.id] = graded;
    if (graded === true) {
      correctCount += 1;
    } else if (graded === false) {
      wrongIds.push(q.id);
    }
  }

  const totalCount = questions.length;
  const score =
    totalCount > 0 ? Math.round((correctCount / totalCount) * 100) : 0;

  return {
    record: {
      id: `rec-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      label,
      subjectId,
      score,
      maxScore: 100,
      correctCount,
      totalCount,
      completedAt,
    },
    wrongIds,
    results,
  };
}

export function recordWrongQuestion(
  state: PracticeUserState,
  questionId: string,
  reason: MistakeReason = 'concept',
  note?: string,
  dateStr = new Date().toISOString().slice(0, 10)
): PracticeUserState {
  const existing = state.wrongbook[questionId];
  const reasons = existing
    ? existing.reasons.includes(reason)
      ? existing.reasons
      : [...existing.reasons, reason]
    : [reason];

  return {
    ...state,
    wrongbook: {
      ...state.wrongbook,
      [questionId]: {
        questionId,
        wrongCount: (existing?.wrongCount ?? 0) + 1,
        reasons,
        note: note !== undefined ? note : (existing?.note ?? ''),
        lastWrongAt: dateStr,
        resolved: false,
      },
    },
  };
}

export function toggleWrongReason(
  state: PracticeUserState,
  questionId: string,
  reason: MistakeReason,
  dateStr = new Date().toISOString().slice(0, 10)
): PracticeUserState {
  const existing = state.wrongbook[questionId];
  if (!existing) {
    return recordWrongQuestion(state, questionId, reason, '', dateStr);
  }
  const has = existing.reasons.includes(reason);
  const nextReasons = has
    ? existing.reasons.filter((r) => r !== reason)
    : [...existing.reasons, reason];

  return {
    ...state,
    wrongbook: {
      ...state.wrongbook,
      [questionId]: {
        ...existing,
        reasons: nextReasons.length > 0 ? nextReasons : [reason],
      },
    },
  };
}

export function updateWrongNote(
  state: PracticeUserState,
  questionId: string,
  note: string
): PracticeUserState {
  const existing = state.wrongbook[questionId];
  if (!existing) return state;
  return {
    ...state,
    wrongbook: {
      ...state.wrongbook,
      [questionId]: {
        ...existing,
        note,
      },
    },
  };
}

export function markWrongResolved(
  state: PracticeUserState,
  questionId: string,
  resolved: boolean
): PracticeUserState {
  const existing = state.wrongbook[questionId];
  if (!existing) return state;
  return {
    ...state,
    wrongbook: {
      ...state.wrongbook,
      [questionId]: {
        ...existing,
        resolved,
      },
    },
  };
}

export function removeWrongEntry(
  state: PracticeUserState,
  questionId: string
): PracticeUserState {
  const next = { ...state.wrongbook };
  delete next[questionId];
  return {
    ...state,
    wrongbook: next,
  };
}

export function toggleStarredQuestion(
  state: PracticeUserState,
  questionId: string
): PracticeUserState {
  const next = { ...state.starredQuestionIds };
  if (next[questionId]) {
    delete next[questionId];
  } else {
    next[questionId] = true;
  }
  return {
    ...state,
    starredQuestionIds: next,
  };
}

export function addCustomPracticeQuestion(
  state: PracticeUserState,
  question: PracticeQuestion
): PracticeUserState {
  return {
    ...state,
    customQuestions: [question, ...state.customQuestions],
  };
}

export function importPracticeQuestionsFromJson(
  state: PracticeUserState,
  rawJson: string
): { nextState: PracticeUserState; importedCount: number; error?: string } {
  try {
    const parsed = JSON.parse(rawJson) as unknown;
    let items: unknown[] = [];
    if (Array.isArray(parsed)) {
      items = parsed;
    } else if (
      parsed &&
      typeof parsed === 'object' &&
      'customQuestions' in parsed &&
      Array.isArray((parsed as { customQuestions: unknown[] }).customQuestions)
    ) {
      items = (parsed as { customQuestions: unknown[] }).customQuestions;
    } else {
      return {
        nextState: state,
        importedCount: 0,
        error: 'JSON 需为题目数组，或包含 customQuestions 字段的备份文件。',
      };
    }

    const existingIds = new Set(getAllPracticeQuestions(state).map((q) => q.id));
    const valid: PracticeQuestion[] = [];
    for (const raw of items) {
      if (!raw || typeof raw !== 'object') continue;
      const item = raw as Partial<PracticeQuestion>;
      if (!item.stem || !item.answer) continue;
      const id =
        item.id && !existingIds.has(item.id)
          ? item.id
          : `pq-import-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      existingIds.add(id);
      valid.push({
        id,
        subjectId: item.subjectId || 'math-1',
        paperLabel: item.paperLabel || '导入题库',
        year: typeof item.year === 'number' ? item.year : 2025,
        topic: item.topic || '自定义专题',
        kind:
          item.kind === 'multi' || item.kind === 'subjective'
            ? item.kind
            : 'choice',
        stem: String(item.stem),
        options: Array.isArray(item.options)
          ? item.options.map(String)
          : undefined,
        answer: String(item.answer),
        analysis: item.analysis ? String(item.analysis) : '暂无解析，可自行补充。',
        imageUrl: typeof item.imageUrl === 'string' ? item.imageUrl : undefined,
        isCustom: true,
      });
    }

    if (valid.length === 0) {
      return {
        nextState: state,
        importedCount: 0,
        error: '未找到有效的题目对象（至少需要 stem 与 answer 字段）。',
      };
    }

    return {
      nextState: {
        ...state,
        customQuestions: [...valid, ...state.customQuestions],
      },
      importedCount: valid.length,
    };
  } catch {
    return {
      nextState: state,
      importedCount: 0,
      error: 'JSON 格式解析失败，请检查括号与引号是否完整。',
    };
  }
}

export function exportPracticeBackupJson(state: PracticeUserState): string {
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      version: 1,
      wrongbook: state.wrongbook,
      starredQuestionIds: state.starredQuestionIds,
      savedWords: state.savedWords,
      scoreRecords: state.scoreRecords,
      customQuestions: state.customQuestions,
    },
    null,
    2
  );
}

function candidateLemmaForms(clean: string): string[] {
  const candidates = [clean];
  if (clean.endsWith('ies') && clean.length > 4) {
    candidates.push(`${clean.slice(0, -3)}y`);
  }
  if (clean.endsWith('ied') && clean.length > 4) {
    candidates.push(`${clean.slice(0, -3)}y`);
  }
  if (clean.endsWith('es') && clean.length > 3) {
    candidates.push(clean.slice(0, -2));
  }
  if (clean.endsWith('s') && clean.length > 3) {
    candidates.push(clean.slice(0, -1));
  }
  if (clean.endsWith('ed') && clean.length > 4) {
    candidates.push(clean.slice(0, -2));
    candidates.push(clean.slice(0, -1));
    const stem = clean.slice(0, -2);
    if (stem.length >= 2 && stem[stem.length - 1] === stem[stem.length - 2]) {
      candidates.push(stem.slice(0, -1));
    }
  }
  if (clean.endsWith('ing') && clean.length > 5) {
    const stem = clean.slice(0, -3);
    candidates.push(stem);
    candidates.push(`${stem}e`);
  }
  if (clean.endsWith('ly') && clean.length > 4) {
    candidates.push(clean.slice(0, -2));
  }
  return candidates;
}

export function lookupReadingWord(rawToken: string): LexiconEntry | null {
  const clean = rawToken.toLowerCase().replace(/^[^a-z]+|[^a-z]+$/gi, '');
  if (!clean || clean.length < 2) return null;

  const candidates = candidateLemmaForms(clean);

  for (const cand of candidates) {
    const core = WORDLIST_MAP.get(cand);
    if (core) {
      return {
        word: core.word,
        phonetic: core.phonetic,
        meaning: core.meaning,
        freqCount: PASSAGE_EXTRA_LEXICON[cand]?.freqCount ?? 12,
        inCoreWordlist: true,
      };
    }
    const extra = PASSAGE_EXTRA_LEXICON[cand];
    if (extra) {
      return {
        word: cand,
        phonetic: extra.phonetic,
        meaning: extra.meaning,
        freqCount: extra.freqCount,
        inCoreWordlist: false,
      };
    }
  }

  return null;
}

export function toggleSavedReadingWord(
  state: PracticeUserState,
  entry: LexiconEntry,
  passageId: string,
  dateStr = new Date().toISOString().slice(0, 10)
): PracticeUserState {
  const key = entry.word.toLowerCase();
  const next = { ...state.savedWords };
  if (next[key]) {
    delete next[key];
  } else {
    const saved: SavedReadingWord = {
      word: entry.word,
      phonetic: entry.phonetic,
      meaning: entry.meaning,
      freqLabel: `真题考频 · ${entry.freqCount} 次`,
      passageId,
      savedAt: dateStr,
      inCoreWordlist: entry.inCoreWordlist,
    };
    next[key] = saved;
  }
  return {
    ...state,
    savedWords: next,
  };
}

export function setReadingFontSize(
  state: PracticeUserState,
  readingFontSize: ReadingFontSize
): PracticeUserState {
  return {
    ...state,
    readingFontSize,
  };
}

export function getUnresolvedWrongCount(state: PracticeUserState): number {
  return Object.values(state.wrongbook).filter((entry) => !entry.resolved).length;
}
