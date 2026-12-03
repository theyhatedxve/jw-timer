import { elapsed, type TimerState } from '../../backend/domain/timer/timer';
import type { TimerProgram } from '../../backend/domain/timer/timerProgram';

export function createClock12HourFormatter(timezone: string): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat('en-US', {
    timeZone: timezone,
    hour: 'numeric',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h12',
  });
}

export function formatTimerDuration(milliseconds: number): string {
  const seconds = Math.ceil(milliseconds / 1000);
  return [
    String(Math.floor(seconds / 60)).padStart(2, '0'),
    String(seconds % 60).padStart(2, '0'),
  ].join(':');
}

/** Read the active engine for this part and retained history for every other part. */
export function timerPartSummaries(program: TimerProgram, timer: TimerState, nowMs: number) {
  return program.parts.map((part, index) => {
    const elapsedMs = index === timer.partIndex
      ? elapsed(timer, nowMs)
      : timer.partElapsedMs?.[index] ?? 0;
    return {
      ...part,
      index,
      elapsedMs,
      durationLabel: formatTimerDuration(part.durationMs),
      elapsedLabel: formatTimerDuration(Math.floor(elapsedMs / 1000) * 1000),
    };
  });
}
