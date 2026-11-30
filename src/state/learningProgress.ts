import { WordCardSpec } from '../data/wordlist';

export type WordMasteryStatus = 'unseen' | 'learning' | 'mastered';
export type DeckFilterMode = 'all' | 'unmastered' | 'learning' | 'mastered';
export type ImpactTier = 'none' | 'breakthrough' | 'combo' | 'milestone';
export type RecallMaskMode = 'off' | 'meaning' | 'word';
export type WordOrderMode = 'sequential' | 'shuffle';

export interface WordRecord {
  status: WordMasteryStatus;
  reviews: number;
  lastReviewedAt: number;
}

export interface LearningProgressState {
  records: Record<string, WordRecord>;
  folioRecords: Record<string, WordMasteryStatus>;
  xp: number;
  streak: number;
  bestStreak: number;
  dailyDate: string;
  dailyReviewedCount: number;
  dailyGoal: number;
  soundEnabled: boolean;
  recallMask: RecallMaskMode;
  wordOrder: WordOrderMode;
}

export interface LearningOutcomeEvent {
  id: number;
  wordId: string;
  action: 'mastered' | 'learning' | 'reset';
  xpDelta: number;
  newStreak: number;
  milestoneUnlocked: string | null;
  impactTier: ImpactTier;
  impactLabel: string | null;
}

export interface StudyStatsSummary {
  totalWords: number;
  masteredCount: number;
  learningCount: number;
  unseenCount: number;
  masteryPercent: number;
  rankTitle: string;
  nextRankThreshold: number | null;
}

export interface FolioSessionSpec {
  id: string;
  number: string;
  title: string;
  subtitle: string;
  cards: WordCardSpec[];
  isReviewQueue?: boolean;
}

export const STORAGE_KEY = 'lexis_folio_learning_progress_v1';
export const DEFAULT_DAILY_GOAL = 20;
export const FOLIO_SESSION_SIZE = 15;
export const HAND_DRAW_COUNT = 5;

export interface RankTier {
  minMastered: number;
  title: string;
}

export const RANK_TIERS: RankTier[] = [
  { minMastered: 0, title: '初启卷' },
  { minMastered: 10, title: '拾穗者' },
  { minMastered: 30, title: '熟稔境' },
  { minMastered: 75, title: '通览册' },
  { minMastered: 140, title: '博识录' },
  { minMastered: 200, title: '全卷通' },
];

