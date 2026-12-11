import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  checkpoint,
  createTimer,
  elapsed,
  next,
  start,
} from '../src/backend/domain/timer/timer';

import {
  createProgramTimer, isTimerProgram, practiceProgram,
  programFromMeeting,
} from '../src/backend/domain/timer/timerProgram';
import {
  makeSessionCheckpoint,
  parseSessionCheckpoint,
  restoreSession,
  resumeInterruptedSession,
  SESSION_RECOVERY_AFTER_MS,
} from '../src/backend/domain/timer/timerCheckpoint';

import { selectProgramPart, switchProgramPart } from '../src/backend/domain/timer/timerAgenda';

function meeting() {
  return {
    id: 'a'.repeat(32),
    revision: 1,
    draft: {
      title: 'Midweek program',
      meetingType: 'midweek' as const,
      meetingDate: '2026-11-25',
      startLocalTime: '18:30',
      timezone: 'Asia/Manila',
      programLanguage: 'en' as const,
      sections: [
        {
          id: 'b'.repeat(32),
          title: 'First section',
          parts: [
            {
              id: '1'.repeat(32),
              title: 'First timed part',
              kind: 'talk' as const,
              durationSeconds: 10,
              isTimed: true,
            },
            {
              id: '2'.repeat(32),
              title: 'Untimed prayer',
              kind: 'prayer' as const,
              durationSeconds: 0,
              isTimed: false,
            },
            {
              id: '3'.repeat(32),
              title: 'Second timed part',
              kind: 'study' as const,
              durationSeconds: 20,
              isTimed: true,
            },
            {
              id: '4'.repeat(32),
              title: 'Third timed part',
              kind: 'comments' as const,
              durationSeconds: 30,
              isTimed: true,
            },
          ],
        },
      ],
    },
  };
}

test('program preserves order and excludes untimed parts', () => {
  const program = programFromMeeting(meeting());

  assert.deepEqual(
    program.parts.map(part => part.title),
    [
      'First timed part',
      'Second timed part',
      'Third timed part',
    ],
  );

  assert.deepEqual(
    program.parts.map(part => part.durationMs),
    [10_000, 20_000, 30_000],
  );
});

test('meeting timer stays Ready until explicit Start', () => {
  const state = createProgramTimer(
    programFromMeeting(meeting()),
  );

  assert.equal(state.status, 'ready');
  assert.equal(elapsed(state, 50_000), 0);
});

test('Next uses each duration and waits for Start', () => {
  const program = programFromMeeting(meeting());
  const durations = program.parts.map(part => part.durationMs);

  const first = start(createProgramTimer(program), 1000);
  const second = next(first, 15_000, durations);

  assert.equal(first.status, 'running');
  assert.equal(first.partIndex, 0);
  assert.equal(second.partIndex, 1);
  assert.equal(second.durationMs, 20_000);
  assert.equal(second.status, 'ready');

  const third = next(second, 20_000, durations);

  assert.equal(third.partIndex, 2);
  assert.equal(third.durationMs, 30_000);
  assert.equal(third.status, 'ready');
  assert.equal(next(third, 25_000, durations).status, 'completed');
});

test('recovery keeps the snapshot and restores paused', () => {
  const input = meeting();
  const program = programFromMeeting(input);

  const saved = makeSessionCheckpoint(
    program,
    start(createProgramTimer(program), 1000),
    5000,
    100_000,
  );

  input.draft.title = 'Changed meeting title';

  const restored = restoreSession(
    parseSessionCheckpoint(
      JSON.parse(JSON.stringify(saved)),
    ),
  );

  assert.equal(saved.program.title, 'Midweek program');
  assert.equal(restored.status, 'paused');
  assert.equal(restored.startedAtMs, null);
  assert.equal(elapsed(restored, 900_000), 4000);
});

test('legacy checkpoints remain readable', () => {
  const legacy = checkpoint(createTimer(), 0, 1000);
  const converted = parseSessionCheckpoint(legacy);

  assert.equal(converted.schemaVersion, 2);
  assert.equal(converted.program.meetingId, null);
  assert.equal(converted.program.parts.length, 2);
  assert.equal(restoreSession(converted).status, 'ready');
});

test('invalid checkpoint indexes are rejected', () => {
  const program = programFromMeeting(meeting());

  const saved = makeSessionCheckpoint(
    program,
    createProgramTimer(program),
    0,
    1000,
  );

  assert.throws(() =>
    parseSessionCheckpoint({
      ...saved,
      partIndex: program.parts.length,
    }),
  );
});

test('a program without timed parts is rejected', () => {
  const input = meeting();

  input.draft.sections = [];

  assert.throws(
    () => programFromMeeting(input),
    /no timed parts/,
  );
});
test('short interruptions resume running timers with closed time, including overtime', () => {
  const program = programFromMeeting(meeting());
  const saved = makeSessionCheckpoint(program, start(createProgramTimer(program), 1000), 5000, 100_000);
  const resumed = resumeInterruptedSession(saved, 120_000, 50);
  assert.equal(resumed.requiresRecovery, false);
  assert.equal(resumed.timer.status, 'running');
  assert.equal(resumed.timer.startedAtMs, 50);
  assert.equal(elapsed(resumed.timer, 50), 24_000);
  assert.equal(elapsed(resumed.timer, 1050), 25_000);
  assert.equal(saved.elapsedMs, 4000);
  assert.equal(saved.status, 'running');
});

