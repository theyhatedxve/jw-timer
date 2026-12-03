import assert from 'node:assert/strict';
import { test } from 'node:test';

import {
  createTimer,
  elapsed,
  pause,
  restart,
  next,
  start,
} from '../src/backend/domain/timer/timer';

import {
  isTimerProgram,
  makeSessionCheckpoint,
  parseSessionCheckpoint,
  restoreSession,
  type TimerProgram,
} from '../src/backend/domain/timer/timerProgram';

import {
  editSessionPart,
  estimatedProgramFinishMs,
  fixedProgramFinishMs,
  remainingProgramMs,
  selectProgramPart,
  switchProgramPart,
} from '../src/backend/domain/timer/timerAgenda';

import {
  createClock12HourFormatter,
} from '../src/frontend/utils/timerPartPresentation';

const program: TimerProgram = {
  meetingId: null,
  revision: 0,
  title: 'Sample program',
  parts: [
    {
      id: 'first',
      title: 'First part',
      durationMs: 10_000,
    },
    {
      id: 'second',
      title: 'Second part',
      durationMs: 20_000,
    },
  ],
};

test('selecting a row loads Ready without starting', () => {
  const selected = selectProgramPart(program, 1);

  assert.equal(selected.partIndex, 1);
  assert.equal(selected.durationMs, 20_000);
  assert.equal(selected.status, 'ready');
  assert.equal(selected.elapsedBeforeMs, 0);
  assert.equal(selected.startedAtMs, null);
});

test('selection rejects an unavailable row', () => {
  assert.throws(() => selectProgramPart(program, -1));
  assert.throws(() => selectProgramPart(program, 2));
});

test('remaining time includes the active and later parts', () => {
  const running = start(createTimer(10_000), 1000);

  assert.equal(
    remainingProgramMs(program, running, 6000),
    25_000,
  );
});

test('overtime does not subtract from later allotted time', () => {
  const running = start(createTimer(10_000), 1000);

  assert.equal(
    remainingProgramMs(program, running, 15_000),
    20_000,
  );
});

test('a completed program has no remaining scheduled time', () => {
  const durations = [10_000, 20_000];

  const second = next(createTimer(), 0, durations);
  const completed = next(second, 0, durations);

  assert.equal(
    remainingProgramMs(program, completed, 0),
    0,
  );
});

test('optional date metadata rejects impossible dates', () => {
  assert.equal(
    isTimerProgram({
      ...program,
      meetingDate: '2026-02-30',
    }),
    false,
  );

  assert.equal(isTimerProgram(program), true);
});

test('switching timers preserves elapsed time for each part and resumes from it', () => {
  const first = start(selectProgramPart(program, 0), 1000);
  const second = switchProgramPart(program, first, 1, 3750);
  assert.equal(second.status, 'ready');

  const returning = switchProgramPart(program, start(second, 5000), 0, 6500);
  assert.equal(returning.elapsedBeforeMs, 2750);
  assert.equal(returning.status, 'paused');
  assert.equal(elapsed(start(returning, 8000), 9000), 3750);
  assert.equal(remainingProgramMs(program, returning, 6500), 7250 + 18500);

  const saved = makeSessionCheckpoint(program, returning, 6500, 10000);
  const recovered = restoreSession(parseSessionCheckpoint(JSON.parse(JSON.stringify(saved))));
  const secondAgain = switchProgramPart(program, recovered, 1, 7000);
  assert.equal(secondAgain.elapsedBeforeMs, 1500);
  assert.equal(secondAgain.status, 'paused');
});

test('Restart part clears only that part while retaining other timers', () => {
  const second = switchProgramPart(program, start(selectProgramPart(program, 0), 0), 1, 3000);
  const firstAgain = switchProgramPart(program, start(second, 4000), 0, 6000);
  const resetFirst = restart(firstAgain);
  const returnSecond = switchProgramPart(program, resetFirst, 1, 7000);
  assert.equal(returnSecond.elapsedBeforeMs, 2000);
  assert.equal(switchProgramPart(program, returnSecond, 0, 8000).elapsedBeforeMs, 0);
});

