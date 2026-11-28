export type FeelPreset = 'crisp' | 'weighted';

export type PhysicsMode = 'idle' | 'dragging' | 'coasting' | 'settling';

export interface PhysicsConfig {
  stiffness: number;
  dampingRatio: number;
  glideFriction: number;
  flickGain: number;
  maxVelocity: number;
  handoffVelocity: number;
  settlePosEps: number;
  settleVelEps: number;
  wheelImpulseGain: number;
}

export const FEEL_PRESETS: Record<FeelPreset, PhysicsConfig> = {
  crisp: {
    stiffness: 185,
    dampingRatio: 1.06,
    glideFriction: 4.4,
    flickGain: 1.0,
    maxVelocity: 16,
    handoffVelocity: 1.4,
    settlePosEps: 0.0008,
    settleVelEps: 0.008,
    wheelImpulseGain: 0.026,
  },
  weighted: {
    stiffness: 118,
    dampingRatio: 1.08,
    glideFriction: 3.3,
    flickGain: 1.15,
    maxVelocity: 14,
    handoffVelocity: 1.25,
    settlePosEps: 0.0008,
    settleVelEps: 0.008,
    wheelImpulseGain: 0.024,
  },
};

export const MAX_FLIP_DEG = 176;
const SUBSTEP_DT = 1 / 240;

export interface PointerSample {
  timeMs: number;
  progress: number;
}

export interface BookPhysicsState {
  progress: number;
  velocity: number;
  target: number | null;
  mode: PhysicsMode;
  totalLeaves: number;
  feel: FeelPreset;
  dragStartProgress: number;
  dragOriginY: number;
  samples: PointerSample[];
  lastWheelTimeMs: number;
}

export interface LeafKinematics {
  index: number;
  localProgress: number;
  angleDeg: number;
  zOffsetPx: number;
  zIndex: number;
  isUpperHalf: boolean;
  isTurning: boolean;
  rectoHighlightOpacity: number;
  rectoShadeOpacity: number;
  versoShadeOpacity: number;
  underlayShadowOpacity: number;
}

export interface WordlistCardKinematics {
  index: number;
  relativeDepth: number;
  angleDeg: number;
  translateXPx: number;
  translateZPx: number;
  opacity: number;
  shadeOpacity: number;
  zIndex: number;
}

export function clamp(value: number, min: number, max: number): number {
  if (value < min) return min;
  if (value > max) return max;
  return value;
}

export function createInitialPhysicsState(
  totalLeaves: number,
  initialPage = 0,
  feel: FeelPreset = 'weighted'
): BookPhysicsState {
  const clamped = clamp(Math.round(initialPage), 0, totalLeaves);
  return {
    progress: clamped,
    velocity: 0,
    target: clamped,
    mode: 'idle',
    totalLeaves,
    feel,
    dragStartProgress: clamped,
    dragOriginY: 0,
    samples: [],
    lastWheelTimeMs: 0,
  };
}

export function setPhysicsFeel(
  state: BookPhysicsState,
  feel: FeelPreset
): BookPhysicsState {
  return { ...state, feel };
}

export function jumpToPage(
  state: BookPhysicsState,
  pageIndex: number
): BookPhysicsState {
  const clamped = clamp(Math.round(pageIndex), 0, state.totalLeaves);
  if (
    state.mode === 'idle' &&
    Math.abs(state.progress - clamped) < 0.0005
  ) {
    return { ...state, progress: clamped, velocity: 0, target: clamped };
  }
  const diff = clamped - state.progress;
  const nextProgress =
    Math.abs(diff) > 8 ? clamped - Math.sign(diff) * 4 : state.progress;
  return {
    ...state,
    progress: nextProgress,
    velocity: Math.abs(diff) > 8 ? Math.sign(diff) * 8 : state.velocity,
    target: clamped,
    mode: 'settling',
  };
}

export function stepPageBy(
  state: BookPhysicsState,
  delta: number
): BookPhysicsState {
  const base =
    state.mode === 'settling' && state.target !== null
      ? state.target
      : Math.round(state.progress);
  return jumpToPage(state, base + delta);
}

export function beginDrag(
  state: BookPhysicsState,
  pointerY: number,
  timeMs: number
): BookPhysicsState {
  return {
    ...state,
    mode: 'dragging',
    velocity: 0,
    target: null,
    dragStartProgress: state.progress,
    dragOriginY: pointerY,
    samples: [{ timeMs, progress: state.progress }],
  };
}

