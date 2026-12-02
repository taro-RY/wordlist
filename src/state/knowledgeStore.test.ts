import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addCustomKnowledgeCard,
  computeSubjectSummaryStats,
  computeSystemSummaryStats,
  createDefaultKnowledgeState,
  filterAndSortKnowledgeCards,
  getAllCards,
  getCardsForScope,
  getSubjectsForSystem,
  getSystemForSubject,
  recordRecentCard,
  setCardMasteryStatus,
  toggleFavoriteCard,
} from './knowledgeStore';
import {
  INITIAL_KNOWLEDGE_CARDS,
  KNOWLEDGE_SYSTEMS,
  SUBJECTS,
} from '../data/knowledgeMockData';
import { parseMathSegments } from '../utils/mathRender';
import { tokenizeCodeLine } from '../utils/codeHighlight';

test('INITIAL_KNOWLEDGE_CARDS covers all 7 subjects (4 11408 core + 3 other) and all 5 card types', () => {
  const coreSubjects = SUBJECTS.filter((s) => s.category === 'core').map((s) => s.id);
  const otherSubjects = SUBJECTS.filter((s) => s.category === 'other').map((s) => s.id);
  assert.deepEqual(coreSubjects, ['math-1', 'english-1', 'cs-408', 'politics']);
  assert.deepEqual(otherSubjects, ['cs-tech', 'ai-agent', 'custom']);

  const subjectIds = new Set(INITIAL_KNOWLEDGE_CARDS.map((c) => c.subjectId));
  for (const subject of SUBJECTS) {
    assert.ok(subjectIds.has(subject.id), `Missing cards for subject ${subject.id}`);
  }

  const cardTypes = new Set(INITIAL_KNOWLEDGE_CARDS.map((c) => c.type));
  assert.deepEqual(
    [...cardTypes].sort(),
    ['code', 'comparison', 'concept', 'formula', 'standard']
  );
});

test('toggleFavoriteCard, setCardMasteryStatus, and recordRecentCard update state cleanly', () => {
  let state = createDefaultKnowledgeState();

  // Toggle new card favorite on and off
  state = toggleFavoriteCard(state, 'card-math-taylor');
  assert.equal(state.favorites['card-math-taylor'], true);
  state = toggleFavoriteCard(state, 'card-math-taylor');
  assert.equal(state.favorites['card-math-taylor'], undefined);

  // Mastery status updates
  state = setCardMasteryStatus(state, 'card-math-taylor', 'mastered');
  assert.equal(state.mastery['card-math-taylor'], 'mastered');
  state = setCardMasteryStatus(state, 'card-math-taylor', 'review');
  assert.equal(state.mastery['card-math-taylor'], 'review');

  // Recent history puts latest card first without duplicates and caps at 12
  state = recordRecentCard(state, 'card-ai-react');
  assert.equal(state.recentIds[0], 'card-ai-react');
  assert.equal(
    state.recentIds.filter((id) => id === 'card-ai-react').length,
    1
  );
});

test('filterAndSortKnowledgeCards filters by type, favorites, and query accurately', () => {
  const state = createDefaultKnowledgeState();
  const all = getAllCards(state);

  const formulas = filterAndSortKnowledgeCards(all, state, {
    typeFilter: 'formula',
    query: '',
    favoritesOnly: false,
    sortBy: 'default',
  });
  assert.ok(formulas.length >= 4);
  assert.ok(formulas.every((c) => c.type === 'formula'));

  const queryMatch = filterAndSortKnowledgeCards(all, state, {
    typeFilter: 'all',
    query: '洛必达',
    favoritesOnly: false,
    sortBy: 'default',
  });
  assert.ok(queryMatch.some((c) => c.id === 'card-math-lhopital'));

  const exactHeadInsert = filterAndSortKnowledgeCards(all, state, {
    typeFilter: 'code',
    query: '头插法',
    favoritesOnly: false,
    sortBy: 'default',
  });
  assert.equal(exactHeadInsert.length, 1);
  assert.equal(exactHeadInsert[0].id, 'card-408-head-insert');

  const favOnly = filterAndSortKnowledgeCards(all, state, {
    typeFilter: 'all',
    query: '',
    favoritesOnly: true,
    sortBy: 'default',
  });
  assert.ok(favOnly.every((c) => state.favorites[c.id]));
});

test('getCardsForScope and addCustomKnowledgeCard integrate seamlessly', () => {
  let state = createDefaultKnowledgeState();
  state = addCustomKnowledgeCard(state, {
    id: 'custom-card-1',
    subjectId: 'custom',
    chapterId: 'custom-notes',
    setId: 'set-custom-methods',
    type: 'standard',
    title: '主动测试效应',
    prompt: '为什么测试比单纯重读更能巩固记忆？',
    tags: ['记忆科学'],
    updatedAt: '2026-11-28',
    isCustom: true,
    standard: { answer: '提取过程强化神经通路，并暴露盲区。' },
  });

  const all = getAllCards(state);
  const customScopeCards = getCardsForScope(all, state, {
    kind: 'subject',
    subjectId: 'custom',
  });
  assert.ok(customScopeCards.some((c) => c.id === 'custom-card-1'));

  const stats = computeSubjectSummaryStats('math-1', all, state);
  assert.equal(stats.chapterCount, 12);
  assert.ok(stats.cardCount >= 4);
});

test('parseMathSegments and tokenizeCodeLine split math and code tokens accurately', () => {
  const segments = parseMathSegments('注意函数 $f(x)$ 的导数满足 $$\\lim_{x\\to 0} x = 0$$ 即可。');
  assert.equal(segments.length, 5);
  assert.equal(segments[1].kind, 'inline');
  assert.equal(segments[1].content, 'f(x)');
  assert.equal(segments[3].kind, 'display');

  const tokens = tokenizeCodeLine('const x = 42; // answer');
  assert.ok(tokens.some((t) => t.kind === 'keyword' && t.text === 'const'));
  assert.ok(tokens.some((t) => t.kind === 'number' && t.text === '42'));
  assert.ok(tokens.some((t) => t.kind === 'comment' && t.text === '// answer'));
});

test('KNOWLEDGE_SYSTEMS partitions subjects cleanly across 11408, gongkao, and other', () => {
  assert.deepEqual(
    KNOWLEDGE_SYSTEMS.map((s) => s.id),
    ['11408', 'gongkao', 'other']
  );

  assert.deepEqual(
    getSubjectsForSystem('11408').map((s) => s.id),
    ['math-1', 'english-1', 'cs-408', 'politics']
  );
  assert.deepEqual(
    getSubjectsForSystem('gongkao').map((s) => s.id),
    ['gongkao-xingce', 'gongkao-shenlun']
  );
  assert.deepEqual(
    getSubjectsForSystem('other').map((s) => s.id),
    ['cs-tech', 'ai-agent', 'custom']
  );

  assert.equal(getSystemForSubject('math-1').id, '11408');
  assert.equal(getSystemForSubject('gongkao-xingce').id, 'gongkao');
  assert.equal(getSystemForSubject('ai-agent').id, 'other');

  const state = createDefaultKnowledgeState();
  const all = getAllCards(state);

  const gkCards = getCardsForScope(all, state, {
    kind: 'system',
    systemId: 'gongkao',
  });
  assert.ok(gkCards.length >= 3);
  assert.ok(gkCards.every((c) => c.subjectId.startsWith('gongkao-')));

  const stats11408 = computeSystemSummaryStats('11408', all, state);
  assert.equal(stats11408.subjectCount, 4);
  assert.ok(stats11408.cardCount >= 80);
});