test('timer history retains overtime and rejects malformed persisted progress', () => {
  const second = switchProgramPart(program, start(selectProgramPart(program, 0), 0), 1, 12000);
  const firstAgain = switchProgramPart(program, second, 0, 13000);
  assert.equal(firstAgain.elapsedBeforeMs, 12000);
  const saved = makeSessionCheckpoint(program, firstAgain, 13000, 20000);
  assert.throws(() => parseSessionCheckpoint({ ...saved, partElapsedMs: [1] }));
  assert.throws(() => parseSessionCheckpoint({ ...saved, partElapsedMs: [-1, 0] }));
  assert.throws(() => parseSessionCheckpoint({ ...saved, partElapsedMs: [0, 0] }));
  assert.throws(() => parseSessionCheckpoint({ ...saved, partElapsedMs: [12000, 0.5] }));
});

test('legacy session checkpoints can begin preserving per-part elapsed time', () => {
  const saved = makeSessionCheckpoint(program, start(selectProgramPart(program, 0), 1000), 5000, 10000);
  assert.equal(saved.partElapsedMs, undefined);
  const recovered = restoreSession(saved);
  const second = switchProgramPart(program, recovered, 1, 6000);
  const firstAgain = switchProgramPart(program, second, 0, 7000);
  assert.equal(firstAgain.elapsedBeforeMs, 4000);
});

test('finish estimate stays fixed while running, continues when stopped, and stays same at undertime next', () => {
  const running = start(selectProgramPart(program, 0), 1000, 100_000);
  const finish = estimatedProgramFinishMs(program, running, 1000, 100_000);
  assert.equal(finish, 130_000);
  assert.equal(estimatedProgramFinishMs(program, running, 6000, 105_000, finish), finish);

  // Pausing moves estimated finish later by stopped wall time.
  const paused = pause(running, 6000, 105_000);
  assert.equal(elapsed(paused, 60_000), 5000);
  assert.equal(estimatedProgramFinishMs(program, paused, 7000, 106_000, finish), 131_000);
  assert.equal(estimatedProgramFinishMs(program, paused, 16_000, 115_000, finish), 140_000);

  // Resuming locks the adjusted finish while running.
  const resumed = start(paused, 16_000, 115_000);
  assert.equal(estimatedProgramFinishMs(program, resumed, 16_000, 115_000, finish), 140_000);
  assert.equal(estimatedProgramFinishMs(program, resumed, 18_000, 117_000, finish), 140_000);

  // Proceeding to next while undertime (7s elapsed of 10s allotted) keeps finish unchanged at Next,
  // then continues moving while waiting (not moving) in ready state until Start.
  const second = next(resumed, 18_000, [10_000, 20_000], 117_000);
  assert.equal(second.programStartedAtMs, 100_000);
  assert.equal(estimatedProgramFinishMs(program, second, 18_000, 117_000, 140_000), 140_000);
  assert.equal(estimatedProgramFinishMs(program, second, 25_000, 124_000, 140_000), 147_000);

  const runningSecond = start(second, 25_000, 124_000);
  assert.equal(estimatedProgramFinishMs(program, runningSecond, 35_000, 134_000, 147_000), 147_000);
});

test('fixed finish locks at program start and only changes when part durations are edited', () => {
  const ready = selectProgramPart(program, 0);
  assert.equal(fixedProgramFinishMs(program, ready, 100_000), 130_000);
  assert.equal(fixedProgramFinishMs(program, ready, 105_000), 135_000);

  const running = start(ready, 1000, 105_000);
  assert.equal(fixedProgramFinishMs(program, running, 105_000), 135_000);
  assert.equal(fixedProgramFinishMs(program, running, 125_000), 135_000);

  const paused = pause(running, 16_000, 120_000);
  assert.equal(fixedProgramFinishMs(program, paused, 180_000), 135_000);

  const added = editSessionPart(program, paused, 1, 'Second part', 25_000, 16_000);
  assert.equal(fixedProgramFinishMs(added.program, added.timer, 180_000), 140_000);

  const reduced = editSessionPart(added.program, added.timer, 1, 'Second part', 15_000, 16_000);
  assert.equal(fixedProgramFinishMs(reduced.program, reduced.timer, 180_000), 130_000);

  const second = next(reduced.timer, 16_000, [10_000, 15_000], 180_000);
  assert.equal(fixedProgramFinishMs(reduced.program, second, 200_000), 130_000);
});

