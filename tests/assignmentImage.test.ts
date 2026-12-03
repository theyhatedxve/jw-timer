import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createAssignmentImageModel } from '../src/backend/domain/assignments/assignmentImage';
import { emptyTaskAssignments, type TaskSchedule } from '../src/backend/domain/assignments/assignments';
import {
  createAssignmentImageService, type AssignmentImageFiles,
} from '../src/backend/services/assignmentImageService';

const publisher = { id: 'a'.repeat(32), displayName: 'María 安', isActive: false, revision: 1 };
const schedule: TaskSchedule = {
  id: 'b'.repeat(32), meetingType: 'midweek', meetingDate: '2026-12-09', revision: 4, updatedAt: 1,
  assignments: { ...emptyTaskAssignments(), timer: publisher.id },
};

test('image model includes all six roles, saved date, congregation and inactive assigned publisher names', () => {
  const model = createAssignmentImageModel(schedule, [publisher], '  North Congregation  ');
  assert.equal(model.congregationName, 'North Congregation');
  assert.equal(model.meetingLabel, 'Midweek');
  assert.equal(model.dateLabel, 'Wednesday, December 9, 2026');
  assert.equal(model.revision, 4);
  assert.equal(model.rows.length, 6);
  assert.equal(model.rows[0]?.publisherName, 'Not assigned');
  assert.equal(model.rows[2]?.publisherName, publisher.displayName);
  assert.deepEqual(model.rows.slice(0, 2).map(row => row.label), ['Microphone Server 1', 'Microphone Server 2']);
});

test('image model preserves long Unicode names without truncating or substituting missing publishers', () => {
  const name = '安'.repeat(100);
  assert.equal(createAssignmentImageModel(schedule, [{ ...publisher, displayName: name }], 'Congregation').rows[2]?.publisherName, name);
  assert.throws(() => createAssignmentImageModel(schedule, [], 'Congregation'), /publisher/);
  assert.throws(() => createAssignmentImageModel(schedule, [publisher], ' '), /profile/);
  assert.throws(() => createAssignmentImageModel({ ...schedule, meetingDate: '2026-02-30' }, [publisher], 'Congregation'));
});

function fixture(overrides: Partial<AssignmentImageFiles> = {}) {
  const calls: string[] = [];
  const files: AssignmentImageFiles = {
    render: async () => ({ uri: 'file:///private/preview.png', width: 1080, height: 1700 }),
    save: async (uri, filename) => { calls.push(`save:${uri}:${filename}`); return 'saved'; },
    share: async (uri, filename) => { calls.push(`share:${uri}:${filename}`); return 'opened'; },
    release: uri => { calls.push(`release:${uri}`); },
    ...overrides,
  };
  let current: TaskSchedule | null = schedule;
  const service = createAssignmentImageService(() => ({ schedule: current, publishers: [publisher], congregationName: 'Congregation' }), files);
  return { service, calls, setSchedule: (value: TaskSchedule | null) => { current = value; } };
}

test('save and share use the exact preview PNG even when source data changes afterward', async () => {
  const { service, calls, setSchedule } = fixture();
  const preview = await service.prepare('midweek', '2026-12-09');
  setSchedule({ ...schedule, revision: 5, meetingDate: '2026-12-16' });
  assert.equal(await service.save(preview), 'saved');
  assert.equal(await service.share(preview), 'opened');
  assert.equal(preview.model.revision, 4);
  assert.deepEqual(calls, [
    'save:file:///private/preview.png:JW-Timer-midweek-2026-12-09.png',
    'share:file:///private/preview.png:JW-Timer-midweek-2026-12-09.png',
  ]);
  service.release(preview);
  service.release(preview);
  assert.equal(calls.filter(call => call.startsWith('release:')).length, 1);
  await assert.rejects(service.save(preview), /Open the preview again/);
});

test('unsaved or corrupt previews fail before export and retry remains possible', async () => {
  const missing = fixture();
  missing.setSchedule(null);
  await assert.rejects(missing.service.prepare('midweek', '2026-12-09'), /Save this meeting/);
  missing.setSchedule(schedule);
  assert.equal((await missing.service.prepare('midweek', '2026-12-09')).model.rows.length, 6);
  const invalid = fixture({ render: async () => ({ uri: 'file:///private/bad.png', width: 0, height: 1 }) });
  await assert.rejects(invalid.service.prepare('midweek', '2026-12-09'), /could not be prepared/);
  assert.deepEqual(invalid.calls, ['release:file:///private/bad.png']);
});

test('cancelled saves stay neutral and output errors release the operation guard for retry', async () => {
  let attempts = 0;
  const { service } = fixture({ save: async () => {
    attempts += 1;
    if (attempts === 1) throw new Error('Storage unavailable');
    return 'cancelled';
  } });
  const preview = await service.prepare('midweek', '2026-12-09');
  await assert.rejects(service.save(preview), /Storage unavailable/);
  assert.equal(await service.save(preview), 'cancelled');
});

test('only one output opens at a time and leaving defers cleanup until a pending save settles', async () => {
  let finish: ((value: 'saved' | 'cancelled') => void) | undefined;
  const { service, calls } = fixture({ save: () => new Promise(resolve => { finish = resolve; }) });
  const preview = await service.prepare('midweek', '2026-12-09');
  const saving = service.save(preview);
  await assert.rejects(service.share(preview), /already open/);
  await assert.rejects(service.prepare('weekend', '2026-12-13'), /already open/);
  service.release(preview);
  assert.deepEqual(calls, []);
  assert.ok(finish);
  finish('cancelled');
  assert.equal(await saving, 'cancelled');
  assert.deepEqual(calls, ['release:file:///private/preview.png']);
});
