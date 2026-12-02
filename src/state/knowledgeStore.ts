import {
  CHAPTERS,
  INITIAL_KNOWLEDGE_CARDS,
  KNOWLEDGE_SETS,
  KNOWLEDGE_SYSTEMS,
  SUBJECTS,
} from '../data/knowledgeMockData';
import {
  CardMasteryStatus,
  CardType,
  CollectionScope,
  CollectionSortBy,
  KnowledgeCard,
  KnowledgeSystemId,
  KnowledgeSystemSpec,
  KnowledgeUserState,
  Subject,
  ThemeMode,
} from '../types/knowledge';

export const KNOWLEDGE_STORAGE_KEY = 'knowledge_folio_state_v1';
const MAX_RECENT_IDS = 12;

export function createDefaultKnowledgeState(): KnowledgeUserState {
  return {
    theme: 'light',
    favorites: {
      'card-math-lhopital': true,
      'card-408-head-insert': true,
      'card-ai-attention': true,
    },
    mastery: {
      'card-math-integral-table': 'mastered',
      'card-tech-closure': 'mastered',
      'card-408-stack-queue-cmp': 'review',
    },
    recentIds: [
      'card-math-lhopital',
      'card-408-head-insert',
      'card-tech-closure',
      'card-ai-attention',
    ],
    customCards: [],
    settings: {
      hideAnswerByDefault: false,
      preferredLayout: 'grid',
    },
  };
}

export function loadKnowledgeState(): KnowledgeUserState {
  const defaults = createDefaultKnowledgeState();
  if (typeof window === 'undefined' || !window.localStorage) {
    return defaults;
  }
  try {
    const raw = window.localStorage.getItem(KNOWLEDGE_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw) as Partial<KnowledgeUserState>;
    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      favorites:
        parsed.favorites && typeof parsed.favorites === 'object'
          ? parsed.favorites
          : defaults.favorites,
      mastery:
        parsed.mastery && typeof parsed.mastery === 'object'
          ? parsed.mastery
          : defaults.mastery,
      recentIds: Array.isArray(parsed.recentIds)
        ? parsed.recentIds.filter((id): id is string => typeof id === 'string')
        : defaults.recentIds,
      customCards: Array.isArray(parsed.customCards)
        ? parsed.customCards
        : defaults.customCards,
      settings: {
        hideAnswerByDefault:
          typeof parsed.settings?.hideAnswerByDefault === 'boolean'
            ? parsed.settings.hideAnswerByDefault
            : defaults.settings.hideAnswerByDefault,
        preferredLayout:
          parsed.settings?.preferredLayout === 'list' ? 'list' : 'grid',
      },
    };
  } catch {
    return defaults;
  }
}