test('overtime adds to fixed finish and is preserved after moving to next part', () => {
  const running = start(selectProgramPart(program, 0), 1000, 100_000);
  assert.equal(estimatedProgramFinishMs(program, running, 11_000, 110_000), 130_000);
  const overtimeFinish = estimatedProgramFinishMs(program, running, 16_000, 115_000);
  assert.equal(overtimeFinish, 135_000);

  const second = next(running, 16_000, [10_000, 20_000], 115_000);
  assert.equal(estimatedProgramFinishMs(program, second, 16_000, 115_000), 135_000);
  assert.equal(estimatedProgramFinishMs(program, second, 20_000, 119_000), 139_000);

  const secondOvertime = start(second, 20_000, 119_000);
  assert.equal(estimatedProgramFinishMs(program, secondOvertime, 43_000, 142_000), 142_000);

  const completed = next(secondOvertime, 43_000, [10_000, 20_000], 142_000);
  assert.equal(completed.status, 'completed');
  assert.equal(estimatedProgramFinishMs(program, completed, 90_000, 189_000), 142_000);
});

test('editing another part duration adjusts fixed estimated finish for the whole program', () => {
  const running = start(selectProgramPart(program, 0), 1000, 100_000);
  const paused = pause(running, 5000, 104_000);
  assert.equal(estimatedProgramFinishMs(program, paused, 5000, 104_000), 130_000);

  const longer = editSessionPart(program, paused, 1, 'Second part', 25_000, 5000);
  assert.equal(estimatedProgramFinishMs(longer.program, longer.timer, 5000, 104_000), 135_000);

  const shorter = editSessionPart(longer.program, longer.timer, 1, 'Second part', 15_000, 5000);
  assert.equal(estimatedProgramFinishMs(shorter.program, shorter.timer, 5000, 104_000), 125_000);
});

test('program start and pause anchors survive switching parts and checkpoint restore', () => {
  const first = start(selectProgramPart(program, 0), 1000, 100_000);
  const paused = pause(first, 3750, 102_750);
  const second = switchProgramPart(program, paused, 1, 3750, 107_750);
  assert.equal(second.programStartedAtMs, 100_000);
  assert.equal(second.pausedMs, 5000);
  assert.equal(second.pausedAtMs, 107_750);
  const saved = makeSessionCheckpoint(program, second, 3750, 107_750);
  assert.equal(saved.programStartedAtMs, 100_000);
  assert.equal(saved.pausedMs, 5000);
  const restored = restoreSession(parseSessionCheckpoint(JSON.parse(JSON.stringify(saved))));
  assert.equal(restored.programStartedAtMs, 100_000);
  assert.equal(restored.pausedMs, 5000);
  assert.equal(estimatedProgramFinishMs(program, restored, 3750, 107_750), 135_000);
  assert.equal(estimatedProgramFinishMs(program, restored, 50_000, 150_000), 177_250);
  assert.equal(fixedProgramFinishMs(program, restored, 150_000), 130_000);
  assert.throws(() => parseSessionCheckpoint({ ...saved, programStartedAtMs: -1 }));
  assert.throws(() => parseSessionCheckpoint({ ...saved, programStartedAtMs: 1.5 }));
  assert.throws(() => parseSessionCheckpoint({ ...saved, pausedMs: -1 }));
  assert.throws(() => parseSessionCheckpoint({ ...saved, pausedAtMs: -1 }));
});

