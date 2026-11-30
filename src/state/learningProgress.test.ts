import test from 'node:test';
import assert from 'node:assert/strict';
import { WORDLIST_CARDS, WordCardSpec } from '../data/wordlist';
import { STUDY_FOLIO_VOLUMES } from '../data/studyFolios';
import {
  buildFolioSessions,
  cleanDefinition,
  computeStudyStats,
  computeWordCardMask,
  createInitialLearningState,
  drawChallengeHand,
  filterWordsByMode,
  findNextUngradedCardIndex,
  getPlateStatus,
  highlightWordSegments,
  normalizeDailyBucket,
  normalizeRecallMaskMode,
  orderWordsByMode,
  recordFolioPlateReview,
  recordHandClearBonus,
  recordWordReview,
} from './learningProgress';

const SAMPLE_WORDS: WordCardSpec[] = WORDLIST_CARDS.slice(0, 35);

test('cleanDefinition strips trailing undefined artifacts cleanly', () => {
  assert.equal(cleanDefinition('拨款 v. 授予，同意 undefined'), '拨款 v. 授予，同意');
  assert.equal(cleanDefinition('堆 v. 堆积 undefined  '), '堆 v. 堆积');
  assert.equal(cleanDefinition('遵守；忍受'), '遵守；忍受');
});

