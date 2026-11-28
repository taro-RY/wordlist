import test from 'node:test';
import assert from 'node:assert/strict';
import {
  applyWheelDelta,
  beginDrag,
  computeLeafKinematics,
  computeWordlistCardKinematics,
  createInitialPhysicsState,
  endDrag,
  jumpToPage,
  MAX_FLIP_DEG,
  stepPageBy,
  stepPhysics,
  updateDrag,
} from './bookFlipPhysics';

function simulateToRest(
  initial: ReturnType<typeof createInitialPhysicsState>,
  maxSeconds = 3.5
) {
  let state = initial;
  const dt = 1 / 60;
  const steps = Math.ceil(maxSeconds / dt);
  let now = 1000;
  const trajectory: number[] = [state.progress];

  for (let i = 0; i < steps; i++) {
    now += dt * 1000;
    state = stepPhysics(state, dt, now);
    trajectory.push(state.progress);
    if (state.mode === 'idle') break;
  }
  return { final: state, trajectory };
}

test('stepPageBy advances and reverses monotonically with zero overshoot jitter', () => {
  const s0 = createInitialPhysicsState(8, 0, 'weighted');
  const s1 = stepPageBy(s0, 1);
  const { final, trajectory } = simulateToRest(s1);

  assert.equal(final.mode, 'idle');
  assert.equal(final.progress, 1);

  // Verify monotonic non-decreasing progress (no bounce/overshoot past 1.0)
  for (let i = 1; i < trajectory.length; i++) {
    assert.ok(
      trajectory[i] >= trajectory[i - 1] - 1e-6,
      `Expected monotonic rise, saw drop ${trajectory[i - 1]} -> ${trajectory[i]}`
    );
    assert.ok(
      trajectory[i] <= 1 + 1e-5,
      `Expected zero overshoot past 1.0, saw ${trajectory[i]}`
    );
  }

  // Reverse back down
  const sBack = stepPageBy(final, -1);
  const backSim = simulateToRest(sBack);
  assert.equal(backSim.final.mode, 'idle');
  assert.equal(backSim.final.progress, 0);
  for (let i = 1; i < backSim.trajectory.length; i++) {
    assert.ok(
      backSim.trajectory[i] <= backSim.trajectory[i - 1] + 1e-6,
      `Expected monotonic drop, saw rise ${backSim.trajectory[i - 1]} -> ${backSim.trajectory[i]}`
    );
    assert.ok(backSim.trajectory[i] >= -1e-5);
  }
});

test('dragging up increases progress 1:1 and fast upward flick flips sequentially across pages', () => {
  let state = createInitialPhysicsState(8, 0, 'crisp');
  state = beginDrag(state, 600, 100);
  state = updateDrag(state, 520, 120, 320); // +0.25 pages
  state = updateDrag(state, 420, 145, 320); // +0.5625 pages
  state = updateDrag(state, 320, 165, 320); // +0.875 pages

  assert.ok(Math.abs(state.progress - 0.875) < 1e-6);
  assert.ok(state.velocity > 5, 'Expected strong upward release velocity');

  const released = endDrag(state, 170);
  assert.equal(released.mode, 'coasting');

  const { final } = simulateToRest(released);
  assert.equal(final.mode, 'idle');
  assert.ok(
    final.progress >= 2 && final.progress <= 8,
    `Expected inertia flick to carry to page >= 2, got ${final.progress}`
  );
});

test('slow partial drag below midpoint settles cleanly back down to current page', () => {
  let state = createInitialPhysicsState(8, 2, 'weighted');
  state = beginDrag(state, 500, 100);
  state = updateDrag(state, 470, 260, 320); // slow drag +0.09375
  state = updateDrag(state, 440, 420, 320); // slow drag +0.1875
  const released = endDrag(state, 440);

  const { final } = simulateToRest(released);
  assert.equal(final.mode, 'idle');
  assert.equal(final.progress, 2);
});

test('wheel scroll notch advances one page cleanly without snapping back', () => {
  const s0 = createInitialPhysicsState(8, 0, 'crisp');
  const afterWheel = applyWheelDelta(s0, 100, 0, 1000);
  assert.equal(afterWheel.mode, 'coasting');

  const { final } = simulateToRest(afterWheel);
  assert.equal(final.mode, 'idle');
  assert.equal(final.progress, 1);
});