test('initial ready estimate tracks wall time before first start and completion retains finish', () => {
  const ready = selectProgramPart(program, 0);
  assert.equal(estimatedProgramFinishMs(program, ready, 0, 100_000), 130_000);
  assert.equal(estimatedProgramFinishMs(program, ready, 5000, 105_000, 130_000), 135_000);
  const completed = next(next(ready, 0, [10_000, 20_000]), 0, [10_000, 20_000]);
  assert.equal(estimatedProgramFinishMs(program, completed, 60_000, 160_000, 130_000), 130_000);
});

test('estimated finish clock formatter uses 12-hour AM/PM format', () => {
  const formatter = createClock12HourFormatter('UTC');
  assert.equal(formatter.format(new Date('2026-12-03T00:05:09.000Z')), '12:05:09 AM');
  assert.equal(formatter.format(new Date('2026-12-03T12:30:00.000Z')), '12:30:00 PM');
  assert.equal(formatter.format(new Date('2026-12-03T20:37:33.000Z')), '8:37:33 PM');
});

test('editing the active session timer preserves elapsed time, progress and source program', () => {
  let timer = pause(start(selectProgramPart(program, 0), 0), 4000);
  timer = { ...timer, partElapsedMs: [4000, 7000] };
  const before = structuredClone(program);
  const edited = editSessionPart(program, timer, 0, '  Updated timer  ', 3000, 4000);
  assert.deepEqual(program, before);
  assert.equal(edited.program.parts[0]?.title, 'Updated timer');
  assert.equal(edited.program.parts[0]?.durationMs, 3000);
  assert.equal(edited.program.parts[0]?.id, program.parts[0]?.id);
  assert.equal(edited.timer.status, 'paused');
  assert.equal(edited.timer.durationMs, 3000);
  assert.equal(elapsed(edited.timer, 50_000), 4000);
  assert.deepEqual(edited.timer.partElapsedMs, [4000, 7000]);
  const saved = makeSessionCheckpoint(edited.program, edited.timer, 4000, 123);
  assert.equal(parseSessionCheckpoint(saved).program.parts[0]?.durationMs, 3000);
  assert.equal(elapsed(restoreSession(saved), 50_000), 4000);
});

test('editing a different session part leaves the current timer untouched and updates remaining time', () => {
  const timer = pause(start(selectProgramPart(program, 0), 0), 4000);
  const edited = editSessionPart(program, timer, 1, 'Later part', 50_000, 4000);
  assert.equal(edited.timer, timer);
  assert.equal(edited.program.parts[0], program.parts[0]);
  assert.equal(edited.program.parts[1]?.id, program.parts[1]?.id);
  assert.equal(remainingProgramMs(edited.program, edited.timer, 4000), 56_000);
  assert.equal(remainingProgramMs(program, timer, 4000), 26_000);
});

test('session edits reject running, completed, invalid input and incompatible snapshots', () => {
  const ready = selectProgramPart(program, 0);
  assert.throws(() => editSessionPart(program, start(ready, 0), 0, 'Title', 1000, 100));
  assert.throws(() => editSessionPart(program, { ...ready, status: 'completed' }, 0, 'Title', 1000, 100));
  for (const index of [-1, 0.5, 2]) {
    assert.throws(() => editSessionPart(program, ready, index, 'Title', 1000, 0));
  }
  for (const duration of [0, -1, 86_400_001, 1.5, NaN, Infinity]) {
    assert.throws(() => editSessionPart(program, ready, 0, 'Title', duration, 0));
  }
  for (const title of ['', '  ', 'x'.repeat(201)]) {
    assert.throws(() => editSessionPart(program, ready, 0, title, 1000, 0));
  }
  assert.throws(() => editSessionPart(program, { ...ready, durationMs: 999 }, 0, 'Title', 1000, 0));
});

test('ready session edits keep the timer ready and allow the duration limit', () => {
  const ready = selectProgramPart(program, 0);
  const edited = editSessionPart(program, ready, 0, 'Full day', 86_400_000, 0);
  assert.equal(edited.timer.status, 'ready');
  assert.equal(elapsed(edited.timer, 99_000), 0);
  assert.equal(edited.timer.durationMs, 86_400_000);
});
