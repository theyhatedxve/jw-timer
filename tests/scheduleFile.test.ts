import assert from 'node:assert/strict';
import { test } from 'node:test';
import { emptyTaskAssignments, type TaskSchedule } from '../src/backend/domain/assignments/assignments';
import {
  createScheduleFile, decodeScheduleFile, encodeScheduleFile, MAX_SCHEDULE_FILE_BYTES, scheduleFileBytes,
} from '../src/backend/domain/assignments/scheduleFile';
import { createScheduleFileService } from '../src/backend/services/scheduleFileService';

const publisher = { id: 'a'.repeat(32), displayName: 'María 安', isActive: false, revision: 1 };
const schedule: TaskSchedule = {
  id: 'b'.repeat(32), meetingType: 'midweek', meetingDate: '2026-12-09', revision: 3, updatedAt: 1,
  assignments: { ...emptyTaskAssignments(), timer: publisher.id },
};
const makeFile = () => createScheduleFile(schedule, [publisher], 'North Congregation');

test('schedule file round trip contains only selected meeting identity, display fields and six slots', () => {
  const file = makeFile();
  const serialized = encodeScheduleFile(file);
  assert.deepEqual(decodeScheduleFile(serialized), file);
  assert.equal(file.scheduleId, schedule.id);
  assert.equal(file.revision, schedule.revision);
  assert.equal(file.assignments.timer, publisher.displayName);
  assert.equal(Object.keys(file.assignments).length, 6);
  assert.equal(file.assignments['mic-server-1'], null);
  assert.equal(file.assignments['mic-server-2'], null);
  assert.equal(serialized.includes(publisher.id), false);
  assert.equal(serialized.includes('isActive'), false);
  assert.equal(serialized.includes('updatedAt'), false);
  assert.equal(serialized.includes('publishers'), false);
});

test('same-name publishers remain valid because file names are display values, not local identities', () => {
  const second = { ...publisher, id: 'c'.repeat(32) };
  const file = createScheduleFile({ ...schedule, assignments: { ...schedule.assignments, 'mic-server-1': second.id } },
    [publisher, second], 'Congregation');
  assert.equal(file.assignments['mic-server-1'], file.assignments.timer);
  assert.throws(() => createScheduleFile(schedule, [], 'Congregation'), /missing/);
});

test('codec rejects unsupported versions, invalid metadata and unexpected private fields', () => {
  for (const change of [
    { format: 'jw-timer-backup' }, { version: 2 }, { scheduleId: 'invalid' },
    { revision: 0 }, { revision: 1.5 }, { revision: Number.MAX_SAFE_INTEGER + 1 },
    { meetingType: 'other' }, { meetingDate: '2026-02-30' }, { congregationName: '' },
    { congregationName: 'Name\nOther' }, { publisherIds: [publisher.id] },
  ]) {
    assert.throws(() => decodeScheduleFile(JSON.stringify({ ...makeFile(), ...change })));
  }
  assert.throws(() => decodeScheduleFile('{'));
  assert.throws(() => decodeScheduleFile('null'));
});

test('codec requires exactly six named slots and bounded valid publisher display text', () => {
  const assignments = makeFile().assignments;
  const { timer: omitted, ...missing } = assignments;
  void omitted;
  for (const slots of [missing, { ...assignments, extra: null }, [],
    { ...assignments, timer: '' }, { ...assignments, timer: 'Name\u0000' },
    { ...assignments, timer: 'x'.repeat(101) }, { ...assignments, timer: 10 },
    { ...assignments, timer: ' Publisher ' }, { ...assignments, timer: '\ud800' },
  ]) assert.throws(() => decodeScheduleFile(JSON.stringify({ ...makeFile(), assignments: slots })));
  const name = '安'.repeat(100);
  assert.equal(decodeScheduleFile(JSON.stringify({ ...makeFile(), assignments: { ...assignments, timer: name } })).assignments.timer, name);
});

test('payload limit counts UTF-8 bytes and rejects invalid Unicode before native sharing', () => {
  assert.equal(scheduleFileBytes('A安😀'), 8);
  assert.throws(() => scheduleFileBytes('\udfff'));
  assert.throws(() => decodeScheduleFile(' '.repeat(MAX_SCHEDULE_FILE_BYTES + 1)), /large/);
  const multibyte = JSON.stringify({ value: '安'.repeat(6000) });
  assert.ok(multibyte.length < MAX_SCHEDULE_FILE_BYTES);
  assert.throws(() => decodeScheduleFile(multibyte), /large/);
});

test('service rejects unsaved/stale schedules without calling native sharing', async () => {
  let calls = 0;
  const service = createScheduleFileService({ load: () => ({ schedule, publishers: [publisher], congregationName: 'Congregation' }) },
    { share: async () => { calls += 1; return 'opened'; } });
  await assert.rejects(service.share({ ...schedule, revision: 2 }), /changed/);
  await assert.rejects(service.share({ ...schedule, assignments: emptyTaskAssignments() }), /changed/);
  assert.equal(calls, 0);
});

test('service snapshots renamed publisher/profile names under caller-reserved fresh revision before await', async () => {
  const captured: string[] = [];
  let current = schedule;
  let name = 'First Congregation';
  let publisherName = 'First Publisher';
  const service = createScheduleFileService({ load: () => ({ schedule: current,
    publishers: [{ ...publisher, displayName: publisherName }], congregationName: name }) }, {
    share: async (serialized, filename) => {
      captured.push(serialized);
      assert.equal(filename, 'JW-Timer-midweek-2026-12-09.jwtschedule');
      return 'opened';
    },
  });
  const first = service.share(current);
  name = 'Renamed Congregation';
  publisherName = 'Renamed Publisher';
  current = { ...schedule, revision: 4 };
  assert.equal(await first, 'opened');
  assert.equal(await service.share(current), 'opened');
  const before = decodeScheduleFile(captured[0]!);
  const after = decodeScheduleFile(captured[1]!);
  assert.equal(before.congregationName, 'First Congregation');
  assert.equal(before.assignments.timer, 'First Publisher');
  assert.equal(after.congregationName, 'Renamed Congregation');
  assert.equal(after.assignments.timer, 'Renamed Publisher');
  assert.equal(before.scheduleId, after.scheduleId);
  assert.equal(after.revision, before.revision + 1);
});

test('native launch failure permits retry and concurrent shares are blocked', async () => {
  let attempts = 0;
  let finish: ((value: 'opened') => void) | undefined;
  const service = createScheduleFileService({ load: () => ({ schedule, publishers: [publisher], congregationName: 'Congregation' }) }, {
    share: () => {
      attempts += 1;
      if (attempts === 1) return Promise.reject(new Error('Chooser unavailable'));
      return new Promise(resolve => { finish = resolve; });
    },
  });
  await assert.rejects(service.share(schedule), /Chooser unavailable/);
  const sharing = service.share(schedule);
  await assert.rejects(service.share(schedule), /already open/);
  assert.ok(finish);
  finish('opened');
  assert.equal(await sharing, 'opened');
});