export function getLocalDateKey(nowMs: number = Date.now()): string {
  const d = new Date(nowMs);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function cleanDefinition(raw: string): string {
  return raw
    .replace(/\s*\bundefined\b\s*$/i, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

export function normalizeRecallMaskMode(raw: unknown): RecallMaskMode {
  if (raw === 'meaning' || raw === 'word' || raw === 'off') {
    return raw;
  }
  if (raw === true) {
    return 'meaning';
  }
  return 'off';
}

export interface WordCardMaskState {
  hideWord: boolean;
  hideMeaning: boolean;
  isMaskedMode: boolean;
}

export function computeWordCardMask(
  mode: RecallMaskMode,
  revealedOverride?: boolean
): WordCardMaskState {
  if (mode === 'meaning') {
    return {
      hideWord: false,
      hideMeaning: revealedOverride !== true,
      isMaskedMode: true,
    };
  }
  if (mode === 'word') {
    return {
      hideWord: revealedOverride !== true,
      hideMeaning: false,
      isMaskedMode: true,
    };
  }
  return {
    hideWord: false,
    hideMeaning: false,
    isMaskedMode: false,
  };
}

export function createInitialLearningState(
  nowMs: number = Date.now()
): LearningProgressState {
  return {
    records: {},
    folioRecords: {},
    xp: 0,
    streak: 0,
    bestStreak: 0,
    dailyDate: getLocalDateKey(nowMs),
    dailyReviewedCount: 0,
    dailyGoal: DEFAULT_DAILY_GOAL,
    soundEnabled: true,
    recallMask: 'off',
    wordOrder: 'sequential',
  };
}

export function normalizeDailyBucket(
  state: LearningProgressState,
  nowMs: number = Date.now()
): LearningProgressState {
  const today = getLocalDateKey(nowMs);
  if (state.dailyDate === today) return state;
  return {
    ...state,
    dailyDate: today,
    dailyReviewedCount: 0,
  };
}

export function getWordStatus(
  state: LearningProgressState,
  wordId: string
): WordMasteryStatus {
  return state.records[wordId]?.status ?? 'unseen';
}

export function getPlateStatus(
  state: LearningProgressState,
  plateId: string
): WordMasteryStatus {
  return state.folioRecords?.[plateId] ?? 'unseen';
}

export function recordFolioPlateReview(
  rawState: LearningProgressState,
  plateId: string,
  targetStatus: WordMasteryStatus,
  nowMs: number = Date.now()
): { nextState: LearningProgressState; event: LearningOutcomeEvent } {
  const base = normalizeDailyBucket(rawState, nowMs);
  const prevStatus = getPlateStatus(base, plateId);
  const nextFolioRecords: Record<string, WordMasteryStatus> = {
    ...(base.folioRecords ?? {}),
  };

  if (targetStatus === 'unseen') {
    delete nextFolioRecords[plateId];
    return {
      nextState: { ...base, folioRecords: nextFolioRecords },
      event: {
        id: nowMs,
        wordId: plateId,
        action: 'reset',
        xpDelta: 0,
        newStreak: base.streak,
        milestoneUnlocked: null,
        impactTier: 'none',
        impactLabel: null,
      },
    };
  }

  nextFolioRecords[plateId] = targetStatus;
  const xpDelta =
    targetStatus === 'mastered'
      ? prevStatus === 'mastered'
        ? 2
        : 8
      : prevStatus === 'learning'
        ? 0
        : 3;

  const impactTier: ImpactTier =
    targetStatus === 'mastered' && prevStatus === 'learning'
      ? 'breakthrough'
      : 'none';
  const impactLabel = impactTier === 'breakthrough' ? '图解通关' : null;

  return {
    nextState: {
      ...base,
      folioRecords: nextFolioRecords,
      xp: base.xp + xpDelta,
    },
    event: {
      id: nowMs,
      wordId: plateId,
      action: targetStatus,
      xpDelta,
      newStreak: base.streak,
      milestoneUnlocked: null,
      impactTier,
      impactLabel,
    },
  };
}

export function getRankForMasteredCount(masteredCount: number): {
  title: string;
  nextThreshold: number | null;
} {
  let current = RANK_TIERS[0];
  let next: RankTier | null = RANK_TIERS[1] ?? null;

  for (let i = 0; i < RANK_TIERS.length; i++) {
    if (masteredCount >= RANK_TIERS[i].minMastered) {
      current = RANK_TIERS[i];
      next = RANK_TIERS[i + 1] ?? null;
    }
  }

  return {
    title: current.title,
    nextThreshold: next ? next.minMastered : null,
  };
}

export function computeStudyStats(
  state: LearningProgressState,
  words: WordCardSpec[]
): StudyStatsSummary {
  let masteredCount = 0;
  let learningCount = 0;
  let unseenCount = 0;

  for (const w of words) {
    const status = getWordStatus(state, w.id);
    if (status === 'mastered') masteredCount++;
    else if (status === 'learning') learningCount++;
    else unseenCount++;
  }

  const totalWords = words.length;
  const masteryPercent =
    totalWords > 0 ? Math.round((masteredCount / totalWords) * 100) : 0;
  const rank = getRankForMasteredCount(masteredCount);

  return {
    totalWords,
    masteredCount,
    learningCount,
    unseenCount,
    masteryPercent,
    rankTitle: rank.title,
    nextRankThreshold: rank.nextThreshold,
  };
}

export function recordWordReview(
  rawState: LearningProgressState,
  wordId: string,
  targetStatus: WordMasteryStatus,
  allWords: WordCardSpec[],
  nowMs: number = Date.now()
): { nextState: LearningProgressState; event: LearningOutcomeEvent } {
  const base = normalizeDailyBucket(rawState, nowMs);
  const prevRecord = base.records[wordId];
  const prevStatus: WordMasteryStatus = prevRecord?.status ?? 'unseen';

  if (targetStatus === 'unseen') {
    const nextRecords = { ...base.records };
    delete nextRecords[wordId];
    return {
      nextState: {
        ...base,
        records: nextRecords,
      },
      event: {
        id: nowMs,
        wordId,
        action: 'reset',
        xpDelta: 0,
        newStreak: base.streak,
        milestoneUnlocked: null,
        impactTier: 'none',
        impactLabel: null,
      },
    };
  }

  const prevMasteredTotal = allWords.reduce(
    (acc, w) => (getWordStatus(base, w.id) === 'mastered' ? acc + 1 : acc),
    0
  );
  const prevRank = getRankForMasteredCount(prevMasteredTotal).title;

  const isFirstReviewTodayOrNew =
    prevStatus !== targetStatus ||
    !prevRecord ||
    nowMs - prevRecord.lastReviewedAt > 5000;

  let xpDelta = 0;
  let newStreak = base.streak;

  if (targetStatus === 'mastered') {
    newStreak = base.streak + 1;
    const comboBonus = Math.min(15, (newStreak - 1) * 2);
    const redemptionBonus = prevStatus === 'learning' ? 8 : 0;
    xpDelta = (prevStatus === 'mastered' ? 4 : 10 + comboBonus) + redemptionBonus;
  } else {
    newStreak = 0;
    xpDelta = isFirstReviewTodayOrNew ? 3 : 0;
  }

  const nextBestStreak = Math.max(base.bestStreak, newStreak);
  const nextDailyCount =
    base.dailyReviewedCount + (isFirstReviewTodayOrNew ? 1 : 0);
  const nextRecords: Record<string, WordRecord> = {
    ...base.records,
    [wordId]: {
      status: targetStatus,
      reviews: (prevRecord?.reviews ?? 0) + 1,
      lastReviewedAt: nowMs,
    },
  };

  const nextState: LearningProgressState = {
    ...base,
    records: nextRecords,
    xp: base.xp + xpDelta,
    streak: newStreak,
    bestStreak: nextBestStreak,
    dailyReviewedCount: nextDailyCount,
  };

  const nextMasteredTotal = allWords.reduce(
    (acc, w) => (getWordStatus(nextState, w.id) === 'mastered' ? acc + 1 : acc),
    0
  );
  const nextRank = getRankForMasteredCount(nextMasteredTotal).title;
  const hitDailyGoal =
    base.dailyReviewedCount < base.dailyGoal && nextDailyCount >= base.dailyGoal;

  const milestoneUnlocked =
    nextRank !== prevRank
      ? nextRank
      : hitDailyGoal
        ? `今日目标达成 (${base.dailyGoal})`
        : null;

  // Selective Impact Juice: NEVER trigger on every routine click — only on
  // rank/goal milestones, conquering a 'learning' word, or 3x combo hits!
  let impactTier: ImpactTier = 'none';
  let impactLabel: string | null = null;

  if (targetStatus === 'mastered') {
    if (milestoneUnlocked) {
      impactTier = 'milestone';
      impactLabel = milestoneUnlocked;
    } else if (prevStatus === 'learning') {
      impactTier = 'breakthrough';
      impactLabel = '攻克顽词';
    } else if (newStreak >= 3 && newStreak % 3 === 0) {
      impactTier = 'combo';
      impactLabel = `连击 ×${newStreak}`;
    }
  }

  return {
    nextState,
    event: {
      id: nowMs,
      wordId,
      action: targetStatus,
      xpDelta,
      newStreak,
      milestoneUnlocked,
      impactTier,
      impactLabel,
    },
  };
}

export interface DrawChallengeHandOptions {
  excludeIds?: Iterable<string>;
  lastHandIds?: Iterable<string>;
}

export function drawChallengeHand(
  words: WordCardSpec[],
  state: LearningProgressState,
  count: number = HAND_DRAW_COUNT,
  rng: () => number = Math.random,
  options?: DrawChallengeHandOptions
): WordCardSpec[] {
  if (words.length === 0 || count <= 0) return [];

  const targetCount = Math.min(count, words.length);
  const excludeSet = new Set(options?.excludeIds ?? []);
  const lastHandSet = new Set(options?.lastHandIds ?? []);

  const shuffle = <T,>(arr: T[]): T[] => {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  };

  const picked: WordCardSpec[] = [];
  const pickedIds = new Set<string>();
  const addFrom = (pool: WordCardSpec[]) => {
    for (const card of pool) {
      if (picked.length >= targetCount) break;
      if (!pickedIds.has(card.id)) {
        picked.push(card);
        pickedIds.add(card.id);
      }
    }
  };

  // 1. Primary pool: remaining unmastered (unseen + learning) cards not drawn in prior rounds,
  //    shuffled uniformly so learning words don't monopolize every draw.
  const freshUnmastered = shuffle(
    words.filter(
      (w) => getWordStatus(state, w.id) !== 'mastered' && !excludeSet.has(w.id)
    )
  );
  addFrom(freshUnmastered);

  // 2. If fresh unmastered cards ran out, recycle unmastered cards not in the immediate last hand
  if (picked.length < targetCount) {
    const recycledUnmastered = shuffle(
      words.filter(
        (w) =>
          getWordStatus(state, w.id) !== 'mastered' &&
          !pickedIds.has(w.id) &&
          !lastHandSet.has(w.id)
      )
    );
    addFrom(recycledUnmastered);
  }

  // 3. Any remaining unmastered cards (when total unmastered <= count)
  if (picked.length < targetCount) {
    const fallbackUnmastered = shuffle(
      words.filter(
        (w) => getWordStatus(state, w.id) !== 'mastered' && !pickedIds.has(w.id)
      )
    );
    addFrom(fallbackUnmastered);
  }

  // 4. Only after unmastered words are exhausted, draw from mastered words (preferring undrawn)
  if (picked.length < targetCount) {
    const freshMastered = shuffle(
      words.filter((w) => !pickedIds.has(w.id) && !excludeSet.has(w.id))
    );
    addFrom(freshMastered);
  }

  if (picked.length < targetCount) {
    const nonImmediateMastered = shuffle(
      words.filter((w) => !pickedIds.has(w.id) && !lastHandSet.has(w.id))
    );
    addFrom(nonImmediateMastered);
  }

  if (picked.length < targetCount) {
    addFrom(shuffle(words.filter((w) => !pickedIds.has(w.id))));
  }

  return picked;
}

export function findNextUngradedCardIndex(
  hand: WordCardSpec[],
  gradedIds: Record<string, boolean>,
  currentWordId: string
): number | null {
  if (hand.length === 0) return null;
  const currentIdx = hand.findIndex((c) => c.id === currentWordId);
  const start = currentIdx >= 0 ? currentIdx + 1 : 0;

  for (let offset = 0; offset < hand.length; offset++) {
    const idx = (start + offset) % hand.length;
    if (!gradedIds[hand[idx].id]) {
      return idx;
    }
  }
  return null;
}

export function recordHandClearBonus(
  state: LearningProgressState,
  handSize: number,
  nowMs: number = Date.now()
): { nextState: LearningProgressState; event: LearningOutcomeEvent } {
  const bonusXp = Math.max(15, handSize * 5);
  const nextState: LearningProgressState = {
    ...state,
    xp: state.xp + bonusXp,
  };
  return {
    nextState,
    event: {
      id: nowMs,
      wordId: 'hand-clear',
      action: 'mastered',
      xpDelta: bonusXp,
      newStreak: state.streak,
      milestoneUnlocked: `${handSize} 连抽通关`,
      impactTier: 'milestone',
      impactLabel: `${handSize} 连抽通关`,
    },
  };
}

export function orderWordsByMode(
  words: WordCardSpec[],
  mode: WordOrderMode,
  seed: number = 1
): WordCardSpec[] {
  if (mode !== 'shuffle' || words.length <= 1) {
    return words;
  }

  // Deterministic Mulberry32 PRNG keeps shuffled sequence stable across card grading updates
  let s = (Math.floor(seed) >>> 0) || 1;
  const nextRand = () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };

  const copy = [...words];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(nextRand() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export function filterWordsByMode(
  words: WordCardSpec[],
  state: LearningProgressState,
  filter: DeckFilterMode
): WordCardSpec[] {
  if (filter === 'all') return words;
  return words.filter((w) => {
    const status = getWordStatus(state, w.id);
    if (filter === 'unmastered') return status !== 'mastered';
    return status === filter;
  });
}

export function buildFolioSessions(
  words: WordCardSpec[],
  state: LearningProgressState,
  sessionSize: number = FOLIO_SESSION_SIZE
): FolioSessionSpec[] {
  const sessions: FolioSessionSpec[] = [];

  const reviewCards = words.filter(
    (w) => getWordStatus(state, w.id) === 'learning'
  );
  if (reviewCards.length > 0) {
    sessions.push({
      id: 'review-queue',
      number: '★',
      title: '待强化复习本',
      subtitle: `${reviewCards.length} 个标记待加强的生词`,
      cards: reviewCards,
      isReviewQueue: true,
    });
  }

  const size = Math.max(1, sessionSize);
  for (let start = 0; start < words.length; start += size) {
    const slice = words.slice(start, start + size);
    const first = slice[0];
    const last = slice[slice.length - 1];
    const batchNum = String(Math.floor(start / size) + 1).padStart(2, '0');
    const firstLetter = first.word.charAt(0).toUpperCase();
    const lastLetter = last.word.charAt(0).toUpperCase();
    const letterSpan =
      firstLetter === lastLetter ? firstLetter : `${firstLetter}–${lastLetter}`;

    sessions.push({
      id: `session-${batchNum}`,
      number: batchNum,
      title: `卷 ${batchNum} · ${letterSpan}`,
      subtitle: `${first.index} — ${last.index} · ${slice.length} 词`,
      cards: slice,
    });
  }

  return sessions;
}

export function highlightWordSegments(
  sentence: string,
  targetWord: string
): Array<{ text: string; matched: boolean }> {
  const cleanTarget = targetWord.trim();
  if (!cleanTarget || !sentence) {
    return [{ text: sentence, matched: false }];
  }
  const escaped = cleanTarget.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`\\b${escaped}(?:s|es|ed|ing|d|er|ly)?\\b`, 'gi');
  const segments: Array<{ text: string; matched: boolean }> = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  while ((match = regex.exec(sentence)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        text: sentence.slice(lastIndex, match.index),
        matched: false,
      });
    }
    if (match[0].length > 0) {
      segments.push({ text: match[0], matched: true });
    }
    lastIndex = match.index + match[0].length;
    if (match[0].length === 0) {
      regex.lastIndex += 1;
    }
  }
  if (lastIndex < sentence.length) {
    segments.push({ text: sentence.slice(lastIndex), matched: false });
  }
  return segments.length > 0 ? segments : [{ text: sentence, matched: false }];
}

export function loadLearningProgress(
  nowMs: number = Date.now()
): LearningProgressState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return createInitialLearningState(nowMs);
  }
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createInitialLearningState(nowMs);
    const parsed = JSON.parse(raw) as Partial<LearningProgressState>;
    const base = createInitialLearningState(nowMs);
    const merged: LearningProgressState = {
      ...base,
      ...parsed,
      records:
        parsed.records && typeof parsed.records === 'object'
          ? parsed.records
          : {},
      folioRecords:
        parsed.folioRecords && typeof parsed.folioRecords === 'object'
          ? parsed.folioRecords
          : {},
      xp: typeof parsed.xp === 'number' && Number.isFinite(parsed.xp) ? parsed.xp : 0,
      streak:
        typeof parsed.streak === 'number' && Number.isFinite(parsed.streak)
          ? parsed.streak
          : 0,
      bestStreak:
        typeof parsed.bestStreak === 'number' &&
        Number.isFinite(parsed.bestStreak)
          ? parsed.bestStreak
          : 0,
      dailyReviewedCount:
        typeof parsed.dailyReviewedCount === 'number' &&
        Number.isFinite(parsed.dailyReviewedCount)
          ? parsed.dailyReviewedCount
          : 0,
      dailyGoal:
        typeof parsed.dailyGoal === 'number' && parsed.dailyGoal > 0
          ? parsed.dailyGoal
          : DEFAULT_DAILY_GOAL,
      soundEnabled:
        typeof parsed.soundEnabled === 'boolean' ? parsed.soundEnabled : true,
      recallMask: normalizeRecallMaskMode(parsed.recallMask),
      wordOrder: parsed.wordOrder === 'shuffle' ? 'shuffle' : 'sequential',
    };
    return normalizeDailyBucket(merged, nowMs);
  } catch {
    return createInitialLearningState(nowMs);
  }
}

export function saveLearningProgress(state: LearningProgressState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors gracefully
  }
}
