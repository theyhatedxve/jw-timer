import { isWeeklyMeetingSchedule, type ProfileDraft } from '../profile/profile';
import type { MeetingDraft, MeetingType } from './meeting.types';
import { meetingWeek } from './meetingWeek';
import { validateMeetingDraft } from './meetingValidation';

/** A valid imported program cannot preserve its custom interval under this schedule. */
export class MeetingScheduleConflict extends Error {
  constructor(readonly programTitle: string, readonly meetingDate: string) {
    super('The rescheduled custom end time would cross midnight.');
    this.name = 'MeetingScheduleConflict';
  }
}

function minutes(value: string): number {
  const [hours = 0, minute = 0] = value.split(':').map(Number);
  return hours * 60 + minute;
}

/** Move imported content within its original publication week; retain all parts and IDs. */
export function alignImportedMeeting(draft: MeetingDraft, profile: ProfileDraft): MeetingDraft {
  const schedule = profile.meetingSchedule?.[draft.meetingType];
  if (!draft.importSource || !schedule) return draft;
  if (!isWeeklyMeetingSchedule(schedule)) throw new Error('Invalid weekly meeting schedule.');
  const date = new Date(meetingWeek(draft.meetingDate) + 'T00:00:00.000Z');
  date.setUTCDate(date.getUTCDate() + schedule.dayOfWeek - 1);
  let endLocalTime = draft.endLocalTime ?? null;
  if (draft.startLocalTime && endLocalTime) {
    const end = minutes(schedule.startLocalTime) + minutes(endLocalTime) - minutes(draft.startLocalTime);
    if (end >= 24 * 60) throw new MeetingScheduleConflict(draft.title, draft.meetingDate);
    endLocalTime = String(Math.floor(end / 60)).padStart(2, '0') + ':' + String(end % 60).padStart(2, '0');
  }
  const aligned: MeetingDraft = {
    ...draft, meetingDate: date.toISOString().slice(0, 10),
    startLocalTime: schedule.startLocalTime, endLocalTime, timezone: profile.timezone,
  };
  const validated = validateMeetingDraft(aligned);
  if (!validated.ok) throw new Error(validated.error.message);
  // Validation must not rebuild the program and discard stored part identity or provenance.
  return aligned;
}

export function meetingScheduleChanged(
  next: ProfileDraft,
  previous: ProfileDraft | null,
  type: MeetingType,
): boolean {
  const scheduled = next.meetingSchedule?.[type];
  if (!scheduled) return false;
  const before = previous?.meetingSchedule?.[type];
  return scheduled.dayOfWeek !== before?.dayOfWeek ||
    scheduled.startLocalTime !== before?.startLocalTime || next.timezone !== previous?.timezone;
}
