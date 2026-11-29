import { Temporal } from '@js-temporal/polyfill';
import { isWeeklyMeetingSchedule, type LocalProfile } from '../profile/profile';
import { isCalendarDate } from './meetingValidation';
import type { MeetingType } from './meeting.types';

export const REMINDER_PREFIX = 'jwtimer-meeting-';
export interface ReminderTarget { readonly meetingDate: string; readonly meetingType: MeetingType; }
export interface PlannedReminder extends ReminderTarget {
  readonly id: string;
  readonly at: number;
  readonly kind: 'morning' | 'before';
  readonly meetingTime: string;
}
export function readReminderTarget(input: unknown): ReminderTarget | null {
  if (!input || typeof input !== 'object') return null;
  const data = input as Record<string, unknown>;
  return data.kind === 'meeting-reminder' && typeof data.meetingDate === 'string' && isCalendarDate(data.meetingDate) &&
    (data.meetingType === 'midweek' || data.meetingType === 'weekend')
    ? { meetingDate: data.meetingDate, meetingType: data.meetingType } : null;
}
export function planMeetingReminders(profile: LocalProfile, now: number): readonly PlannedReminder[] {
  const today = Temporal.Instant.fromEpochMilliseconds(now).toZonedDateTimeISO(profile.timezone).toPlainDate();
  const result: PlannedReminder[] = [];
  for (let offset = 0; offset < 56; offset += 1) {
    const date = today.add({ days: offset });
    for (const type of ['midweek', 'weekend'] as const) {
      const schedule = profile.meetingSchedule?.[type];
      if (!schedule || !isWeeklyMeetingSchedule(schedule) || date.dayOfWeek !== schedule.dayOfWeek) continue;
      const [hour = 0, minute = 0] = schedule.startLocalTime.split(':').map(Number);
      const start = Temporal.ZonedDateTime.from({ timeZone: profile.timezone, year: date.year, month: date.month, day: date.day, hour, minute });
      const before = start.subtract({ hours: 1 }).epochMilliseconds;
      const morning = date.toZonedDateTime({ timeZone: profile.timezone, plainTime: '09:00' }).epochMilliseconds;
      const add = (kind: PlannedReminder['kind'], at: number) => {
        if (at > now) result.push({ id: REMINDER_PREFIX + type + '-' + date.toString() + '-' + kind,
          at, kind, meetingDate: date.toString(), meetingType: type, meetingTime: schedule.startLocalTime });
      };
      // Keep a single stronger reminder when the 09:00 and one-hour slots coincide.
      if (hour * 60 + minute > 540 && morning !== before) add('morning', morning);
      add('before', before);
    }
  }
  return result.sort((a, b) => a.at - b.at || a.id.localeCompare(b.id));
}