export interface DragOptions {
  singlePage?: boolean;
}

export function updateDrag(
  state: BookPhysicsState,
  pointerY: number,
  timeMs: number,
  dragPxPerPage: number,
  options?: DragOptions
): BookPhysicsState {
  if (state.mode !== 'dragging') return state;

  const safeScale = Math.max(dragPxPerPage, 120);
  // Dragging UP (pointerY < dragOriginY) flips pages UP (progress increases).
  // Dragging DOWN (pointerY > dragOriginY) flips pages DOWN (progress decreases).
  const deltaProgress = (state.dragOriginY - pointerY) / safeScale;
  let nextProgress = clamp(
    state.dragStartProgress + deltaProgress,
    0,
    state.totalLeaves
  );

  if (options?.singlePage) {
    const anchor = clamp(Math.round(state.dragStartProgress), 0, state.totalLeaves);
    nextProgress = clamp(
      nextProgress,
      Math.max(0, anchor - 1),
      Math.min(state.totalLeaves, anchor + 1)
    );
  }

  const cutoff = timeMs - 95;
  const recentSamples = state.samples.filter((s) => s.timeMs >= cutoff);
  recentSamples.push({ timeMs, progress: nextProgress });

  let instantVel = state.velocity;
  if (recentSamples.length >= 2) {
    const oldest = recentSamples[0];
    const newest = recentSamples[recentSamples.length - 1];
    const dtSec = (newest.timeMs - oldest.timeMs) / 1000;
    if (dtSec > 0.004) {
      instantVel = (newest.progress - oldest.progress) / dtSec;
    }
  }

  const config = FEEL_PRESETS[state.feel];
  return {
    ...state,
    progress: nextProgress,
    velocity: clamp(instantVel, -config.maxVelocity, config.maxVelocity),
    samples: recentSamples,
  };
}

export function endDrag(
  state: BookPhysicsState,
  timeMs: number,
  options?: DragOptions
): BookPhysicsState {
  if (state.mode !== 'dragging') return state;

  const config = FEEL_PRESETS[state.feel];
  const cutoff = timeMs - 95;
  const recent = state.samples.filter((s) => s.timeMs >= cutoff);

  let releaseVelocity = state.velocity;
  if (recent.length >= 2) {
    const first = recent[0];
    const last = recent[recent.length - 1];
    const dtSec = (last.timeMs - first.timeMs) / 1000;
    if (dtSec > 0.008) {
      releaseVelocity = ((last.progress - first.progress) / dtSec) * config.flickGain;
    } else {
      releaseVelocity = 0;
    }
  } else {
    releaseVelocity = 0;
  }

  releaseVelocity = clamp(
    releaseVelocity,
    -config.maxVelocity,
    config.maxVelocity
  );

  if (options?.singlePage) {
    const anchor = clamp(Math.round(state.dragStartProgress), 0, state.totalLeaves);
    const moved = state.progress - anchor;
    let target = anchor;
    if (moved > 0.14 || (releaseVelocity > 0.55 && moved > 0.03)) {
      target = Math.min(state.totalLeaves, anchor + 1);
    } else if (moved < -0.14 || (releaseVelocity < -0.55 && moved < -0.03)) {
      target = Math.max(0, anchor - 1);
    }

    return {
      ...state,
      mode: 'settling',
      velocity: clamp(releaseVelocity, -6, 6),
      target,
      samples: [],
    };
  }

  // If user flicked with real momentum, coast across pages sequentially before settling.
  if (Math.abs(releaseVelocity) >= config.handoffVelocity) {
    return {
      ...state,
      mode: 'coasting',
      velocity: releaseVelocity,
      target: null,
      samples: [],
    };
  }

  // Otherwise engage critically-damped snap directly toward nearest directional leaf.
  const directionalBias = clamp(releaseVelocity * 0.14, -0.35, 0.35);
  const target = clamp(
    Math.round(state.progress + directionalBias),
    0,
    state.totalLeaves
  );

  return {
    ...state,
    mode: 'settling',
    velocity: releaseVelocity,
    target,
    samples: [],
  };
}

export function applyWheelDelta(
  state: BookPhysicsState,
  deltaY: number,
  deltaMode: number,
  timeMs: number
): BookPhysicsState {
  if (state.mode === 'dragging') return state;

  const config = FEEL_PRESETS[state.feel];
  const pixelDelta =
    deltaMode === 1 ? deltaY * 36 : deltaMode === 2 ? deltaY * 400 : deltaY;

  if (Math.abs(pixelDelta) < 0.5) return state;

  const impulse = pixelDelta * config.wheelImpulseGain;
  const nextVelocity = clamp(
    state.velocity + impulse,
    -config.maxVelocity,
    config.maxVelocity
  );

  return {
    ...state,
    mode: 'coasting',
    velocity: nextVelocity,
    target: null,
    lastWheelTimeMs: timeMs,
  };
}

