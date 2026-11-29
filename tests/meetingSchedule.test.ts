import assert from 'node:assert/strict';
import { test } from 'node:test';

import { parseStoredProfile, validateProfile, type ProfileDraft } from '../src/backend/domain/profile/profile';
import { alignImportedMeeting, meetingScheduleChanged, MeetingScheduleConflict } from '../src/backend/domain/meetings/meetingSchedule';
import { meetingWeek } from '../src/backend/domain/meetings/meetingWeek';
import type { MeetingDraft } from '../src/backend/domain/meetings/meeting.types';

const profile: ProfileDraft = {
  name: 'Congregation', timezone: 'Asia/Manila', programLanguage: 'en',
  meetingSchedule: {
    midweek: { dayOfWeek: 3, startLocalTime: '18:30' },
    weekend: { dayOfWeek: 7, startLocalTime: '09:00' },
  },
};
const imported: MeetingDraft = {
  title: 'Workbook week', meetingType: 'midweek', meetingDate: '2026-11-23',
  startLocalTime: null, endLocalTime: null, timezone: 'UTC', programLanguage: 'en',
  importSource: { filename: 'mwb_E_202611.pdf', page: 1, parser: 'workbook-v2' },
  sections: [{
    id: '1'.repeat(32), title: 'Meeting parts',
    parts: [{ id: '2'.repeat(32), title: 'Talk', kind: 'talk', durationSeconds: 600, isTimed: true }],
  }],
};

test('older profiles load without invented meeting schedules', () => {
  const { meetingSchedule: _unused, ...older } = profile;
  const parsed = parseStoredProfile({
    ...older, recordVersion: 1, interfaceLanguage: 'en', revision: 1,
  });
  assert.ok(parsed.ok);
  assert.equal(parsed.value.meetingSchedule, undefined);
  const valid = validateProfile(older);
  assert.deepEqual(valid, { ok: true, value: older });
});

test('weekly schedules survive profile parsing and backup-style JSON round trips', () => {
  const parsed = parseStoredProfile(JSON.parse(JSON.stringify({
    ...profile, recordVersion: 1, interfaceLanguage: 'en', revision: 2,
  })));
  assert.ok(parsed.ok);
  assert.deepEqual(parsed.value.meetingSchedule, profile.meetingSchedule);
  assert.ok(validateProfile({ ...profile, meetingSchedule: { weekend: profile.meetingSchedule?.weekend } }).ok);
});

test('invalid or incomplete schedules are rejected without normalization to an invented time', () => {
  for (const midweek of [
    null, {}, { dayOfWeek: 0, startLocalTime: '18:30' }, { dayOfWeek: 8, startLocalTime: '18:30' },
    { dayOfWeek: 1.5, startLocalTime: '18:30' }, { dayOfWeek: 3, startLocalTime: '' },
    { dayOfWeek: 3, startLocalTime: '24:00' }, { dayOfWeek: 3, startLocalTime: '18:60' },
    { dayOfWeek: 3, startLocalTime: '6:30 PM' },
  ]) {
    assert.deepEqual(validateProfile({ ...profile, meetingSchedule: { midweek } }), { ok: false, code: 'schedule' });
  }
  for (const meetingSchedule of [null, [], 'Wednesday']) {
    assert.deepEqual(validateProfile({ ...profile, meetingSchedule }), { ok: false, code: 'schedule' });
  }
});

test('PDF and WOL imports align to the configured weekday and local time', () => {
  for (const draft of [
    imported,
    { ...imported, importSource: {
      filename: 'WOL program', page: 1, parser: 'wol-v1' as const,
      url: 'https://wol.jw.org/en/wol/d/r1/lp-e/202026404', retrievedAt: '2026-11-23T00:00:00.000Z',
    } },
  ]) {
    const before = structuredClone(draft);
    const aligned = alignImportedMeeting(draft, profile);
    assert.equal(aligned.meetingDate, '2026-11-25');
    assert.equal(aligned.startLocalTime, '18:30');
    assert.equal(aligned.timezone, 'Asia/Manila');
    assert.equal(aligned.sections, draft.sections);
    assert.equal(aligned.importSource, draft.importSource);
    assert.deepEqual(draft, before);
    assert.deepEqual(alignImportedMeeting(aligned, profile), aligned);
    assert.equal(meetingWeek(aligned.meetingDate), meetingWeek(draft.meetingDate));
  }
});

test('weekend schedules stay in the publication week across year boundaries', () => {
  const aligned = alignImportedMeeting({ ...imported, meetingType: 'weekend', meetingDate: '2026-12-28' }, profile);
  assert.equal(aligned.meetingDate, '2027-01-03');
  assert.equal(aligned.startLocalTime, '09:00');
  assert.equal(meetingWeek(aligned.meetingDate), '2026-12-28');
});

test('manual programs and unconfigured meeting types stay unchanged', () => {
  const { importSource: _unused, ...manual } = imported;
  assert.equal(alignImportedMeeting(manual, profile), manual);
  const weekend = { ...imported, meetingType: 'weekend' as const };
  assert.equal(alignImportedMeeting(weekend, { ...profile, meetingSchedule: { midweek: profile.meetingSchedule?.midweek } }), weekend);
});

test('rescheduling preserves a custom end-time interval and rejects crossing midnight', () => {
  const withEnd = { ...imported, startLocalTime: '18:30', endLocalTime: '20:15' };
  const adjusted = alignImportedMeeting(withEnd, {
    ...profile, meetingSchedule: { midweek: { dayOfWeek: 4, startLocalTime: '19:00' } },
  });
  assert.equal(adjusted.endLocalTime, '20:45');
  assert.equal(adjusted.meetingDate, '2026-11-26');
  assert.throws(() => alignImportedMeeting(withEnd, {
    ...profile, meetingSchedule: { midweek: { dayOfWeek: 4, startLocalTime: '23:30' } },
  }));
  assert.equal(withEnd.endLocalTime, '20:15');
});

test('rescheduling targets changed meeting types and timezone, not ordinary profile edits', () => {
  assert.equal(meetingScheduleChanged({ ...profile, name: 'New name' }, profile, 'midweek'), false);
  assert.equal(meetingScheduleChanged({ ...profile, programLanguage: 'war' }, profile, 'weekend'), false);
  const midweekChanged = {
    ...profile, meetingSchedule: {
      ...profile.meetingSchedule, midweek: { dayOfWeek: 4, startLocalTime: '19:00' },
    },
  };
  assert.equal(meetingScheduleChanged(midweekChanged, profile, 'midweek'), true);
  assert.equal(meetingScheduleChanged(midweekChanged, profile, 'weekend'), false);
  assert.equal(meetingScheduleChanged({ ...profile, timezone: 'UTC' }, profile, 'weekend'), true);
  assert.equal(meetingScheduleChanged({ ...profile, meetingSchedule: {} }, profile, 'midweek'), false);
  assert.equal(meetingScheduleChanged(profile, null, 'midweek'), true);
});

test('midnight conflicts carry original program identity and leave the draft intact', () => {
  const draft = { ...imported, meetingDate: '2026-11-25', startLocalTime: '18:30', endLocalTime: '20:15' };
  const original = structuredClone(draft);
  assert.throws(() => alignImportedMeeting(draft, { ...profile, meetingSchedule: { midweek: { dayOfWeek: 4, startLocalTime: '23:30' } } }), (error: unknown) => {
    assert.ok(error instanceof MeetingScheduleConflict);
    assert.equal(error.programTitle, draft.title);
    assert.equal(error.meetingDate, draft.meetingDate);
    return true;
  });
  assert.deepEqual(draft, original);
});