test('jumpToPage traverses multi-page gap cleanly to exact target', () => {
  const s0 = createInitialPhysicsState(8, 1, 'weighted');
  const jumped = jumpToPage(s0, 6);
  const { final, trajectory } = simulateToRest(jumped, 4);

  assert.equal(final.mode, 'idle');
  assert.equal(final.progress, 6);
  assert.ok(trajectory.some((p) => p > 2.5 && p < 4.5), 'Expected sequential intermediate progress');
});

test('computeLeafKinematics keeps z-order strictly consistent and angles bounded', () => {
  const total = 8;
  // Mid-flip at progress = 2.4 (Leaf 0,1 on upper spread, Leaf 2 turning, Leaf 3..7 on lower stack)
  const leaves = Array.from({ length: total }, (_, i) =>
    computeLeafKinematics(i, 2.4, total)
  );

  // Leaf 0 & 1 resting on upper spread
  assert.equal(leaves[0].angleDeg, MAX_FLIP_DEG);
  assert.equal(leaves[1].angleDeg, MAX_FLIP_DEG);
  assert.ok(leaves[1].zIndex > leaves[0].zIndex, 'More recently flipped leaf 1 must sit above leaf 0');

  // Leaf 2 actively turning
  assert.equal(leaves[2].isTurning, true);
  assert.ok(Math.abs(leaves[2].angleDeg - 0.4 * MAX_FLIP_DEG) < 1e-6);
  assert.ok(leaves[2].zIndex > leaves[1].zIndex && leaves[2].zIndex > leaves[3].zIndex);

  // Leaf 3..7 resting on lower stack
  assert.equal(leaves[3].angleDeg, 0);
  assert.ok(leaves[3].zIndex > leaves[4].zIndex, 'Top unread leaf 3 must sit above leaf 4');
  assert.ok(leaves[3].underlayShadowOpacity > 0, 'Leaf 3 should receive soft shadow from lifting leaf 2');

  // Continuity check at exact integer boundary progress = 2.0
  const atBoundary = computeLeafKinematics(2, 2.0, total);
  assert.equal(atBoundary.zOffsetPx, 0);
  assert.equal(atBoundary.angleDeg, 0);
});

test('computeWordlistCardKinematics keeps front card flat, behind cards tilted inward around left pillar, and exiting card right edge forward', () => {
  const total = 24;
  const front = computeWordlistCardKinematics(1, 1.0, total);
  const second = computeWordlistCardKinematics(2, 1.0, total);
  const third = computeWordlistCardKinematics(3, 1.0, total);
  const fourth = computeWordlistCardKinematics(4, 1.0, total);

  // Frontmost active card is completely upright face-on
  assert.equal(front.angleDeg, 0);
  assert.equal(front.translateXPx, 0);
  assert.equal(front.translateZPx, 0);
  assert.equal(front.opacity, 1);

  // Behind cards tilt progressively inward around the left vertical axis (positive rotateY)
  assert.ok(second.angleDeg > 0, 'Second card should tilt inward around left pillar');
  assert.ok(third.angleDeg > second.angleDeg, 'Third card should tilt inward more than second');
  assert.ok(fourth.angleDeg > third.angleDeg, 'Fourth card should tilt inward more than third');
  assert.ok(front.zIndex > second.zIndex && second.zIndex > third.zIndex);

  // Departing card (d < 0) keeps left edge stationary and swings right edge FORWARD (negative rotateY)
  const exiting = computeWordlistCardKinematics(0, 0.35, total);
  assert.equal(exiting.translateXPx, 0);
  assert.ok(exiting.angleDeg < 0, 'Exiting card right edge swings forward (+Z via negative rotateY)');
  assert.ok(exiting.zIndex > front.zIndex);
});

test('singlePage touch swipe advances strictly 1 page even on fast long swipe', () => {
  let state = createInitialPhysicsState(210, 5, 'weighted');
  state = beginDrag(state, 0, 100);
  state = updateDrag(state, -480, 125, 220, { singlePage: true });
  state = updateDrag(state, -900, 145, 220, { singlePage: true });

  // Even a huge fast swipe is clamped to +1 page from start anchor (5 -> 6)
  assert.equal(state.progress, 6);

  const released = endDrag(state, 150, { singlePage: true });
  assert.equal(released.mode, 'settling');
  assert.equal(released.target, 6);

  const { final } = simulateToRest(released);
  assert.equal(final.progress, 6);

  // Reverse fast swipe from 6 -> 5 strictly 1 page
  let back = beginDrag(final, 0, 500);
  back = updateDrag(back, 500, 530, 220, { singlePage: true });
  const backReleased = endDrag(back, 535, { singlePage: true });
  assert.equal(backReleased.target, 5);
});

