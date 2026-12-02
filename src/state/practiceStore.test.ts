import test from 'node:test';
import assert from 'node:assert/strict';
import { PRACTICE_QUESTIONS } from '../data/practiceBank';
import {
  addCustomPracticeQuestion,
  createDefaultPracticeState,
  exportPracticeBackupJson,
  getAllPracticeQuestions,
  getUnresolvedWrongCount,
  gradePaperSession,
  gradeQuestion,
  importPracticeQuestionsFromJson,
  lookupReadingWord,
  markWrongResolved,
  recordWrongQuestion,
  toggleSavedReadingWord,
  toggleStarredQuestion,
  toggleWrongReason,
} from './practiceStore';

test('gradeQuestion grades single choice, multi choice, and subjective questions accurately', () => {
  const single = PRACTICE_QUESTIONS.find((q) => q.kind === 'choice')!;
  assert.equal(gradeQuestion(single, single.answer), true);
  assert.equal(gradeQuestion(single, 'Z'), false);
  assert.equal(gradeQuestion(single, undefined), null);

  const multi = PRACTICE_QUESTIONS.find((q) => q.kind === 'multi')!;
  // Multi-choice ignores order and punctuation
  assert.equal(gradeQuestion(multi, 'c, b, a'), true);
  assert.equal(gradeQuestion(multi, 'AB'), false);

  const subj = PRACTICE_QUESTIONS.find((q) => q.kind === 'subjective')!;
  assert.equal(gradeQuestion(subj, undefined, undefined), null);
  assert.equal(gradeQuestion(subj, undefined, true), true);
  assert.equal(gradeQuestion(subj, undefined, false), false);
});

test('gradePaperSession produces score record and wrong question IDs cleanly', () => {
  const subset = PRACTICE_QUESTIONS.slice(0, 4);
  const answers: Record<string, string> = {
    [subset[0].id]: subset[0].answer,
    [subset[1].id]: 'Z',
    [subset[2].id]: subset[2].answer,
    // subset[3] intentionally unanswered -> must not be added to wrongIds
  };

  const result = gradePaperSession(
    subset,
    answers,
    {},
    '2025 数学模拟',
    'math-1',
    '2026-12-01'
  );

  assert.equal(result.record.correctCount, 2);
  assert.equal(result.record.totalCount, 4);
  assert.equal(result.record.score, 50);
  assert.deepEqual(result.wrongIds, [subset[1].id]);
  assert.equal(result.results[subset[3].id], null);
});

test('wrongbook logs reasons, supports toggle/resolve, and tracks unresolved count', () => {
  let state = createDefaultPracticeState();
  const initialCount = getUnresolvedWrongCount(state);
  assert.equal(initialCount, 1);

  state = recordWrongQuestion(state, 'pq-math-2025-limit', 'misread', '看漏了 x->0', '2026-12-01');
  assert.equal(getUnresolvedWrongCount(state), 2);
  assert.deepEqual(state.wrongbook['pq-math-2025-limit'].reasons, ['misread']);

  state = toggleWrongReason(state, 'pq-math-2025-limit', 'calculation');
  assert.deepEqual(state.wrongbook['pq-math-2025-limit'].reasons, ['misread', 'calculation']);

  state = markWrongResolved(state, 'pq-math-2025-limit', true);
  assert.equal(getUnresolvedWrongCount(state), 1);

  state = toggleStarredQuestion(state, 'pq-408-2025-stack');
  assert.equal(state.starredQuestionIds['pq-408-2025-stack'], true);
});

test('lookupReadingWord resolves inflected words and toggles saved reading wordbook', () => {
  const deterred = lookupReadingWord('deterred.');
  assert.ok(deterred);
  assert.equal(deterred.word, 'deter');

  const core = lookupReadingWord('mandate,');
  assert.ok(core);
  assert.equal(core.word, 'mandate');

  let state = createDefaultPracticeState();
  state = toggleSavedReadingWord(state, deterred, 'eng-2025-t1', '2026-12-01');
  assert.ok(state.savedWords['deter']);

  state = toggleSavedReadingWord(state, deterred, 'eng-2025-t1', '2026-12-01');
  assert.equal(state.savedWords['deter'], undefined);
});

test('custom question upload and JSON export/import roundtrip cleanly', () => {
  let state = createDefaultPracticeState();
  const baseLen = getAllPracticeQuestions(state).length;

  state = addCustomPracticeQuestion(state, {
    id: 'pq-custom-1',
    subjectId: 'math-1',
    paperLabel: '自传题库',
    year: 2026,
    topic: '极限',
    kind: 'choice',
    stem: '测试题目',
    options: ['A. 1', 'B. 2'],
    answer: 'A',
    analysis: '测试解析',
    isCustom: true,
  });
  assert.equal(getAllPracticeQuestions(state).length, baseLen + 1);

  const exported = exportPracticeBackupJson(state);
  const imported = importPracticeQuestionsFromJson(createDefaultPracticeState(), exported);
  assert.equal(imported.importedCount, 1);
  assert.equal(imported.error, undefined);
});
