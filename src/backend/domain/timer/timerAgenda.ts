import {
  createTimer,
  elapsed,
  type TimerState,
} from './timer';

import {
  isTimerProgram,
  type TimerProgram,
} from './timerProgram';
import {
  makeSessionCheckpoint,
} from './timerCheckpoint';

export function selectProgramPart(
  program: TimerProgram,
  index: number,
): TimerState {
  if (
    !isTimerProgram(program) ||
    !Number.isSafeInteger(index) ||
    index < 0 ||
    index >= program.parts.length
  ) {
    throw new Error('Invalid selected part.');
  }

  const part = program.parts[index];

  if (!part) throw new Error('Selected part is unavailable.');

  return {
    ...createTimer(part.durationMs),
    partIndex: index,
  };
}

export function switchProgramPart(
  program: TimerProgram,
  state: TimerState,
  index: number,
  nowMs: number,
  wallNowMs?: number,
): TimerState {
  const selected = selectProgramPart(program, index);
  const saved = makeSessionCheckpoint(program, state, nowMs, 0);
  const progress = saved.partElapsedMs
    ? [...saved.partElapsedMs]
    : program.parts.map(() => 0);
  progress[state.partIndex] = saved.elapsedMs;
  const selectedElapsed = progress[index] ?? 0;
  const validWall = wallNowMs !== undefined && Number.isSafeInteger(wallNowMs) && wallNowMs >= 0;
  const pausedMs =
    state.pausedAtMs !== undefined && validWall
      ? (state.pausedMs ?? 0) + Math.max(0, wallNowMs - state.pausedAtMs)
      : state.pausedMs;
  const pausedAtMs =
    state.programStartedAtMs !== undefined && validWall
      ? wallNowMs
      : undefined;

  return {
    ...selected,
    ...(state.programStartedAtMs === undefined ? {} : { programStartedAtMs: state.programStartedAtMs }),
    ...(pausedMs === undefined ? {} : { pausedMs }),
    ...(pausedAtMs === undefined ? {} : { pausedAtMs }),
    partElapsedMs: progress,
    elapsedBeforeMs: selectedElapsed,
    status: selectedElapsed > 0 ? 'paused' : 'ready',
  };
}

/** Edit the session snapshot only, retaining all elapsed progress and part identities. */
export function editSessionPart(
  program: TimerProgram,
  state: TimerState,
  index: number,
  title: string,
  durationMs: number,
  nowMs: number,
): { readonly program: TimerProgram; readonly timer: TimerState } {
  if (
    (state.status !== 'ready' && state.status !== 'paused') ||
    !Number.isSafeInteger(index) || index < 0 || !program.parts[index] ||
    typeof title !== 'string'
  ) throw new Error('This timer cannot be edited now.');
  makeSessionCheckpoint(program, state, nowMs, 0);
  const edited: TimerProgram = {
    ...program,
    parts: program.parts.map((part, position) => position === index
      ? { ...part, title: title.trim(), durationMs }
      : part),
  };
  if (!isTimerProgram(edited)) throw new Error('Invalid timer title or duration.');
  const timer = index === state.partIndex ? { ...state, durationMs } : state;
  makeSessionCheckpoint(edited, timer, nowMs, 0);
  return { program: edited, timer };
}
export function remainingProgramMs(
  program: TimerProgram,
  state: TimerState,
  nowMs: number,
): number {
  if (state.status === 'completed') return 0;

  const part = program.parts[state.partIndex];

  if (!part || part.durationMs !== state.durationMs) {
    throw new Error('Timer state does not match the program.');
  }

  const currentRemaining = Math.max(
    0,
    state.durationMs - elapsed(state, nowMs),
  );

  const laterRemaining = program.parts
    .slice(state.partIndex + 1)
    .reduce((total, item, offset) => total + Math.max(
      0,
      item.durationMs - (state.partElapsedMs?.[state.partIndex + 1 + offset] ?? 0),
    ), 0);

  return currentRemaining + laterRemaining;
}

/** Fixed target finish locked at program start; only part duration edits adjust it. */
export function fixedProgramFinishMs(
  program: TimerProgram,
  state: TimerState,
  wallNowMs: number,
  previousFinishMs?: number,
): number {
  const part = program.parts[state.partIndex];

  if (!part || part.durationMs !== state.durationMs) {
    throw new Error('Timer state does not match the program.');
  }

  const totalDurationMs = program.parts.reduce(
    (sum, item) => sum + item.durationMs,
    0,
  );

  if (state.programStartedAtMs !== undefined) {
    return state.programStartedAtMs + totalDurationMs;
  }

  if (state.status === 'completed' && previousFinishMs !== undefined) {
    return previousFinishMs;
  }

  return wallNowMs + totalDurationMs;
}

/** Anchor finish to program start across all parts; idle time, overtime, and edits adjust it; undertime keeps it fixed. */
export function estimatedProgramFinishMs(
  program: TimerProgram,
  state: TimerState,
  nowMs: number,
  wallNowMs: number,
  previousFinishMs?: number,
): number {
  const part = program.parts[state.partIndex];

  if (!part || part.durationMs !== state.durationMs) {
    throw new Error('Timer state does not match the program.');
  }

  let totalEffectiveMs = 0;

  for (const [index, item] of program.parts.entries()) {
    const partElapsedMs = index === state.partIndex
      ? elapsed(state, nowMs)
      : state.partElapsedMs?.[index] ?? 0;
    totalEffectiveMs += Math.max(item.durationMs, partElapsedMs);
  }

  if (state.programStartedAtMs !== undefined) {
    const activeIdleMs =
      (state.status === 'paused' || state.status === 'ready') &&
      state.pausedAtMs !== undefined
        ? Math.max(0, wallNowMs - state.pausedAtMs)
        : 0;
    const totalIdleMs = (state.pausedMs ?? 0) + activeIdleMs;
    return state.programStartedAtMs + totalIdleMs + totalEffectiveMs;
  }

  if (state.status === 'completed' && previousFinishMs !== undefined) {
    return previousFinishMs;
  }

  return wallNowMs + totalEffectiveMs;
}