export function saveKnowledgeState(state: KnowledgeUserState): void {
  if (typeof window === 'undefined' || !window.localStorage) return;
  try {
    window.localStorage.setItem(KNOWLEDGE_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function applyThemeClass(theme: ThemeMode): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  if (theme === 'dark') {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }
}

export function getAllCards(state: KnowledgeUserState): KnowledgeCard[] {
  return [...INITIAL_KNOWLEDGE_CARDS, ...state.customCards];
}

export function getCardStatus(
  state: KnowledgeUserState,
  cardId: string
): CardMasteryStatus {
  return state.mastery[cardId] ?? 'unseen';
}

export function isCardFavorited(
  state: KnowledgeUserState,
  cardId: string
): boolean {
  return Boolean(state.favorites[cardId]);
}

export function toggleFavoriteCard(
  state: KnowledgeUserState,
  cardId: string
): KnowledgeUserState {
  const nextFavorites = { ...state.favorites };
  if (nextFavorites[cardId]) {
    delete nextFavorites[cardId];
  } else {
    nextFavorites[cardId] = true;
  }
  return {
    ...state,
    favorites: nextFavorites,
  };
}

export function setCardMasteryStatus(
  state: KnowledgeUserState,
  cardId: string,
  status: CardMasteryStatus
): KnowledgeUserState {
  const nextMastery = { ...state.mastery };
  if (status === 'unseen') {
    delete nextMastery[cardId];
  } else {
    nextMastery[cardId] = status;
  }
  return {
    ...state,
    mastery: nextMastery,
  };
}

export function recordRecentCard(
  state: KnowledgeUserState,
  cardId: string
): KnowledgeUserState {
  const filtered = state.recentIds.filter((id) => id !== cardId);
  return {
    ...state,
    recentIds: [cardId, ...filtered].slice(0, MAX_RECENT_IDS),
  };
}

export function addCustomKnowledgeCard(
  state: KnowledgeUserState,
  card: KnowledgeCard
): KnowledgeUserState {
  return {
    ...state,
    customCards: [card, ...state.customCards],
  };
}

export function getCardsForScope(
  allCards: KnowledgeCard[],
  state: KnowledgeUserState,
  scope: CollectionScope
): KnowledgeCard[] {
  switch (scope.kind) {
    case 'all':
      return allCards;
    case 'favorites':
      return allCards.filter((card) => Boolean(state.favorites[card.id]));
    case 'recent': {
      const cardMap = new Map(allCards.map((c) => [c.id, c]));
      return state.recentIds
        .map((id) => cardMap.get(id))
        .filter((c): c is KnowledgeCard => Boolean(c));
    }
    case 'system': {
      const subjectIds = new Set(
        SUBJECTS.filter((s) => s.systemId === scope.systemId).map((s) => s.id)
      );
      return allCards.filter((card) => subjectIds.has(card.subjectId));
    }
    case 'subject':
      return allCards.filter((card) => card.subjectId === scope.subjectId);
    case 'chapter':
      return allCards.filter(
        (card) =>
          card.subjectId === scope.subjectId && card.chapterId === scope.chapterId
      );
    case 'set':
      return allCards.filter((card) => card.setId === scope.setId);
  }
}

export function getCardSearchableText(card: KnowledgeCard): string {
  const parts: string[] = [card.title, card.prompt, ...card.tags];
  if (card.formula) {
    parts.push(
      card.formula.formulaLatex,
      card.formula.conditions ?? '',
      card.formula.derivation ?? ''
    );
  }
  if (card.code) {
    parts.push(card.code.code, card.code.language, ...card.code.keyPoints);
  }
  if (card.concept) {
    parts.push(
      card.concept.definition,
      card.concept.mechanism,
      card.concept.example ?? '',
      card.concept.pitfall ?? ''
    );
  }
  if (card.comparison) {
    parts.push(...card.comparison.items, card.comparison.summary);
    for (const row of card.comparison.rows) {
      parts.push(row.dimension, ...row.values);
    }
  }
  if (card.standard) {
    parts.push(card.standard.answer, card.standard.notes ?? '');
  }
  return parts.join(' ').toLowerCase();
}

export interface CardFilterInput {
  typeFilter: CardType | 'all';
  query: string;
  favoritesOnly: boolean;
  sortBy: CollectionSortBy;
}

export function filterAndSortKnowledgeCards(
  cards: KnowledgeCard[],
  state: KnowledgeUserState,
  input: CardFilterInput
): KnowledgeCard[] {
  const normalizedQuery = input.query.trim().toLowerCase();
  const filtered = cards.filter((card) => {
    if (input.typeFilter !== 'all' && card.type !== input.typeFilter) {
      return false;
    }
    if (input.favoritesOnly && !state.favorites[card.id]) {
      return false;
    }
    if (normalizedQuery !== '') {
      const subjectName =
        SUBJECTS.find((s) => s.id === card.subjectId)?.name.toLowerCase() ?? '';
      const haystack = `${getCardSearchableText(card)} ${subjectName}`;
      if (!haystack.includes(normalizedQuery)) {
        return false;
      }
    }
    return true;
  });

  if (input.sortBy === 'default') {
    return filtered;
  }

  const copy = [...filtered];
  if (input.sortBy === 'recent') {
    copy.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } else if (input.sortBy === 'title') {
    copy.sort((a, b) => a.title.localeCompare(b.title, 'zh-CN'));
  } else if (input.sortBy === 'unmastered') {
    const rank: Record<CardMasteryStatus, number> = {
      review: 0,
      unseen: 1,
      mastered: 2,
    };
    copy.sort(
      (a, b) =>
        rank[getCardStatus(state, a.id)] - rank[getCardStatus(state, b.id)]
    );
  }
  return copy;
}

export interface SubjectSummaryStats {
  cardCount: number;
  chapterCount: number;
  masteredCount: number;
  reviewCount: number;
  favoriteCount: number;
}

export function computeSubjectSummaryStats(
  subjectId: string,
  allCards: KnowledgeCard[],
  state: KnowledgeUserState
): SubjectSummaryStats {
  const subjectCards = allCards.filter((c) => c.subjectId === subjectId);
  const chapterCount = CHAPTERS.filter((ch) => ch.subjectId === subjectId).length;
  let masteredCount = 0;
  let reviewCount = 0;
  let favoriteCount = 0;

  for (const card of subjectCards) {
    const status = getCardStatus(state, card.id);
    if (status === 'mastered') masteredCount += 1;
    if (status === 'review') reviewCount += 1;
    if (state.favorites[card.id]) favoriteCount += 1;
  }

  return {
    cardCount: subjectCards.length,
    chapterCount,
    masteredCount,
    reviewCount,
    favoriteCount,
  };
}

export interface SystemSummaryStats {
  subjectCount: number;
  cardCount: number;
  masteredCount: number;
  reviewCount: number;
  favoriteCount: number;
}

export function getSubjectsForSystem(systemId: KnowledgeSystemId): Subject[] {
  return SUBJECTS.filter((s) => s.systemId === systemId);
}

export function getSystemById(
  systemId: KnowledgeSystemId
): KnowledgeSystemSpec {
  return (
    KNOWLEDGE_SYSTEMS.find((sys) => sys.id === systemId) ?? KNOWLEDGE_SYSTEMS[0]
  );
}

export function getSystemForSubject(subjectId: string): KnowledgeSystemSpec {
  const subject = SUBJECTS.find((s) => s.id === subjectId);
  return getSystemById(subject?.systemId ?? '11408');
}

export function computeSystemSummaryStats(
  systemId: KnowledgeSystemId,
  allCards: KnowledgeCard[],
  state: KnowledgeUserState
): SystemSummaryStats {
  const subjects = getSubjectsForSystem(systemId);
  const subjectIds = new Set(subjects.map((s) => s.id));
  const systemCards = allCards.filter((c) => subjectIds.has(c.subjectId));
  let masteredCount = 0;
  let reviewCount = 0;
  let favoriteCount = 0;

  for (const card of systemCards) {
    const status = getCardStatus(state, card.id);
    if (status === 'mastered') masteredCount += 1;
    if (status === 'review') reviewCount += 1;
    if (state.favorites[card.id]) favoriteCount += 1;
  }

  return {
    subjectCount: subjects.length,
    cardCount: systemCards.length,
    masteredCount,
    reviewCount,
    favoriteCount,
  };
}

export function getCardMetaNames(card: KnowledgeCard): {
  subjectName: string;
  chapterTitle: string;
  setTitle: string;
} {
  const subjectName =
    SUBJECTS.find((s) => s.id === card.subjectId)?.name ?? '未分类学科';
  const chapterTitle =
    CHAPTERS.find((ch) => ch.id === card.chapterId)?.title ?? '常规章节';
  const setTitle =
    KNOWLEDGE_SETS.find((s) => s.id === card.setId)?.title ?? '默认知识集';
  return { subjectName, chapterTitle, setTitle };
}

export const CARD_TYPE_LABELS: Record<CardType, string> = {
  formula: '公式卡',
  code: '代码卡',
  concept: '概念卡',
  comparison: '对比卡',
  standard: '普通卡',
};
