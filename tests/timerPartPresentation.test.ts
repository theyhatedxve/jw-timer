import assert from 'node:assert/strict';
import { test } from 'node:test';

import { elapsed, restart } from '../src/backend/domain/timer/timer';
import { makeSessionCheckpoint, restoreSession } from '../src/backend/domain/timer/timerCheckpoint';
import type { TimerProgram } from '../src/backend/domain/timer/timerProgram';
import { selectProgramPart } from '../src/backend/domain/timer/timerAgenda';
import { timerPartSummaries } from '../src/frontend/utils/timerPartPresentation';

const program: TimerProgram = {
  meetingId: null, revision: 0, title: 'Meeting',
  parts: [
    { id: 'one', title: 'Repeated title', sectionTitle: 'First section', durationMs: 10_000 },
    { id: 'two', title: 'Repeated title', sectionTitle: 'Second section', durationMs: 20_000 },
  ],
};

test('chooser identifies repeated titles by position and section without mutating the program', () => {
  const original = JSON.stringify(program);
  const rows = timerPartSummaries(program, selectProgramPart(program, 0), 5000);
  assert.deepEqual(rows.map(row => [row.id, row.index, row.sectionTitle]), [
    ['one', 0, 'First section'], ['two', 1, 'Second section'],
  ]);
  assert.deepEqual(rows.map(row => row.durationLabel), ['00:10', '00:20']);
  assert.deepEqual(rows.map(row => row.elapsedLabel), ['00:00', '00:00']);
  assert.equal(JSON.stringify(program), original);
});

test('chooser uses live current elapsed and saved history for other parts, including overtime', () => {
  const timer = {
    ...selectProgramPart(program, 0), status: 'running' as const,
    elapsedBeforeMs: 9000, startedAtMs: 1000, partElapsedMs: [9000, 8000],
  };
  const original = JSON.stringify(timer);
  const rows = timerPartSummaries(program, timer, 4500);
  assert.deepEqual(rows.map(row => row.elapsedMs), [12_500, 8000]);
  assert.deepEqual(rows.map(row => row.elapsedLabel), ['00:12', '00:08']);
  assert.equal(JSON.stringify(timer), original);
});

test('paused chooser progress excludes time spent paused', () => {
  const timer = { ...selectProgramPart(program, 1), status: 'paused' as const,
    elapsedBeforeMs: 7000, partElapsedMs: [4000, 7000] };
  assert.deepEqual(timerPartSummaries(program, timer, 1000), timerPartSummaries(program, timer, 90_000));
});

test('recovered restart resets only selected elapsed and waits for Start', () => {
  const timer = { ...selectProgramPart(program, 0), status: 'paused' as const,
    elapsedBeforeMs: 4500, partElapsedMs: [4500, 8000] };
  const saved = makeSessionCheckpoint(program, timer, 5000, 123);
  const restarted = restart(restoreSession(saved));
  const rows = timerPartSummaries(saved.program, restarted, 99_000);
  assert.equal(restarted.status, 'ready');
  assert.equal(elapsed(restarted, 99_000), 0);
  assert.deepEqual(rows.map(row => row.elapsedMs), [0, 8000]);
  const persisted = makeSessionCheckpoint(saved.program, restarted, 99_000, 456);
  assert.deepEqual(persisted.partElapsedMs, [0, 8000]);
  assert.equal(saved.elapsedMs, 4500);
  assert.deepEqual(saved.partElapsedMs, [4500, 8000]);
});
