export type TimerStatus = 'ready' | 'running' | 'paused' | 'completed';

export interface TimerState {
  readonly partIndex: number;
  readonly durationMs: number;
  readonly elapsedBeforeMs: number;
  readonly startedAtMs: number | null;
  readonly programStartedAtMs?: number;
  readonly pausedMs?: number;
  readonly pausedAtMs?: number;
  readonly partElapsedMs?: readonly number[];
  readonly status: TimerStatus;
}

export interface TimerCheckpoint {
  readonly schemaVersion: 1;
  readonly partIndex: number;
  readonly durationMs: number;
  readonly elapsedMs: number;
  readonly status: TimerStatus;
  readonly savedAtMs: number;
}

export const PART_TITLES = ['Synthetic part 1', 'Synthetic part 2'] as const;

export const MAX_TIMER_DURATION_MS = 86_400_000;

export function createTimer(durationMs = 10_000): TimerState {
  if (
    !Number.isSafeInteger(durationMs) ||
    durationMs <= 0 ||
    durationMs > MAX_TIMER_DURATION_MS
  ) {
    throw new Error(
      'Timer duration must be between 1 ms and 24 hours.',
    );
  }

  return {
    partIndex: 0,
    durationMs,
    elapsedBeforeMs: 0,
    startedAtMs: null,
    status: 'ready',
  };
}

export function elapsed(state: TimerState, nowMs: number): number {
  return state.elapsedBeforeMs + (
    state.status === 'running' && state.startedAtMs !== null
      ? Math.max(0, nowMs - state.startedAtMs) : 0
  );
}

function isValidWallMs(value: number | undefined): value is number {
  return value !== undefined && Number.isSafeInteger(value) && value >= 0;
}

function commitPause(state: TimerState, wallNowMs?: number): number | undefined {
  if (state.pausedAtMs !== undefined && isValidWallMs(wallNowMs)) {
    return (state.pausedMs ?? 0) + Math.max(0, wallNowMs - state.pausedAtMs);
  }
  return state.pausedMs;
}

export function start(state: TimerState, nowMs: number, wallNowMs?: number): TimerState {
  if (state.status !== 'ready' && state.status !== 'paused') return state;
  const programStartedAtMs =
    state.programStartedAtMs === undefined && isValidWallMs(wallNowMs)
      ? wallNowMs
      : state.programStartedAtMs;
  const pausedMs = commitPause(state, wallNowMs);
  const { pausedAtMs: _clearedPause, ...rest } = state;
  return {
    ...rest,
    status: 'running',
    startedAtMs: nowMs,
    ...(programStartedAtMs === undefined ? {} : { programStartedAtMs }),
    ...(pausedMs === undefined ? {} : { pausedMs }),
  };
}

export function pause(state: TimerState, nowMs: number, wallNowMs?: number): TimerState {
  if (state.status !== 'running') return state;
  const pausedAtMs =
    state.programStartedAtMs !== undefined && isValidWallMs(wallNowMs)
      ? wallNowMs
      : undefined;
  return {
    ...state,
    status: 'paused',
    elapsedBeforeMs: elapsed(state, nowMs),
    startedAtMs: null,
    ...(pausedAtMs === undefined ? {} : { pausedAtMs }),
  };
}

export function restart(state: TimerState, wallNowMs?: number): TimerState {
  const pausedMs = commitPause(state, wallNowMs);
  const pausedAtMs =
    state.programStartedAtMs !== undefined && isValidWallMs(wallNowMs)
      ? wallNowMs
      : undefined;
  const { pausedAtMs: _clearedPause, ...rest } = state;
  return {
    ...rest,
    status: 'ready',
    elapsedBeforeMs: 0,
    startedAtMs: null,
    ...(pausedMs === undefined ? {} : { pausedMs }),
    ...(pausedAtMs === undefined ? {} : { pausedAtMs }),
    ...(state.partElapsedMs === undefined ? {} : {
      partElapsedMs: state.partElapsedMs.map((time, index) =>
        index === state.partIndex ? 0 : time,
      ),
    }),
  };
}

