import type { AssignmentPublisher, TaskSchedule } from '../domain/assignments/assignments';
import { TASK_SLOTS, validateTaskSchedule } from '../domain/assignments/assignments';
import { createScheduleFile, encodeScheduleFile } from '../domain/assignments/scheduleFile';

interface ScheduleFileSource {
  load(saved: TaskSchedule): { schedule: TaskSchedule | null; publishers: readonly AssignmentPublisher[]; congregationName: string };
}
export interface ScheduleFileSharing {
  share(serialized: string, filename: string): Promise<'opened'>;
}

export function createScheduleFileService(source: ScheduleFileSource, sharing: ScheduleFileSharing) {
  let busy = false;
  return {
    // The editor reserves a fresh revision with saveSchedule for EVERY share attempt,
    // including unchanged assignments. Profile/publisher renames then cannot reuse a revision.
    async share(savedInput: TaskSchedule): Promise<'opened'> {
      if (busy) throw new Error('A schedule share is already open.');
      busy = true;
      try {
        const saved = validateTaskSchedule(savedInput);
        const current = source.load(saved);
        if (!current.schedule || current.schedule.id !== saved.id || current.schedule.revision !== saved.revision ||
          current.schedule.meetingDate !== saved.meetingDate || current.schedule.meetingType !== saved.meetingType ||
          TASK_SLOTS.some(slot => current.schedule!.assignments[slot.key] !== saved.assignments[slot.key])) {
          throw new Error('Assignments changed. Reload and save before sharing.');
        }
        // Freeze all display fields before the first await; the share is an immutable saved snapshot.
        const content = encodeScheduleFile(createScheduleFile(current.schedule, current.publishers, current.congregationName));
        return await sharing.share(content, `JW-Timer-${saved.meetingType}-${saved.meetingDate}.jwtschedule`);
      } finally { busy = false; }
    },
  };
}
