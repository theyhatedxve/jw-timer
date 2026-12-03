import assert from 'node:assert/strict';
import { test } from 'node:test';
import { emptyTaskAssignments } from '../src/backend/domain/assignments/assignments';
import { decodeScheduleFile, encodeScheduleFile, type ScheduleFile } from '../src/backend/domain/assignments/scheduleFile';
import {
  classifyReceivedImport, decodeReceivedScheduleBytes, isPrivateScheduleCacheUri, validateReceivedSchedule,
  type ReceivedSchedule,
} from '../src/backend/domain/assignments/receivedSchedule';
import { createReceivedScheduleService } from '../src/backend/services/receivedScheduleService';

const incoming: ScheduleFile = {
  format: 'jw-timer-schedule', version: 1, scheduleId: 'a'.repeat(32), revision: 2,
  congregationName: 'North Congregation', meetingType: 'midweek', meetingDate: '2026-12-09',
  assignments: { ...emptyTaskAssignments(), timer: 'María 安😀' },
};
const received: ReceivedSchedule = { schedule: incoming, receivedAt: 10, token: 'b'.repeat(32) };
const bytes = (value: ScheduleFile = incoming) => new TextEncoder().encode(encodeScheduleFile(value));

test('import revision rules distinguish exact duplicate, older, newer, and equal-revision content conflict', () => {
  assert.equal(classifyReceivedImport(incoming, null), 'new');
  assert.equal(classifyReceivedImport(incoming, received), 'duplicate');
  assert.equal(classifyReceivedImport({ ...incoming, revision: 1 }, received), 'older');
  assert.equal(classifyReceivedImport({ ...incoming, revision: 3 }, received), 'replace');
  assert.equal(classifyReceivedImport({ ...incoming, congregationName: 'Changed' }, received), 'conflict');
  assert.throws(() => classifyReceivedImport({ ...incoming, scheduleId: 'c'.repeat(32) }, received));
});

test('strict UTF-8 decoder preserves Unicode and rejects invalid, truncated and oversized input', () => {
  assert.deepEqual(decodeReceivedScheduleBytes(bytes()), incoming);
  for (const bad of [new Uint8Array(), new Uint8Array(16385),
    Uint8Array.from([0xc0, 0xaf]), Uint8Array.from([0xed, 0xa0, 0x80]),
    Uint8Array.from([0xf4, 0x90, 0x80, 0x80]), Uint8Array.from([0xe2, 0x82]), Uint8Array.from([0xff]),
  ]) assert.throws(() => decodeReceivedScheduleBytes(bad));
});

test('cache guard allows only copied DocumentPicker files and rejects traversal, external URI and query tricks', () => {
  const root = 'file:///data/user/0/app/cache/';
  assert.equal(isPrivateScheduleCacheUri(`${root}DocumentPicker/random.jwtschedule`, root), true);
  for (const uri of [
    `${root}DocumentPicker/../secret`, `${root}DocumentPicker/%2e%2e/secret`,
    `${root}DocumentPicker/%2f..%2fsecret`, `${root}DocumentPicker/a%5cb`,
    `${root}DocumentPicker/a?secret`, `${root}DocumentPicker/a#secret`,
    `${root}other/a`, 'content://provider/file', 'file://host/data/user/0/app/cache/DocumentPicker/a',
  ]) assert.equal(isPrivateScheduleCacheUri(uri, root), false, uri);
});

test('received metadata validation rejects malformed tokens, timestamps, and extra fields', () => {
  assert.deepEqual(validateReceivedSchedule(received), received);
  for (const value of [{ ...received, token: 'invalid' }, { ...received, receivedAt: -1 },
    { ...received, receivedAt: 0.5 }, { ...received, editable: true },
  ]) assert.throws(() => validateReceivedSchedule(value));
});

