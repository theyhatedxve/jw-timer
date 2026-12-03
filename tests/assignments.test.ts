import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  emptyTaskAssignments, publisherCandidate, validateAssignmentMeeting,
  validateTaskAssignments, validateTaskSchedule,
  type TaskSchedule, type TaskSlot,
} from '../src/backend/domain/assignments/assignments';

const publisher = { id: 'a'.repeat(32), displayName: 'Publisher', isActive: true, revision: 1 };

function schedule(date: string, slot: TaskSlot = 'timer'): TaskSchedule {
  return {
    id: 'b'.repeat(32), meetingDate: date, meetingType: 'midweek', revision: 1, updatedAt: 1,
    assignments: { ...emptyTaskAssignments(), [slot]: publisher.id },
  };
}

test('cooldown rejects six days in either direction across meeting types, allows exactly seven', () => {
  for (const date of ['2026-12-03', '2026-12-15']) {
    assert.equal(publisherCandidate(publisher, 'weekend', '2026-12-09', 'sound-operator', [schedule(date)]).eligible, false);
  }
  for (const date of ['2026-12-02', '2026-12-16']) {
    assert.equal(publisherCandidate(publisher, 'weekend', '2026-12-09', 'sound-operator', [schedule(date)]).eligible, true);
  }
});

test('cooldown uses calendar dates across month/year and daylight-saving boundaries', () => {
  for (const [prior, target] of [['2026-12-30', '2027-01-06'], ['2026-03-04', '2026-03-11']] as const) {
    assert.equal(publisherCandidate(publisher, 'weekend', target, 'timer', [schedule(prior)]).eligible, true);
  }
});

test('duplicate microphone servers and any other duplicate publisher are rejected', () => {
  for (const second of ['mic-server-2', 'timer'] as const) {
    assert.throws(() => validateTaskAssignments({ ...emptyTaskAssignments(),
      'mic-server-1': publisher.id, [second]: publisher.id }));
  }
  assert.deepEqual(validateTaskAssignments(emptyTaskAssignments()), emptyTaskAssignments());
});

test('task rotation recommends different tasks but allows repeating after cooldown', () => {
  const history = [schedule('2026-12-02', 'mic-server-1')];
  const repeat = publisherCandidate(publisher, 'midweek', '2026-12-09', 'mic-server-2', history);
  assert.equal(repeat.eligible, true);
  assert.equal(repeat.recommended, false);
  assert.equal(publisherCandidate(publisher, 'midweek', '2026-12-09', 'timer', history).recommended, true);
});

test('future assignments cannot determine the previous-task recommendation', () => {
  const history = [schedule('2026-12-02', 'timer'), { ...schedule('2026-12-23', 'sound-operator'), id: 'c'.repeat(32) }];
  assert.equal(publisherCandidate(publisher, 'midweek', '2026-12-09', 'timer', history).recommended, false);
});

test('next eligible date moves past chained future cooldown windows', () => {
  const result = publisherCandidate(publisher, 'weekend', '2026-12-06', 'timer',
    [schedule('2026-12-02'), { ...schedule('2026-12-09'), id: 'c'.repeat(32) }]);
  assert.equal(result.eligible, false);
  assert.equal(result.nextEligibleDate, '2026-12-16');
});

test('clearing an assignment releases its cooldown and inactive publishers remain unavailable', () => {
  assert.equal(publisherCandidate(publisher, 'weekend', '2026-12-06', 'timer', []).eligible, true);
  const inactive = publisherCandidate({ ...publisher, isActive: false }, 'weekend', '2026-12-06', 'timer', []);
  assert.equal(inactive.eligible, false);
  assert.equal(inactive.nextEligibleDate, null);
});

test('invalid meeting dates, slot keys, publisher identities and schedule metadata fail closed', () => {
  assert.throws(() => validateAssignmentMeeting('midweek', '2026-02-30'));
  assert.throws(() => validateAssignmentMeeting('other', '2026-12-09'));
  assert.throws(() => validateTaskAssignments({ ...emptyTaskAssignments(), unknown: null }));
  assert.throws(() => validateTaskAssignments({ ...emptyTaskAssignments(), timer: 'invalid' }));
  assert.throws(() => validateTaskSchedule({ ...schedule('2026-12-09'), revision: 0 }));
});