test('WORDLIST_CARDS contains 256 valid Anki entries without leftover architectural duplicates', () => {
  assert.equal(WORDLIST_CARDS.length, 256);
  assert.equal(WORDLIST_CARDS[0].index, '001');
  assert.equal(WORDLIST_CARDS[255].index, '256');
  assert.equal(WORDLIST_CARDS[255].id, 'zoom');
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

test('drawChallengeHand draws randomly across unmastered words without repeating excluded rounds', () => {
  const t0 = new Date('2026-11-27T10:00:00Z').getTime();
  let state = createInitialLearningState(t0);
  // Mark several words learning and one mastered
  state = recordWordReview(state, SAMPLE_WORDS[5].id, 'learning', SAMPLE_WORDS, t0).nextState;
  state = recordWordReview(state, SAMPLE_WORDS[6].id, 'learning', SAMPLE_WORDS, t0 + 10).nextState;
  state = recordWordReview(state, SAMPLE_WORDS[0].id, 'mastered', SAMPLE_WORDS, t0 + 20).nextState;

  // Deterministic pseudo-random generator
  let seed = 42;
  const nextRng = () => {
    seed = (seed * 1664525 + 1013904223) % 4294967296;
    return seed / 4294967296;
  };

  const seenAcrossRounds = new Set<string>();
  let lastHandIds: string[] = [];

  // Draw 6 consecutive rounds of 5 cards (30 unique unmastered cards out of 34 unmastered)
  for (let round = 0; round < 6; round++) {
    const hand = drawChallengeHand(SAMPLE_WORDS, state, 5, nextRng, {
      excludeIds: seenAcrossRounds,
      lastHandIds,
    });
    assert.equal(hand.length, 5);
    for (const card of hand) {
      assert.notEqual(
        card.id,
        SAMPLE_WORDS[0].id,
        'Mastered words should wait until unmastered words run out'
      );
      assert.equal(
        seenAcrossRounds.has(card.id),
        false,
        `Round ${round + 1} repeated previously drawn card ${card.id}`
      );
    }
    lastHandIds = hand.map((c) => c.id);
    for (const id of lastHandIds) {
      seenAcrossRounds.add(id);
    }
  }

  // Round 7 only has 4 fresh unmastered cards left, so it takes all 4 + 1 recycled (not in lastHandIds)
  const round7 = drawChallengeHand(SAMPLE_WORDS, state, 5, nextRng, {
    excludeIds: seenAcrossRounds,
    lastHandIds,
  });
  assert.equal(round7.length, 5);
  assert.equal(new Set(round7.map((c) => c.id)).size, 5);
  for (const card of round7) {
    assert.equal(
      lastHandIds.includes(card.id),
      false,
      'Recycled round should avoid immediate previous hand cards'
    );
  }

  const clearRes = recordHandClearBonus(state, 5, t0 + 100);
  assert.equal(clearRes.event.impactTier, 'milestone');
  assert.equal(clearRes.nextState.xp, state.xp + 25);
});

test('findNextUngradedCardIndex finds next ungraded card or wraps around to skipped earlier cards', () => {
  const hand = SAMPLE_WORDS.slice(0, 5);
  assert.equal(
    findNextUngradedCardIndex(hand, { [hand[0].id]: true }, hand[0].id),
    1
  );
  // User skipped index 2 and graded index 4 (last card): should wrap to index 2!
  const skippedGraded = {
    [hand[0].id]: true,
    [hand[1].id]: true,
    [hand[3].id]: true,
    [hand[4].id]: true,
  };
  assert.equal(findNextUngradedCardIndex(hand, skippedGraded, hand[4].id), 2);
  // All graded -> null
  const allGraded = {
    ...skippedGraded,
    [hand[2].id]: true,
  };
  assert.equal(findNextUngradedCardIndex(hand, allGraded, hand[2].id), null);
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

test('highlightWordSegments highlights inflected target words safely including sentence boundaries', () => {
  const segments = highlightWordSegments(
    'He abided by the mandate and abides today.',
    'abide'
  );
  assert.ok(segments.some((s) => s.matched && /abides/i.test(s.text)));

  const startSegments = highlightWordSegments(
    'Highly skilled workers were asked to remain.',
    'highly'
  );
  assert.deepEqual(startSegments, [
    { text: 'Highly', matched: true },
    { text: ' skilled workers were asked to remain.', matched: false },
  ]);

  const endSegments = highlightWordSegments(
    'They value this highly',
    'highly'
  );
  assert.deepEqual(endSegments, [
    { text: 'They value this ', matched: false },
    { text: 'highly', matched: true },
  ]);
});

test('STUDY_FOLIO_VOLUMES provides 4 curated study volumes with valid visual plates and specs', () => {
  assert.equal(STUDY_FOLIO_VOLUMES.length, 4);
  const seenIds = new Set<string>();
  for (const vol of STUDY_FOLIO_VOLUMES) {
    assert.ok(vol.plates.length >= 4, `Volume ${vol.id} should have at least 4 plates`);
    for (const plate of vol.plates) {
      assert.equal(seenIds.has(plate.id), false, `Duplicate plate id ${plate.id}`);
      seenIds.add(plate.id);
      assert.ok(
        Boolean(plate.diagramType) || Boolean(plate.imageUrl),
        `Plate ${plate.id} must have either a diagramType or imageUrl`
      );
      assert.equal(plate.versoSpecs.length, 4, `Plate ${plate.id} should have 4 specs`);
    }
  }
});

test('recordFolioPlateReview persists plate mastery independently from 211-word stats', () => {
  const t0 = new Date('2026-11-29T10:00:00Z').getTime();
  let state = createInitialLearningState(t0);
  const plateId = STUDY_FOLIO_VOLUMES[0].plates[0].id;

  const r1 = recordFolioPlateReview(state, plateId, 'learning', t0);
  state = r1.nextState;
  assert.equal(getPlateStatus(state, plateId), 'learning');
  assert.equal(computeStudyStats(state, SAMPLE_WORDS).learningCount, 0);

  const r2 = recordFolioPlateReview(state, plateId, 'mastered', t0 + 100);
  state = r2.nextState;
  assert.equal(getPlateStatus(state, plateId), 'mastered');
  assert.equal(r2.event.impactTier, 'breakthrough');
  assert.equal(computeStudyStats(state, SAMPLE_WORDS).masteredCount, 0);
});

test('bidirectional recall mask hides either meaning or word and migrates legacy boolean state', () => {
  assert.equal(normalizeRecallMaskMode(true), 'meaning');
  assert.equal(normalizeRecallMaskMode(false), 'off');
  assert.equal(normalizeRecallMaskMode('word'), 'word');
  assert.equal(normalizeRecallMaskMode('unknown'), 'off');

  assert.deepEqual(computeWordCardMask('off'), {
    hideWord: false,
    hideMeaning: false,
    isMaskedMode: false,
  });

  // Meaning masked mode: hides Chinese definition until revealed
  assert.deepEqual(computeWordCardMask('meaning', undefined), {
    hideWord: false,
    hideMeaning: true,
    isMaskedMode: true,
  });
  assert.deepEqual(computeWordCardMask('meaning', true), {
    hideWord: false,
    hideMeaning: false,
    isMaskedMode: true,
  });

  // Word masked mode: hides English word until revealed while keeping meaning visible
  assert.deepEqual(computeWordCardMask('word', undefined), {
    hideWord: true,
    hideMeaning: false,
    isMaskedMode: true,
  });
  assert.deepEqual(computeWordCardMask('word', true), {
    hideWord: false,
    hideMeaning: false,
    isMaskedMode: true,
  });
});

test('orderWordsByMode preserves sequential order and produces stable seeded shuffles', () => {
  const seq = orderWordsByMode(SAMPLE_WORDS, 'sequential', 42);
  assert.deepEqual(
    seq.map((w) => w.id),
    SAMPLE_WORDS.map((w) => w.id)
  );

  const shuffledA = orderWordsByMode(SAMPLE_WORDS, 'shuffle', 12345);
  const shuffledB = orderWordsByMode(SAMPLE_WORDS, 'shuffle', 12345);
  const shuffledC = orderWordsByMode(SAMPLE_WORDS, 'shuffle', 99999);

  assert.equal(shuffledA.length, SAMPLE_WORDS.length);
  assert.deepEqual(
    shuffledA.map((w) => w.id),
    shuffledB.map((w) => w.id)
  );
  assert.notDeepEqual(
    shuffledA.map((w) => w.id),
    SAMPLE_WORDS.map((w) => w.id)
  );
  assert.notDeepEqual(
    shuffledA.map((w) => w.id),
    shuffledC.map((w) => w.id)
  );
  assert.deepEqual(
    [...shuffledA].map((w) => w.id).sort(),
    [...SAMPLE_WORDS].map((w) => w.id).sort()
  );
});