export function next(
  state: TimerState,
  nowMs: number,
  durations: readonly number[] =
    PART_TITLES.map(() => state.durationMs),
  wallNowMs?: number,
): TimerState {
  if (state.status === 'completed') return state;

  if (
    durations.length === 0 ||
    durations.some(duration =>
      !Number.isSafeInteger(duration) ||
      duration <= 0 ||
      duration > MAX_TIMER_DURATION_MS
    ) ||
    !Number.isInteger(state.partIndex) ||
    state.partIndex < 0 ||
    state.partIndex >= durations.length
  ) {
    throw new Error('Invalid timer program.');
  }

  const currentElapsedMs = Math.floor(elapsed(state, nowMs));
  const progress =
    state.partElapsedMs && state.partElapsedMs.length === durations.length
      ? [...state.partElapsedMs]
      : durations.map(() => 0);
  progress[state.partIndex] = currentElapsedMs;

  const pausedMs = commitPause(state, wallNowMs);
  const { pausedAtMs: _clearedPause, ...rest } = state;

  if (state.partIndex === durations.length - 1) {
    return {
      ...rest,
      status: 'completed',
      elapsedBeforeMs: elapsed(state, nowMs),
      partElapsedMs: progress,
      startedAtMs: null,
      ...(pausedMs === undefined ? {} : { pausedMs }),
    };
  }

  const partIndex = state.partIndex + 1;
  const durationMs = durations[partIndex];

  if (durationMs === undefined) {
    throw new Error('The next part is unavailable.');
  }

  const nextElapsedMs = progress[partIndex] ?? 0;
  const nextPausedAtMs =
    state.programStartedAtMs !== undefined && isValidWallMs(wallNowMs)
      ? wallNowMs
      : undefined;

  return {
    ...restart(state, wallNowMs),
    partIndex,
    durationMs,
    partElapsedMs: progress,
    elapsedBeforeMs: nextElapsedMs,
    status: nextElapsedMs > 0 ? 'paused' : 'ready',
    ...(nextPausedAtMs === undefined ? {} : { pausedAtMs: nextPausedAtMs }),
  };
}

export function checkpoint(state: TimerState, nowMs: number, savedAtMs: number): TimerCheckpoint {
  return {
    schemaVersion: 1, partIndex: state.partIndex, durationMs: state.durationMs,
    elapsedMs: Math.floor(elapsed(state, nowMs)), status: state.status, savedAtMs,
  };
}

export function recover(saved: TimerCheckpoint): TimerState {
  return {
    partIndex: saved.partIndex, durationMs: saved.durationMs,
    elapsedBeforeMs: saved.elapsedMs, startedAtMs: null,
    status: saved.status === 'running' ? 'paused' : saved.status,
  };
}

export function isCheckpoint(value: unknown): value is TimerCheckpoint {
  if (typeof value !== 'object' || value === null) return false;
  const row = value as Record<string, unknown>;
  return row.schemaVersion === 1 &&
    typeof row.partIndex === 'number' && Number.isInteger(row.partIndex) &&
    row.partIndex >= 0 && row.partIndex < PART_TITLES.length &&
    typeof row.durationMs === 'number' && Number.isSafeInteger(row.durationMs) &&
    row.durationMs > 0 && row.durationMs <= 3_600_000 &&
    typeof row.elapsedMs === 'number' && Number.isSafeInteger(row.elapsedMs) && row.elapsedMs >= 0 &&
    typeof row.savedAtMs === 'number' && Number.isSafeInteger(row.savedAtMs) && row.savedAtMs >= 0 &&
    typeof row.status === 'string' && ['ready', 'running', 'paused', 'completed'].includes(row.status);
}

export function formatTime(state: TimerState, nowMs: number): string {
  const remaining = state.durationMs - elapsed(state, nowMs);
  const seconds = remaining > 0 ? Math.ceil(remaining / 1000) : Math.floor(-remaining / 1000);
  const digits = `${Math.floor(seconds / 60).toString().padStart(2, '0')}:${(seconds % 60).toString().padStart(2, '0')}`;
  return remaining <= 0 ? `+${digits}` : digits;
}
