import test from 'node:test';
import assert from 'node:assert/strict';
import { WORDLIST_CARDS, WordCardSpec } from '../data/wordlist';
import {
  buildFolioSessions,
  cleanDefinition,
  computeStudyStats,
  createInitialLearningState,
  drawChallengeHand,
  filterWordsByMode,
  highlightWordSegments,
  normalizeDailyBucket,
  recordHandClearBonus,
  recordWordReview,
} from './learningProgress';

const SAMPLE_WORDS: WordCardSpec[] = WORDLIST_CARDS.slice(0, 35);

test('cleanDefinition strips trailing undefined artifacts cleanly', () => {
  assert.equal(cleanDefinition('拨款 v. 授予，同意 undefined'), '拨款 v. 授予，同意');
  assert.equal(cleanDefinition('堆 v. 堆积 undefined  '), '堆 v. 堆积');
  assert.equal(cleanDefinition('遵守；忍受'), '遵守；忍受');
});

test('WORDLIST_CARDS contains 211 valid Anki entries without leftover architectural duplicates', () => {
  assert.equal(WORDLIST_CARDS.length, 211);
  assert.equal(WORDLIST_CARDS[0].index, '001');
  assert.equal(WORDLIST_CARDS[210].index, '211');
  assert.equal(WORDLIST_CARDS[210].id, 'zoom');
  for (const card of WORDLIST_CARDS) {
    assert.ok(cleanDefinition(card.definition).length > 0, `Empty definition on ${card.id}`);
  }
});

test('impactTier triggers selectively on 3x combos, breakthroughs, and milestones — never on every routine click', () => {
  const t0 = new Date('2026-11-27T10:00:00Z').getTime();
  let state = createInitialLearningState(t0);

  // Streak 1 & 2 on unseen words -> 'none' (no noisy screen shake on routine clicks)
  const r1 = recordWordReview(state, SAMPLE_WORDS[0].id, 'mastered', SAMPLE_WORDS, t0 + 1000);
  state = r1.nextState;
  assert.equal(r1.event.impactTier, 'none');

  const r2 = recordWordReview(state, SAMPLE_WORDS[1].id, 'mastered', SAMPLE_WORDS, t0 + 2000);
  state = r2.nextState;
  assert.equal(r2.event.impactTier, 'none');

  // Streak 3 -> triggers 'combo' impact!
  const r3 = recordWordReview(state, SAMPLE_WORDS[2].id, 'mastered', SAMPLE_WORDS, t0 + 3000);
  state = r3.nextState;
  assert.equal(r3.event.impactTier, 'combo');
  assert.equal(r3.event.impactLabel, '连击 ×3');

  // Marking learning -> resets streak, 'none' impact
  const r4 = recordWordReview(state, SAMPLE_WORDS[3].id, 'learning', SAMPLE_WORDS, t0 + 4000);
  state = r4.nextState;
  assert.equal(r4.event.impactTier, 'none');
  assert.equal(state.streak, 0);

  // Conquering a previously 'learning' word -> triggers 'breakthrough' impact + redemption bonus!
  const r5 = recordWordReview(state, SAMPLE_WORDS[3].id, 'mastered', SAMPLE_WORDS, t0 + 5000);
  state = r5.nextState;
  assert.equal(r5.event.impactTier, 'breakthrough');
  assert.equal(r5.event.impactLabel, '攻克顽词');
  assert.ok(r5.event.xpDelta >= 18);
});

test('drawChallengeHand prioritizes learning words first, then unseen words', () => {
  const t0 = new Date('2026-11-27T10:00:00Z').getTime();
  let state = createInitialLearningState(t0);
  state = recordWordReview(state, SAMPLE_WORDS[5].id, 'learning', SAMPLE_WORDS, t0).nextState;
  state = recordWordReview(state, SAMPLE_WORDS[6].id, 'learning', SAMPLE_WORDS, t0 + 10).nextState;
  state = recordWordReview(state, SAMPLE_WORDS[0].id, 'mastered', SAMPLE_WORDS, t0 + 20).nextState;

  const hand = drawChallengeHand(SAMPLE_WORDS, state, 5, () => 0.5);
  assert.equal(hand.length, 5);
  const firstTwoIds = hand.slice(0, 2).map((c) => c.id);
  assert.ok(firstTwoIds.includes(SAMPLE_WORDS[5].id));
  assert.ok(firstTwoIds.includes(SAMPLE_WORDS[6].id));
  assert.ok(!hand.some((c) => c.id === SAMPLE_WORDS[0].id), 'Mastered words should wait until learning/unseen run out');

  const clearRes = recordHandClearBonus(state, 5, t0 + 100);
  assert.equal(clearRes.event.impactTier, 'milestone');
  assert.equal(clearRes.nextState.xp, state.xp + 25);
});

test('buildFolioSessions creates 15-word chapters and prepends dynamic review queue when words are marked learning', () => {
  const t0 = new Date('2026-11-27T10:00:00Z').getTime();
  let state = createInitialLearningState(t0);

  const baseSessions = buildFolioSessions(SAMPLE_WORDS, state, 15);
  assert.equal(baseSessions.length, 3);
  assert.equal(baseSessions[0].cards.length, 15);

  state = recordWordReview(state, SAMPLE_WORDS[4].id, 'learning', SAMPLE_WORDS, t0 + 1000).nextState;
  const withReview = buildFolioSessions(SAMPLE_WORDS, state, 15);
  assert.equal(withReview.length, 4);
  assert.equal(withReview[0].isReviewQueue, true);
});

test('filterWordsByMode and computeStudyStats work accurately', () => {
  const t0 = new Date('2026-11-27T10:00:00Z').getTime();
  let state = createInitialLearningState(t0);
  state = recordWordReview(state, SAMPLE_WORDS[0].id, 'mastered', SAMPLE_WORDS, t0).nextState;
  state = recordWordReview(state, SAMPLE_WORDS[1].id, 'learning', SAMPLE_WORDS, t0 + 100).nextState;

  assert.equal(filterWordsByMode(SAMPLE_WORDS, state, 'mastered').length, 1);
  assert.equal(filterWordsByMode(SAMPLE_WORDS, state, 'learning').length, 1);
  assert.equal(filterWordsByMode(SAMPLE_WORDS, state, 'unmastered').length, SAMPLE_WORDS.length - 1);

  const stats = computeStudyStats(state, SAMPLE_WORDS);
  assert.equal(stats.masteredCount, 1);
  assert.equal(stats.learningCount, 1);
});

test('normalizeDailyBucket resets daily count on new calendar date', () => {
  const day1 = new Date(2026, 10, 27, 14, 0, 0).getTime();
  const day2 = new Date(2026, 10, 28, 9, 0, 0).getTime();
  let state = createInitialLearningState(day1);
  state = recordWordReview(state, SAMPLE_WORDS[0].id, 'mastered', SAMPLE_WORDS, day1).nextState;
  assert.equal(state.dailyReviewedCount, 1);

  const rolled = normalizeDailyBucket(state, day2);
  assert.equal(rolled.dailyReviewedCount, 0);
});

test('highlightWordSegments highlights inflected target words safely', () => {
  const segments = highlightWordSegments(
    'He abided by the mandate and abides today.',
    'abide'
  );
  assert.ok(segments.some((s) => s.matched && /abides/i.test(s.text)));
});
