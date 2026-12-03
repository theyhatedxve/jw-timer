import assert from 'node:assert/strict';
import { test } from 'node:test';
import { emptyTaskAssignments } from '../src/backend/domain/assignments/assignments';
import { MAX_RECEIVED_SCHEDULES } from '../src/backend/domain/assignments/receivedSchedule';

import {
  BACKUP_TABLES,
  BackupFailure,
  decodeBackup,
} from '../src/backend/domain/backups/backupFormat';

function archive() {
  const tables: Record<string, unknown> = Object.fromEntries(
    BACKUP_TABLES.map(table => [table, []]),
  );

  return {
    format: 'jw-timer-backup',
    version: 1,
    schema: 8,
    createdAt: 1,
    migrations: Array.from({ length: 8 }, (_, index) => ({
      version: index + 1,
      checksum: 'fnv1a32:1234abcd',
    })),
    tables,
  };
}

test('version 4 backs up bounded received snapshots independently of local task schedules', () => {
  const received = { token: 'c'.repeat(32), receivedAt: 1, schedule: {
    format: 'jw-timer-schedule', version: 1, scheduleId: 'd'.repeat(32), revision: 2,
    congregationName: 'Received Congregation', meetingType: 'weekend', meetingDate: '2026-12-13',
    assignments: { ...emptyTaskAssignments(), timer: 'Received name' },
  } };
  const value = { ...archive(), version: 4, syncDrafts: [], taskSchedules: [], receivedSchedules: [received] };
  assert.deepEqual(decodeBackup(JSON.stringify(value)).receivedSchedules, [received]);
  for (const receivedSchedules of [undefined, null, {}, [null], [received, received],
    [received, { ...received, schedule: { ...received.schedule, scheduleId: 'e'.repeat(32) } }],
    [{ ...received, receivedAt: -1 }], [{ ...received, token: 'invalid' }],
    [{ ...received, schedule: { ...received.schedule, assignments: { ...received.schedule.assignments, timer: '' } } }],
    Array.from({ length: MAX_RECEIVED_SCHEDULES + 1 }, () => received),
  ]) assert.throws(() => decodeBackup(JSON.stringify({ ...value, receivedSchedules })));
  assert.throws(() => decodeBackup(JSON.stringify({ ...value, version: 3 })));
});

test('version 3 carries dated task schedules while legacy formats cannot carry them', () => {
  const task = { id: 'b'.repeat(32), meetingType: 'midweek', meetingDate: '2026-12-09',
    revision: 1, updatedAt: 1, assignments: { ...emptyTaskAssignments(), timer: 'a'.repeat(32) } };
  const value = { ...archive(), version: 3, syncDrafts: [], taskSchedules: [task] };
  assert.deepEqual(decodeBackup(JSON.stringify(value)).taskSchedules, [task]);
  assert.throws(() => decodeBackup(JSON.stringify({ ...value, version: 2 })));
  assert.throws(() => decodeBackup(JSON.stringify({ ...value, taskSchedules: [task, task] })));
  assert.throws(() => decodeBackup(JSON.stringify({ ...value, taskSchedules: [{ ...task, meetingDate: 'invalid' }] })));
  assert.throws(() => decodeBackup(JSON.stringify({ ...value, taskSchedules: [{ ...task,
    assignments: { ...task.assignments, 'mic-server-1': 'a'.repeat(32) } }] })));
});

test('accepts legacy version 1 content without sync drafts', () => {
  const decoded = decodeBackup(JSON.stringify(archive()));
  assert.equal(decoded.version, 1);
  assert.equal(decoded.schema, 8);
  assert.equal(decoded.syncDrafts, undefined);
});

test('accepts version 2 content with bounded plain sync drafts at schema 8', () => {
  const dataset = {
    version: 2,
    congregationId: 'a'.repeat(32),
    publishers: [],
    meetings: [],
  };
  const input = { ...archive(), version: 2, syncDrafts: [dataset] };
  const decoded = decodeBackup(JSON.stringify(input));

  assert.equal(decoded.version, 2);
  assert.equal(decoded.schema, 8);
  assert.equal(decoded.migrations.length, 8);
  assert.deepEqual(decoded.syncDrafts, [dataset]);
  assert.deepEqual(
    decodeBackup(JSON.stringify({ ...input, syncDrafts: [] })).syncDrafts,
    [],
  );
  assert.equal(decodeBackup(JSON.stringify({
    ...input,
    syncDrafts: Array.from({ length: 256 }, () => dataset),
  })).syncDrafts?.length, 256);
});

test('rejects malformed JSON', () => {
  assert.throws(() => decodeBackup('{'));
});

test('rejects unsupported archive and database versions', () => {
  for (const change of [{ version: 0 }, { version: 5 }, { schema: 9 }]) {
    assert.throws(() =>
      decodeBackup(JSON.stringify({ ...archive(), ...change })),
    );
  }
});

test('version 3 requires a bounded list of valid task schedules', () => {
  for (const taskSchedules of [undefined, null, {}, [null], Array.from({ length: 5001 }, () => ({}))]) {
    assert.throws(() => decodeBackup(JSON.stringify({ ...archive(), version: 3, syncDrafts: [], taskSchedules })));
  }
});

test('rejects sync drafts in legacy version 1 archives', () => {
  assert.throws(() => decodeBackup(JSON.stringify({
    ...archive(), syncDrafts: [],
  })), (error: unknown) => error instanceof BackupFailure && error.code === 'invalid');
});

test('rejects missing, malformed and excessive version 2 sync drafts', () => {
  for (const syncDrafts of [
    undefined,
    null,
    {},
    [null],
    [{ version: 2, congregationId: 'invalid', publishers: [], meetings: [] }],
    [{
      version: 2,
      congregationId: 'a'.repeat(32),
      publishers: [],
      meetings: [],
      grants: [],
    }],
    Array.from({ length: 257 }, () => ({
      version: 2,
      congregationId: 'a'.repeat(32),
      publishers: [],
      meetings: [],
    })),
  ]) {
    assert.throws(() => decodeBackup(JSON.stringify({
      ...archive(), version: 2, syncDrafts,
    })), (error: unknown) => error instanceof BackupFailure && error.code === 'invalid');
  }
});

test('rejects unknown tables', () => {
  const input = archive();
  input.tables.untrusted_table = [];

  assert.throws(() => decodeBackup(JSON.stringify(input)));
});

test('rejects nested values inside database rows', () => {
  const input = archive();
  input.tables.local_publishers = [{ id: { unexpected: true } }];

  assert.throws(() => decodeBackup(JSON.stringify(input)));
});

test('rejects incomplete migration history', () => {
  const input = archive();
  input.migrations.pop();

  assert.throws(() => decodeBackup(JSON.stringify(input)));
});
