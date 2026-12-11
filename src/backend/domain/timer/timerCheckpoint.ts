import { elapsed, isCheckpoint, type TimerState, type TimerStatus } from './timer';
import { isTimerProgram, practiceProgram, type TimerProgram } from './timerProgram';

export interface SessionCheckpoint {
  readonly schemaVersion: 2;
  readonly programStartedAtMs?: number;
  readonly pausedMs?: number;
  readonly pausedAtMs?: number;
  readonly partElapsedMs?: readonly number[];
  readonly program: TimerProgram;
  readonly partIndex: number;
  readonly elapsedMs: number;
  readonly status: TimerStatus;
  readonly savedAtMs: number;
}

export function isSessionCheckpoint(
  value: unknown,
): value is SessionCheckpoint {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const checkpoint = value as Record<string, unknown>;
  if (
    checkpoint.schemaVersion !== 2 ||
    !isTimerProgram(checkpoint.program) ||
    typeof checkpoint.partIndex !== 'number' ||
    !Number.isSafeInteger(checkpoint.partIndex) ||
    checkpoint.partIndex < 0 ||
    checkpoint.partIndex >= checkpoint.program.parts.length ||
    typeof checkpoint.elapsedMs !== 'number' ||
    !Number.isSafeInteger(checkpoint.elapsedMs) ||
    checkpoint.elapsedMs < 0 ||
    typeof checkpoint.savedAtMs !== 'number' ||
    !Number.isSafeInteger(checkpoint.savedAtMs) ||
    checkpoint.savedAtMs < 0 ||
    typeof checkpoint.status !== 'string' ||
    !['ready', 'running', 'paused', 'completed'].includes(
      checkpoint.status,
    )
  ) {
    return false;
  }

  if (
    checkpoint.programStartedAtMs !== undefined &&
    (
      typeof checkpoint.programStartedAtMs !== 'number' ||
      !Number.isSafeInteger(checkpoint.programStartedAtMs) ||
      checkpoint.programStartedAtMs < 0
    )
  ) {
    return false;
  }

  if (
    checkpoint.pausedMs !== undefined &&
    (
      typeof checkpoint.pausedMs !== 'number' ||
      !Number.isSafeInteger(checkpoint.pausedMs) ||
      checkpoint.pausedMs < 0
    )
  ) {
    return false;
  }

  if (
    checkpoint.pausedAtMs !== undefined &&
    (
      typeof checkpoint.pausedAtMs !== 'number' ||
      !Number.isSafeInteger(checkpoint.pausedAtMs) ||
      checkpoint.pausedAtMs < 0
    )
  ) {
    return false;
  }

  if (checkpoint.partElapsedMs !== undefined && (
    !Array.isArray(checkpoint.partElapsedMs) ||
    checkpoint.partElapsedMs.length !== checkpoint.program.parts.length ||
    checkpoint.partElapsedMs.some(time => !Number.isSafeInteger(time) || time < 0) ||
    checkpoint.partElapsedMs[checkpoint.partIndex] !== checkpoint.elapsedMs
  )) {
    return false;
  }

  if (checkpoint.status === 'ready' && checkpoint.elapsedMs !== 0) {
    return false;
  }

  return (
    checkpoint.status !== 'completed' ||
    checkpoint.partIndex === checkpoint.program.parts.length - 1
  );
}

export function parseSessionCheckpoint(
  value: unknown,
): SessionCheckpoint {
  if (isSessionCheckpoint(value)) return value;

  // Convert a valid legacy checkpoint in memory.
  // The stored row changes only after an explicit save.
  if (isCheckpoint(value)) {
    const converted: SessionCheckpoint = {
      schemaVersion: 2,
      program: practiceProgram(value.durationMs),
      partIndex: value.partIndex,
      elapsedMs: value.elapsedMs,
      status: value.status,
      savedAtMs: value.savedAtMs,
    };

    if (isSessionCheckpoint(converted)) return converted;
  }

  throw new Error(
    'The saved timer checkpoint is invalid. No data was reset.',
  );
}