test('one-hour boundary auto-resumes; longer interruptions require paused recovery without closed time', () => {
  const program = programFromMeeting(meeting());
  const saved = makeSessionCheckpoint(program, start(createProgramTimer(program), 0), 1000, 100_000);
  const boundary = resumeInterruptedSession(saved, 100_000 + SESSION_RECOVERY_AFTER_MS, 10);
  assert.equal(boundary.requiresRecovery, false);
  assert.equal(elapsed(boundary.timer, 10), 1000 + SESSION_RECOVERY_AFTER_MS);
  const long = resumeInterruptedSession(saved, 100_001 + SESSION_RECOVERY_AFTER_MS, 10);
  assert.equal(long.requiresRecovery, true);
  assert.equal(long.timer.status, 'paused');
  assert.equal(long.timer.startedAtMs, null);
  assert.equal(elapsed(long.timer, 900_000), 1000);
});

test('manual Ready and Paused states never auto-start or accumulate closed time', () => {
  const program = programFromMeeting(meeting());
  for (const status of ['ready', 'paused'] as const) {
    const state = { ...createProgramTimer(program), status, elapsedBeforeMs: status === 'ready' ? 0 : 4000 };
    const saved = makeSessionCheckpoint(program, state, 5000, 100_000);
    const short = resumeInterruptedSession(saved, 110_000, 0);
    assert.equal(short.requiresRecovery, false);
    assert.equal(short.timer.status, status);
    assert.equal(elapsed(short.timer, 999_999), saved.elapsedMs);
    assert.equal(resumeInterruptedSession(saved, 100_001 + SESSION_RECOVERY_AFTER_MS, 0).requiresRecovery, true);
  }
});

test('successive interruptions count downtime once and retain every part history', () => {
  const program = programFromMeeting(meeting());
  const state = { ...start(createProgramTimer(program), 1000), partElapsedMs: [4000, 8000, 0] };
  const saved = makeSessionCheckpoint(program, state, 5000, 100_000);
  const first = resumeInterruptedSession(saved, 105_000, 10);
  assert.equal(elapsed(first.timer, 10), 9000);
  assert.deepEqual(first.timer.partElapsedMs, [9000, 8000, 0]);
  const rebased = makeSessionCheckpoint(program, first.timer, 10, 105_000);
  const second = resumeInterruptedSession(rebased, 110_000, 0);
  assert.equal(elapsed(second.timer, 0), 14_000);
  assert.deepEqual(second.timer.partElapsedMs, [14_000, 8000, 0]);
  assert.deepEqual(saved.partElapsedMs, [4000, 8000, 0]);
});

test('clock rollback or invalid clocks require recovery without changing the saved snapshot', () => {
  const program = programFromMeeting(meeting());
  const saved = makeSessionCheckpoint(program, start(createProgramTimer(program), 0), 1000, 100_000);
  const clocks: readonly (readonly [number, number])[] = [[99_999, 0], [NaN, 0], [110_000, NaN], [110_000, -1]];
  for (const [wall, monotonic] of clocks) {
    const result = resumeInterruptedSession(saved, wall, monotonic);
    assert.equal(result.requiresRecovery, true);
    assert.equal(result.timer.status, 'paused');
    assert.equal(result.timer.elapsedBeforeMs, saved.elapsedMs);
  }
  assert.equal(resumeInterruptedSession({ ...saved, elapsedMs: Number.MAX_SAFE_INTEGER }, 100_001, 0).requiresRecovery, true);
});

test('completed programs stay completed even after a long closure', () => {
  const program = programFromMeeting(meeting());
  const lastPart = program.parts[program.parts.length - 1];
  assert.ok(lastPart);
  const saved = makeSessionCheckpoint(program, {
    ...createProgramTimer(program), status: 'completed', partIndex: program.parts.length - 1,
    durationMs: lastPart.durationMs, elapsedBeforeMs: 1500,
  }, 5000, 100_000);
  const result = resumeInterruptedSession(saved, 100_001 + SESSION_RECOVERY_AFTER_MS, 0);
  assert.equal(result.requiresRecovery, false);
  assert.equal(result.timer.status, 'completed');
  assert.equal(elapsed(result.timer, 900_000), 1500);
});

const practice = practiceProgram();
const twoPartPractice = { ...practice, parts: practice.parts.slice(0, 2) };

test('optional date metadata rejects impossible dates', () => {
  assert.equal(isTimerProgram({ ...twoPartPractice, meetingDate: '2026-02-30' }), false);
  assert.equal(isTimerProgram(twoPartPractice), true);
});

test('timer history retains overtime and rejects malformed persisted progress', () => {
  const second = switchProgramPart(twoPartPractice, start(selectProgramPart(twoPartPractice, 0), 0), 1, 12000);
  const firstAgain = switchProgramPart(twoPartPractice, second, 0, 13000);
  assert.equal(firstAgain.elapsedBeforeMs, 12000);
  const saved = makeSessionCheckpoint(twoPartPractice, firstAgain, 13000, 20000);
  assert.throws(() => parseSessionCheckpoint({ ...saved, partElapsedMs: [1] }));
  assert.throws(() => parseSessionCheckpoint({ ...saved, partElapsedMs: [-1, 0] }));
  assert.throws(() => parseSessionCheckpoint({ ...saved, partElapsedMs: [0, 0] }));
  assert.throws(() => parseSessionCheckpoint({ ...saved, partElapsedMs: [12000, 0.5] }));
});

test('legacy session checkpoints can begin preserving per-part elapsed time', () => {
  const saved = makeSessionCheckpoint(twoPartPractice, start(selectProgramPart(twoPartPractice, 0), 1000), 5000, 10000);
  assert.equal(saved.partElapsedMs, undefined);
  const recovered = restoreSession(saved);
  const second = switchProgramPart(twoPartPractice, recovered, 1, 6000);
  const firstAgain = switchProgramPart(twoPartPractice, second, 0, 7000);
  assert.equal(firstAgain.elapsedBeforeMs, 4000);
});
