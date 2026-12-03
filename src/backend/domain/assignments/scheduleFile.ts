import { TASK_SLOTS, validateTaskSchedule, type AssignmentPublisher, type TaskSlot, type TaskSchedule } from './assignments';
import { isCalendarDate } from '../meetings/meetingValidation';
import { validPublisherId } from '../legacy/publisher';

export const MAX_SCHEDULE_FILE_BYTES = 16 * 1024;
export type ScheduleFileAssignments = Record<TaskSlot, string | null>;

export interface ScheduleFile {
  readonly format: 'jw-timer-schedule';
  readonly version: 1;
  readonly scheduleId: string;
  readonly revision: number;
  readonly congregationName: string;
  readonly meetingType: 'midweek' | 'weekend';
  readonly meetingDate: string;
  // Slot values are display names only. No local publisher identities leave the phone.
  readonly assignments: ScheduleFileAssignments;
}

function record(input: unknown): input is Record<string, unknown> {
  return input !== null && typeof input === 'object' && !Array.isArray(input);
}

function text(input: unknown): input is string {
  return typeof input === 'string' && input.trim() === input && input.length > 0 && input.length <= 100 &&
    !/[\u0000-\u001f\u007f]/.test(input) &&
    [...input].every(value => { const code = value.codePointAt(0)!; return code < 0xd800 || code > 0xdfff; });
}

function exactKeys(input: Record<string, unknown>, allowed: readonly string[]): boolean {
  return Object.keys(input).length === allowed.length && allowed.every(key => Object.hasOwn(input, key));
}

export function scheduleFileBytes(input: string): number {
  let size = 0;
  for (const character of input) {
    const code = character.codePointAt(0)!;
    if (code >= 0xd800 && code <= 0xdfff) throw new Error('The schedule contains invalid Unicode text.');
    size += code <= 0x7f ? 1 : code <= 0x7ff ? 2 : code <= 0xffff ? 3 : 4;
  }
  return size;
}

export function decodeScheduleFile(serialized: string): ScheduleFile {
  if (typeof serialized !== 'string' || serialized.length > MAX_SCHEDULE_FILE_BYTES ||
    scheduleFileBytes(serialized) > MAX_SCHEDULE_FILE_BYTES) throw new Error('The schedule file is too large.');
  let input: unknown;
  try { input = JSON.parse(serialized); } catch { throw new Error('The schedule file is not valid JSON.'); }
  if (!record(input) || !exactKeys(input, ['format', 'version', 'scheduleId', 'revision', 'congregationName',
    'meetingType', 'meetingDate', 'assignments']) || input.format !== 'jw-timer-schedule' || input.version !== 1 ||
    !validPublisherId(input.scheduleId) || !Number.isSafeInteger(input.revision) || (input.revision as number) < 1 ||
    !text(input.congregationName) || (input.meetingType !== 'midweek' && input.meetingType !== 'weekend') ||
    !isCalendarDate(input.meetingDate) || !record(input.assignments) ||
    !exactKeys(input.assignments, TASK_SLOTS.map(slot => slot.key))) throw new Error('The schedule file is invalid or unsupported.');
  const assignments = Object.fromEntries(TASK_SLOTS.map(slot => {
    const value = (input.assignments as Record<string, unknown>)[slot.key];
    if (value !== null && !text(value)) throw new Error('The schedule contains an invalid publisher name.');
    return [slot.key, value];
  })) as ScheduleFileAssignments;
  return {
    format: 'jw-timer-schedule', version: 1, scheduleId: input.scheduleId,
    revision: input.revision as number, congregationName: input.congregationName,
    meetingType: input.meetingType, meetingDate: input.meetingDate, assignments,
  };
}

export function createScheduleFile(scheduleInput: TaskSchedule, publishers: readonly AssignmentPublisher[], congregationName: string): ScheduleFile {
  const schedule = validateTaskSchedule(scheduleInput);
  const names = new Map(publishers.map(publisher => [publisher.id, publisher.displayName]));
  return decodeScheduleFile(JSON.stringify({
    format: 'jw-timer-schedule', version: 1, scheduleId: schedule.id, revision: schedule.revision,
    congregationName, meetingType: schedule.meetingType, meetingDate: schedule.meetingDate,
    assignments: Object.fromEntries(TASK_SLOTS.map(slot => {
      const id = schedule.assignments[slot.key];
      if (id !== null && !names.has(id)) throw new Error('An assigned publisher is missing. Reload before sharing.');
      return [slot.key, id === null ? null : names.get(id)];
    })),
  }));
}

export function encodeScheduleFile(schedule: ScheduleFile): string {
  return JSON.stringify(decodeScheduleFile(JSON.stringify(schedule)));
}