export function stepPhysics(
  state: BookPhysicsState,
  dtSeconds: number,
  nowMs: number
): BookPhysicsState {
  if (state.mode === 'idle' || state.mode === 'dragging') {
    return state;
  }

  const clampedDt = Math.min(Math.max(dtSeconds, 0), 0.05);
  if (clampedDt === 0) return state;

  const config = FEEL_PRESETS[state.feel];
  const steps = Math.max(1, Math.ceil(clampedDt / SUBSTEP_DT));
  const h = clampedDt / steps;
  const damping = 2 * config.dampingRatio * Math.sqrt(config.stiffness);
  const omega = Math.sqrt(config.stiffness);

  let p = state.progress;
  let v = state.velocity;
  let mode: PhysicsMode = state.mode;
  let target = state.target;

  for (let s = 0; s < steps; s++) {
    if (mode === 'coasting') {
      // Viscous air & paper drag
      const accel = -config.glideFriction * v;
      v += accel * h;
      p += v * h;

      // Hard clamp at book covers with zero bounce
      if (p <= 0) {
        p = 0;
        v = 0;
        target = 0;
        mode = 'idle';
        break;
      }
      if (p >= state.totalLeaves) {
        p = state.totalLeaves;
        v = 0;
        target = state.totalLeaves;
        mode = 'idle';
        break;
      }

      const wheelIdleTooLong =
        state.lastWheelTimeMs > 0 && nowMs - state.lastWheelTimeMs > 90;

      if (
        Math.abs(v) <= config.handoffVelocity ||
        (wheelIdleTooLong && Math.abs(v) <= config.handoffVelocity * 1.4)
      ) {
        // Project resting target without overshoot
        const projected = p + v / config.glideFriction;
        const computedTarget = clamp(
          Math.round(projected),
          0,
          state.totalLeaves
        );
        // Cap excess velocity relative to remaining distance to prevent overshoot
        const dist = computedTarget - p;
        const maxSafeVel = Math.max(0.8, Math.abs(dist) * omega);
        if (Math.sign(v) === Math.sign(dist) && Math.abs(v) > maxSafeVel) {
          v = Math.sign(v) * maxSafeVel;
        }
        target = computedTarget;
        mode = 'settling';
      }
    }

    if (mode === 'settling') {
      const dest = target ?? clamp(Math.round(p), 0, state.totalLeaves);
      const displacement = dest - p;
      const accel = config.stiffness * displacement - damping * v;
      v += accel * h;
      p += v * h;

      if (p <= 0 && dest === 0) {
        p = 0;
        v = 0;
        mode = 'idle';
        break;
      }
      if (p >= state.totalLeaves && dest === state.totalLeaves) {
        p = state.totalLeaves;
        v = 0;
        mode = 'idle';
        break;
      }

      if (
        Math.abs(dest - p) < config.settlePosEps &&
        Math.abs(v) < config.settleVelEps
      ) {
        p = dest;
        v = 0;
        target = dest;
        mode = 'idle';
        break;
      }
    }
  }

  return {
    ...state,
    progress: clamp(p, 0, state.totalLeaves),
    velocity: v,
    target,
    mode,
  };
}

