import assert from 'node:assert/strict';
import { test } from 'node:test';
import { profileErrorMessage } from '../src/frontend/utils/profileSchedulePresentation';
import { createProfileService } from '../src/backend/services/profileService';
import type { ProfileDraft, ProfileResult, LocalProfile } from '../src/backend/domain/profile/profile';

const draft: ProfileDraft = { name: 'Congregation', timezone: 'Asia/Manila', programLanguage: 'en' };

test('incomplete schedule feedback identifies Midweek or Weekend without changing the draft', () => {
  for (const type of ['midweek', 'weekend'] as const) {
    const partial = { ...draft, meetingSchedule: { [type]: { dayOfWeek: 0, startLocalTime: '09:00' } } };
    const original = JSON.stringify(partial);
    const message = profileErrorMessage({ ok: false, code: 'schedule' }, partial);
    assert.ok(message.includes(type === 'midweek' ? 'Midweek meeting' : 'Weekend meeting'));
    assert.equal(JSON.stringify(partial), original);
  }
});

test('schedule conflict feedback identifies the real program/date and explains recovery', () => {
  const message = profileErrorMessage({ ok: false, code: 'schedule-conflict',
    scheduleConflict: { programTitle: 'Workbook week', meetingDate: '2026-11-25' } }, draft);
  for (const text of ['Workbook week', '2026-11-25', 'Nothing was saved', 'Meetings', 'earlier']) {
    assert.ok(message.includes(text));
  }
  assert.equal(profileErrorMessage(null, draft), '');
});

test('profile service preserves typed repository conflict context', () => {
  const failure: ProfileResult<LocalProfile> = { ok: false, code: 'schedule-conflict',
    scheduleConflict: { programTitle: 'Workbook week', meetingDate: '2026-11-25' } };
  const service = createProfileService({ read: () => ({ ok: true, value: null }), save: () => failure });
  assert.deepEqual(service.save(draft, null), failure);
});