function fixture(initial: ReceivedSchedule | null = null) {
  let record = initial;
  let selected: Uint8Array | null = bytes();
  let commitFailure = false;
  let writes = 0;
  const repository = {
    list: () => record ? [record] : [],
    get: () => record,
    commit(value: ScheduleFile, expected: string | null): ReceivedSchedule {
      if (commitFailure) throw new Error('SQLite busy');
      if ((record?.token ?? null) !== expected) throw new Error('Received schedule changed');
      const kind = classifyReceivedImport(value, record);
      if (kind !== 'new' && kind !== 'replace') throw new Error('Not replaceable');
      writes += 1;
      record = { schedule: value, receivedAt: 20, token: writes.toString(16).padStart(32, '0') };
      return record;
    },
    delete(value: ReceivedSchedule): void {
      if (!record || value.token !== record.token) throw new Error('Received schedule changed');
      writes += 1;
      record = null;
    },
  };
  const service = createReceivedScheduleService(repository, { read: async () => selected });
  return { service, writes: () => writes, setRecord: (value: ReceivedSchedule | null) => { record = value; },
    select: (value: Uint8Array | null) => { selected = value; },
    failCommit: (value: boolean) => { commitFailure = value; } };
}

test('review is read-only, confirmation saves immutable content, cancellation prevents later commit', async () => {
  const f = fixture();
  const preview = await f.service.previewImport();
  assert.ok(preview);
  assert.equal(preview.kind, 'new');
  assert.equal(f.writes(), 0);
  // UI mutation cannot alter the service-owned confirmed snapshot.
  (preview.incoming.assignments as Record<string, string | null>).timer = 'Changed in UI';
  const saved = f.service.confirmImport(preview);
  assert.equal(saved.schedule.assignments.timer, incoming.assignments.timer);
  assert.equal(f.writes(), 1);
  await assert.rejects(async () => f.service.confirmImport(preview));
  const again = await f.service.previewImport();
  assert.ok(again);
  f.service.cancelImport();
  assert.throws(() => f.service.confirmImport(again), /Review/);
});

test('duplicate, older and conflicting files cause no writes even when confirmation is attempted', async () => {
  const f = fixture(received);
  for (const value of [incoming, { ...incoming, revision: 1 }, { ...incoming, congregationName: 'Conflict' }]) {
    f.select(bytes(value));
    const preview = await f.service.previewImport();
    assert.ok(preview);
    assert.throws(() => f.service.confirmImport(preview));
  }
  assert.equal(f.writes(), 0);
});

test('newer replacement preview includes both full snapshots and rejects a stale receipt token', async () => {
  const f = fixture(received);
  f.select(bytes({ ...incoming, revision: 3, congregationName: 'New label' }));
  const preview = await f.service.previewImport();
  assert.ok(preview);
  assert.equal(preview.kind, 'replace');
  assert.equal(preview.current?.schedule.assignments.timer, incoming.assignments.timer);
  f.setRecord({ ...received, token: 'c'.repeat(32) });
  assert.throws(() => f.service.confirmImport(preview), /changed/);
  assert.equal(f.writes(), 0);
});

test('transient commit failure preserves the review for retry and picker cancellation stays neutral', async () => {
  const f = fixture();
  const preview = await f.service.previewImport();
  assert.ok(preview);
  f.failCommit(true);
  assert.throws(() => f.service.confirmImport(preview), /SQLite busy/);
  f.failCommit(false);
  assert.equal(f.service.confirmImport(preview).schedule.scheduleId, incoming.scheduleId);
  assert.throws(() => f.service.confirmImport(preview), /Review/);
  assert.equal(f.writes(), 1);
  f.select(null);
  assert.equal(await f.service.previewImport(), null);
});

test('cancel during pending picker discards late results and concurrent pickers are blocked', async () => {
  let finish: ((value: Uint8Array) => void) | undefined;
  const f = fixture();
  const service = createReceivedScheduleService({
    list: f.service.list, get: f.service.get, delete: f.service.delete,
    commit: () => { throw new Error('Unexpected write'); },
  }, { read: () => new Promise(resolve => { finish = resolve; }) });
  const pending = service.previewImport();
  await assert.rejects(service.previewImport(), /already open/);
  service.cancelImport();
  assert.ok(finish);
  finish(bytes());
  assert.equal(await pending, null);
  assert.deepEqual(service.list(), []);
});
