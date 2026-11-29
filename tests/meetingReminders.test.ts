import assert from 'node:assert/strict';
import test from 'node:test';
import type { LocalProfile } from '../src/backend/domain/profile/profile';
import { planMeetingReminders, readReminderTarget } from '../src/backend/domain/meetings/meetingReminders';
import { createMeetingReminderService } from '../src/backend/services/meetingReminderService';

const profile: LocalProfile = { recordVersion: 1, revision: 1, name: 'Local congregation',
  timezone: 'Asia/Manila', programLanguage: 'en', interfaceLanguage: 'en',
  meetingSchedule: { midweek: { dayOfWeek: 1, startLocalTime: '18:00' } } };
const now = Date.parse('2026-11-30T00:00:00Z');

test('reminders use congregation local dates and 09:00 / one-hour offsets', () => {
  const today = planMeetingReminders(profile, now).filter(x => x.meetingDate === '2026-11-30');
  assert.deepEqual(today.map(x => [x.kind, new Date(x.at).toISOString()]), [
    ['morning', '2026-11-30T01:00:00.000Z'], ['before', '2026-11-30T09:00:00.000Z'],
  ]);
  assert.equal(planMeetingReminders(profile, now).length, 16);
});
test('early meetings omit morning and coinciding 10AM slots are deduplicated', () => {
  for (const [time, expected] of [['08:00', '2026-11-29T23:00:00.000Z'], ['10:00', '2026-11-30T01:00:00.000Z']] as const) {
    const plans = planMeetingReminders({ ...profile, meetingSchedule: { midweek: { dayOfWeek: 1, startLocalTime: time } } }, Date.parse('2026-11-29T22:00:00Z'));
    const today = plans.filter(x => x.meetingDate === '2026-11-30');
    assert.equal(today.length, 1);
    assert.equal(today[0]?.kind, 'before');
    assert.equal(new Date(today[0]!.at).toISOString(), expected);
  }
});
test('past slots are skipped, identifiers are unique and no schedule invents reminders', () => {
  const plans = planMeetingReminders(profile, Date.parse('2026-11-30T02:00:00Z'));
  assert.equal(plans.filter(x => x.meetingDate === '2026-11-30').length, 1);
  assert.equal(new Set(plans.map(x => x.id)).size, plans.length);
  assert.deepEqual(planMeetingReminders({ ...profile, meetingSchedule: undefined }, now), []);
});
test('notification targets validate type/date and reject unrelated payloads', () => {
  assert.deepEqual(readReminderTarget({ kind: 'meeting-reminder', meetingDate: '2027-01-04', meetingType: 'midweek' }), { meetingDate: '2027-01-04', meetingType: 'midweek' });
  for (const data of [null, {}, { kind: 'other' }, { kind: 'meeting-reminder', meetingDate: '2026-02-30', meetingType: 'weekend' }]) assert.equal(readReminderTarget(data), null);
});

