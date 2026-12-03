import { TASK_SLOTS, validateTaskSchedule, type AssignmentPublisher, type TaskSlot } from './assignments';
import type { MeetingType } from '../meetings/meeting.types';

export interface AssignmentImageModel {
  readonly congregationName: string;
  readonly meetingType: MeetingType;
  readonly meetingDate: string;
  readonly meetingLabel: string;
  readonly dateLabel: string;
  readonly revision: number;
  readonly rows: readonly { readonly key: TaskSlot; readonly label: string; readonly publisherName: string }[];
}

export function createAssignmentImageModel(
  scheduleInput: unknown,
  publishers: readonly AssignmentPublisher[],
  congregationName: string,
): AssignmentImageModel {
  const schedule = validateTaskSchedule(scheduleInput);
  const name = congregationName.trim();
  if (!name || name.length > 100 || /[\u0000-\u001f\u007f]/.test(name)) {
    throw new Error('Complete the congregation profile before previewing assignments.');
  }
  const names = new Map(publishers.map(publisher => [publisher.id, publisher.displayName]));
  const rows = TASK_SLOTS.map(slot => {
    const id = schedule.assignments[slot.key];
    const publisherName = id === null ? 'Not assigned' : names.get(id);
    if (!publisherName || publisherName.length > 100 || /[\u0000-\u001f\u007f]/.test(publisherName)) {
      throw new Error('An assigned publisher could not be read. Reload the saved schedule.');
    }
    return { key: slot.key, label: slot.label, publisherName };
  });
  return {
    congregationName: name,
    meetingType: schedule.meetingType,
    meetingDate: schedule.meetingDate,
    meetingLabel: schedule.meetingType === 'midweek' ? 'Midweek' : 'Weekend',
    // Explicit UTC formatting preserves the stored calendar date in every device time zone.
    dateLabel: new Intl.DateTimeFormat('en', { weekday: 'long', year: 'numeric', month: 'long',
      day: 'numeric', timeZone: 'UTC' }).format(new Date(`${schedule.meetingDate}T00:00:00.000Z`)),
    revision: schedule.revision,
    rows,
  };
}