export function makeSessionCheckpoint(
  program: TimerProgram,
  state: TimerState,
  nowMs: number,
  savedAtMs: number,
): SessionCheckpoint {
  const part = program.parts[state.partIndex];

  if (!part || part.durationMs !== state.durationMs) {
    throw new Error('Timer state does not match its program.');
  }

  const saved: SessionCheckpoint = {
    schemaVersion: 2,
    program,
    partIndex: state.partIndex,
    elapsedMs: Math.floor(elapsed(state, nowMs)),
    ...(state.programStartedAtMs === undefined ? {} : {
      programStartedAtMs: state.programStartedAtMs,
    }),
    ...(state.pausedMs === undefined ? {} : {
      pausedMs: state.pausedMs,
    }),
    ...(state.pausedAtMs === undefined ? {} : {
      pausedAtMs: state.pausedAtMs,
    }),
    ...(state.partElapsedMs === undefined ? {} : {
      partElapsedMs: state.partElapsedMs.map((time, index) =>
        index === state.partIndex ? Math.floor(elapsed(state, nowMs)) : time,
      ),
    }),
    status: state.status,
    savedAtMs,
  };

  if (!isSessionCheckpoint(saved)) {
    throw new Error('Invalid timer checkpoint.');
  }

  return saved;
}

export function restoreSession(
  saved: SessionCheckpoint,
): TimerState {
  const part = saved.program.parts[saved.partIndex];

  if (!part) throw new Error('Saved timer part is unavailable.');

  return {
    partIndex: saved.partIndex,
    durationMs: part.durationMs,
    elapsedBeforeMs: saved.elapsedMs,
    ...(saved.programStartedAtMs === undefined ? {} : { programStartedAtMs: saved.programStartedAtMs }),
    ...(saved.pausedMs === undefined ? {} : { pausedMs: saved.pausedMs }),
    ...(saved.pausedAtMs === undefined ? {} : { pausedAtMs: saved.pausedAtMs }),
    ...(saved.partElapsedMs === undefined ? {} : { partElapsedMs: [...saved.partElapsedMs] }),
    startedAtMs: null,
    status: saved.status === 'running'
      ? 'paused'
      : saved.status,
  };
}
export const SESSION_RECOVERY_AFTER_MS = 60 * 60 * 1000;

/** Rebase short interruptions onto this process clock; long absences require explicit recovery. */
export function resumeInterruptedSession(
  saved: SessionCheckpoint,
  wallNowMs: number,
  monotonicNowMs: number,
): { readonly timer: TimerState; readonly requiresRecovery: boolean } {
  if (!isSessionCheckpoint(saved)) throw new Error('Invalid interrupted session.');
  const restored = restoreSession(saved);
  if (saved.status === 'completed') return { timer: restored, requiresRecovery: false };
  const gapMs = wallNowMs - saved.savedAtMs;
  if (
    !Number.isSafeInteger(wallNowMs) || !Number.isFinite(monotonicNowMs) || monotonicNowMs < 0 ||
    gapMs < 0 || gapMs > SESSION_RECOVERY_AFTER_MS
  ) return { timer: restored, requiresRecovery: true };
  if (saved.status !== 'running') return { timer: restored, requiresRecovery: false };
  const resumedElapsedMs = saved.elapsedMs + gapMs;
  if (!Number.isSafeInteger(resumedElapsedMs)) return { timer: restored, requiresRecovery: true };
  return {
    requiresRecovery: false,
    timer: {
      ...restored,
      status: 'running',
      elapsedBeforeMs: resumedElapsedMs,
      startedAtMs: monotonicNowMs,
      ...(saved.partElapsedMs === undefined ? {} : {
        partElapsedMs: saved.partElapsedMs.map((time, index) =>
          index === saved.partIndex ? resumedElapsedMs : time,
        ),
      }),
    },
  };
}