function setup() {
  let enabled = false;
  let currentProfile = profile;
  let failScheduling = false;
  let permissionRequests = 0;
  let permission = true;
  let saved = false;
  let writes = 0;
  const scheduled = new Map<string, { identifier: string; content: { data: Record<string, string> }; body: string }>();
  const service = createMeetingReminderService({ now: () => now,
    preference: { read: () => enabled, write: value => { enabled = value; } },
    profile: { load: () => ({ ok: true, value: currentProfile }), save: () => { throw new Error('Not used'); } },
    meetings: {
      list: () => ({ ok: true, value: saved ? [{ id: 'a'.repeat(32), revision: 1, title: 'Meeting', meetingType: 'midweek', meetingDate: '2026-11-30' }] : [] }),
      get: () => ({ ok: true, value: { id: 'a'.repeat(32), revision: 1, updatedAt: 0, draft: { title: 'Meeting', meetingType: 'midweek', meetingDate: '2026-11-30', startLocalTime: '18:00', timezone: 'Asia/Manila', programLanguage: 'en', sections: [] } } }),
    },
    notifications: {
      permission: async request => { if (request) permissionRequests += 1; return permission; },
      list: async () => [...scheduled.values()],
      cancel: async id => { scheduled.delete(id); },
      schedule: async (id, _at, _title, body, data) => { if (failScheduling) throw new Error('Scheduling failed'); writes += 1; scheduled.set(id, { identifier: id, content: { data }, body }); return id; },
    },
  });
  return { service, scheduled, get writes() { return writes; }, get permissionRequests() { return permissionRequests; },
    changeSchedule: (time: string) => { currentProfile = { ...profile, meetingSchedule: { midweek: { dayOfWeek: 1, startLocalTime: time } } }; },
    failScheduling: () => { failScheduling = true; }, setSaved: () => { saved = true; }, deny: () => { permission = false; } };
}
test('opt-in schedules, retries do not duplicate and importing updates wording', async () => {
  const fixture = setup();
  assert.equal((await fixture.service.refresh()).enabled, false);
  assert.equal(fixture.scheduled.size, 0);
  await fixture.service.setEnabled(true);
  assert.equal(fixture.scheduled.size, 16);
  const writes = fixture.writes;
  await Promise.all([fixture.service.refresh(), fixture.service.refresh()]);
  assert.equal(fixture.writes, writes);
  fixture.setSaved();
  await fixture.service.refresh();
  assert.equal([...fixture.scheduled.values()].filter(x => x.body.startsWith('Check')).length, 2);
  await fixture.service.setEnabled(false);
  assert.equal(fixture.scheduled.size, 0);
});
test('permission revocation removes pending reminders', async () => {
  const fixture = setup();
  await fixture.service.setEnabled(true);
  fixture.deny();
  assert.equal((await fixture.service.refresh()).issue, 'permission');
  assert.equal(fixture.scheduled.size, 0);
});

test('reset cleanup cancels an enabled queue before app data is cleared', async () => {
  const fixture = setup();
  await fixture.service.setEnabled(true);
  assert.equal(fixture.scheduled.size, 16);
  await fixture.service.clear();
  assert.equal(fixture.scheduled.size, 0);
});


test('failed replacement cancels outdated reminders before attempting the new schedule', async () => {
  const fixture = setup();
  await fixture.service.setEnabled(true);
  fixture.changeSchedule('19:00');
  fixture.failScheduling();
  await assert.rejects(fixture.service.refresh(), /Scheduling failed/);
  // Both morning wording and preparation times carry the old start time.
  assert.equal(fixture.scheduled.size, 0);
});

test('permission is requested only by explicit enable, and denial persists disabled', async () => {
  const fixture = setup();
  await fixture.service.refresh();
  assert.equal(fixture.permissionRequests, 0);
  fixture.deny();
  const denied = await fixture.service.setEnabled(true);
  assert.equal(denied.enabled, false);
  assert.equal(denied.issue, 'permission');
  assert.equal(fixture.permissionRequests, 1);
  assert.equal((await fixture.service.refresh()).enabled, false);
});

test('local morning stays at 09:00 across DST and the queue remains bounded', () => {
  const plans = planMeetingReminders({ ...profile, timezone: 'America/New_York',
    meetingSchedule: { midweek: { dayOfWeek: 7, startLocalTime: '18:00' },
      weekend: { dayOfWeek: 6, startLocalTime: '18:00' } } }, Date.parse('2027-03-01T05:00:00Z'));
  assert.equal(plans.length, 32);
  assert.equal(new Date(plans.find(x => x.meetingDate === '2027-03-07' && x.kind === 'morning')!.at).toISOString(), '2027-03-07T14:00:00.000Z');
  assert.equal(new Date(plans.find(x => x.meetingDate === '2027-03-14' && x.kind === 'morning')!.at).toISOString(), '2027-03-14T13:00:00.000Z');
});