export function computeLeafKinematics(
  index: number,
  progress: number,
  totalLeaves: number
): LeafKinematics {
  const localProgress = clamp(progress - index, 0, 1);
  const angleDeg = localProgress * MAX_FLIP_DEG;
  const angleRad = (angleDeg * Math.PI) / 180;
  const isUpperHalf = localProgress >= 0.5;
  const isTurning = localProgress > 0.0005 && localProgress < 0.9995;

  let zOffsetPx = 0;
  if (localProgress <= 0.0005) {
    const stackDepth = Math.max(0, index - progress);
    zOffsetPx = stackDepth > 0 ? -Math.min(stackDepth, 6) * 2 : 0;
  } else if (localProgress >= 0.9995) {
    const stackDepth = Math.max(0, progress - 1 - index);
    zOffsetPx = stackDepth > 0 ? -Math.min(stackDepth, 6) * 2 : 0;
  }

  // Strictly monotonic z-index invariant:
  // - Turning leaves sit cleanly above resting stacks.
  // - Lower resting stack: lower index on top.
  // - Upper resting stack: higher index on top.
  let zIndex: number;
  if (isTurning) {
    zIndex = totalLeaves + 50 + (isUpperHalf ? index : totalLeaves - index);
  } else if (isUpperHalf) {
    zIndex = index + 1;
  } else {
    zIndex = totalLeaves - index;
  }

  // Directional book-page lighting (purely internal face overlays, zero layout impact)
  const sinAngle = Math.sin(angleRad);
  const rectoHighlightOpacity =
    localProgress < 0.5 ? Math.max(0, sinAngle * 0.07) : 0;
  const rectoShadeOpacity =
    localProgress < 0.5 ? Math.pow(localProgress * 2, 1.4) * 0.2 : 0.2;
  const versoShadeOpacity =
    localProgress >= 0.5 ? Math.pow((1 - localProgress) * 2, 1.3) * 0.26 : 0.26;

  // Check if the leaf directly above this one on the lower stack is currently lifting
  const aboveLeafLocal = clamp(progress - (index - 1), 0, 1);
  const aboveLeafLifting =
    index > 0 &&
    localProgress <= 0.0005 &&
    aboveLeafLocal > 0.0005 &&
    aboveLeafLocal < 0.7;
  const underlayShadowOpacity = aboveLeafLifting
    ? 0.22 * (1 - aboveLeafLocal / 0.7) * Math.sin(aboveLeafLocal * Math.PI)
    : 0;

  return {
    index,
    localProgress,
    angleDeg,
    zOffsetPx,
    zIndex,
    isUpperHalf,
    isTurning,
    rectoHighlightOpacity,
    rectoShadeOpacity,
    versoShadeOpacity,
    underlayShadowOpacity,
  };
}

/**
 * Computes 3D kinematics for the Wordlist stack anchored along an invisible
 * LEFT vertical pillar (`transform-origin: 0% 50%`):
 * - Active front card (d === 0) sits upright and face-on (`0deg`).
 * - When swiping/scrolling forward (d < 0), the departing front card's LEFT
 *   edge remains stationary while its RIGHT edge tilts FORWARD toward the
 *   viewer (`rotateY < 0`, swinging `0deg -> -96deg`) around the left pillar.
 * - Behind cards (d > 0) fan cleanly to the right and tilt progressively
 *   inward (`rotateY > 0`, `+10deg`, `+20deg`, `+30deg`) into depth.
 */
export function computeWordlistCardKinematics(
  index: number,
  progress: number,
  totalCards: number
): WordlistCardKinematics {
  const d = index - progress;

  if (d < 0) {
    // Departing front card: left edge stationary, right edge tilts FORWARD (+Z).
    // Keep cardstock completely opaque until nearly edge-on (~70deg) to avoid text ghosting.
    const t = clamp(-d, 0, 1);
    const angleDeg = t === 0 ? 0 : -t * 96;
    const translateXPx = 0;
    const translateZPx = t * 22;
    const opacity = t <= 0.72 ? 1 : clamp(1 - (t - 0.72) / 0.24, 0, 1);
    const shadeOpacity = t * 0.08;
    const zIndex = totalCards + 60 - Math.round(t * 10);

    return {
      index,
      relativeDepth: d,
      angleDeg,
      translateXPx,
      translateZPx,
      opacity,
      shadeOpacity,
      zIndex,
    };
  }

  // Active card (d === 0) or behind cards fanned inward to the right (d > 0)
  const clampedDepth = Math.min(d, 4.5);
  const angleDeg = clampedDepth === 0 ? 0 : clampedDepth * 9.5;
  // Reveal a crisp ~12px stepped paper edge per card without exposing inner button edges
  const translateXPx =
    clampedDepth === 0
      ? 0
      : clampedDepth * 38 + Math.max(0, clampedDepth - 1) * clampedDepth * 7;
  const translateZPx = clampedDepth === 0 ? 0 : -clampedDepth * 48;
  const opacity = d <= 3.5 ? 1 : clamp(1 - (d - 3.5) / 0.8, 0, 1);
  const shadeOpacity = clamp(clampedDepth * 0.06, 0, 0.26);
  const zIndex = totalCards + 40 - Math.round(clampedDepth * 8);

  return {
    index,
    relativeDepth: d,
    angleDeg,
    translateXPx,
    translateZPx,
    opacity,
    shadeOpacity,
    zIndex,
  };
}
