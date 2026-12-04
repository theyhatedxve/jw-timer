import type { MeetingType } from '../meetings/meeting.types';
import { isCalendarDate } from '../meetings/meetingValidation';
import { validPublisherId, validatePublisherDraft } from '../legacy/publisher';

export const TASK_SLOTS = [
  { key: 'mic-server-1', label: 'Microphone Server 1' },
  { key: 'mic-server-2', label: 'Microphone Server 2' },
  { key: 'timer', label: 'Timer' },
  { key: 'microphone-adjuster', label: 'Adjuster' },
  { key: 'laptop-operator', label: 'Laptop Operator' },
  { key: 'sound-operator', label: 'Amplifier/Sounds Operator' },
] as const;

export const PUBLISHER_STANDINGS = [
  { key: 'unbaptized', label: 'Unbaptized' },
  { key: 'baptized', label: 'Baptized' },
  { key: 'ministerial-servant', label: 'Ministerial Servant' },
  { key: 'elder', label: 'Elder' },
] as const;

export type PublisherStanding = typeof PUBLISHER_STANDINGS[number]['key'];

export function isPublisherStanding(value: unknown): value is PublisherStanding {
  return PUBLISHER_STANDINGS.some(item => item.key === value);
}

export function publisherStandingLabel(standing: PublisherStanding | null | undefined): string | null {
  return PUBLISHER_STANDINGS.find(item => item.key === standing)?.label ?? null;
}

export const SLOT_ALLOWED_STANDINGS: Record<TaskSlot, readonly PublisherStanding[]> = {
  'mic-server-1': ['ministerial-servant', 'baptized', 'unbaptized'],
  'mic-server-2': ['ministerial-servant', 'baptized', 'unbaptized'],
  timer: ['ministerial-servant', 'baptized'],
  'microphone-adjuster': ['ministerial-servant', 'baptized'],
  'laptop-operator': ['ministerial-servant', 'baptized'],
  'sound-operator': ['ministerial-servant', 'baptized'],
};

export function isStandingAllowedForSlot(
  standing: PublisherStanding | null | undefined,
  slot: TaskSlot,
): boolean {
  if (!standing) return true;
  return SLOT_ALLOWED_STANDINGS[slot].includes(standing);
}

export type TaskSlot = typeof TASK_SLOTS[number]['key'];
export type TaskAssignments = Record<TaskSlot, string | null>;
export interface AssignmentPublisher {
  readonly id: string;
  readonly displayName: string;
  readonly isActive: boolean;
  readonly standing?: PublisherStanding | null;
  readonly revision: number;
}
export interface TaskScheduleDraft {
  readonly meetingType: MeetingType;
  readonly meetingDate: string;
  readonly assignments: TaskAssignments;
}
export interface TaskSchedule extends TaskScheduleDraft {
  readonly id: string;
  readonly revision: number;
  readonly updatedAt: number;
}
export interface PublisherCandidate extends AssignmentPublisher {
  readonly eligible: boolean;
  readonly recommended: boolean;
  readonly reason: string | null;
  readonly nextEligibleDate: string | null;
}

export function emptyTaskAssignments(): TaskAssignments {
  return Object.fromEntries(TASK_SLOTS.map(slot => [slot.key, null])) as TaskAssignments;
}

export function validateAssignmentMeeting(meetingType: unknown, meetingDate: unknown): void {
  if (meetingType !== 'midweek' && meetingType !== 'weekend') throw new Error('Choose Midweek or Weekend.');
  if (!isCalendarDate(meetingDate)) throw new Error('Enter a valid YYYY-MM-DD meeting date.');
}

export function validateTaskAssignments(input: unknown): TaskAssignments {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Invalid task assignments.');
  const value = input as Record<string, unknown>;
  if (Object.keys(value).length !== TASK_SLOTS.length) throw new Error('Invalid task slots.');
  const assigned = new Set<string>();
  const result = emptyTaskAssignments();
  for (const slot of TASK_SLOTS) {
    const id = value[slot.key];
    if (id !== null && !validPublisherId(id)) throw new Error('Invalid assigned publisher.');
    if (id !== null && assigned.has(id)) throw new Error('A publisher can hold only one task per meeting.');
    if (id !== null) assigned.add(id);
    result[slot.key] = id;
  }
  return result;
}

export function validateAssignmentPublisher(displayName: unknown, isActive: unknown) {
  const result = validatePublisherDraft({ displayName, isActive, roles: [] });
  if (!result.ok) throw new Error(result.error.message);
  return result.value;
}

function dayNumber(date: string): number {
  return Date.parse(`${date}T00:00:00.000Z`) / 86_400_000;
}

function dateFromDay(day: number): string {
  return new Date(day * 86_400_000).toISOString().slice(0, 10);
}

function taskKind(slot: TaskSlot): string {
  return slot.startsWith('mic-server-') ? 'microphones' : slot;
}

export function publisherCandidate(
  publisher: AssignmentPublisher,
  meetingType: MeetingType,
  meetingDate: string,
  slot: TaskSlot,
  schedules: readonly TaskSchedule[],
): PublisherCandidate {
  validateAssignmentMeeting(meetingType, meetingDate);
  const targetDay = dayNumber(meetingDate);
  const assignments = schedules.flatMap(schedule => TASK_SLOTS
    .filter(task => schedule.assignments[task.key] === publisher.id)
    .filter(task => !(schedule.meetingType === meetingType &&
      schedule.meetingDate === meetingDate && task.key === slot))
    .map(task => ({ day: dayNumber(schedule.meetingDate), slot: task.key })));
  const conflict = assignments.find(assignment => Math.abs(assignment.day - targetDay) < 7);
  const previous = assignments.filter(assignment => assignment.day < targetDay)
    .sort((left, right) => right.day - left.day)[0];
  const roleAllowed = isStandingAllowedForSlot(publisher.standing, slot);
  const slotLabel = TASK_SLOTS.find(task => task.key === slot)?.label ?? slot;
  let nextDay = targetDay;
  // Advance across overlapping blocked intervals, including future meetings.
  for (const assignment of [...assignments].sort((left, right) => left.day - right.day)) {
    if (Math.abs(assignment.day - nextDay) < 7) nextDay = assignment.day + 7;
  }
  return {
    ...publisher,
    eligible: publisher.isActive && roleAllowed && !conflict,
    recommended: publisher.isActive && roleAllowed && !conflict && (!previous || taskKind(previous.slot) !== taskKind(slot)),
    reason: !publisher.isActive ? 'Publisher is inactive.'
      : !roleAllowed ? `${publisherStandingLabel(publisher.standing) ?? 'This role'} cannot be assigned to ${slotLabel}.`
      : conflict ? `Already assigned on ${dateFromDay(conflict.day)}. Seven days are required between assignments.` : null,
    nextEligibleDate: publisher.isActive && roleAllowed ? dateFromDay(nextDay) : null,
  };
}

export function validateTaskSchedule(input: unknown): TaskSchedule {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Invalid task schedule.');
  const value = input as Record<string, unknown>;
  validateAssignmentMeeting(value.meetingType, value.meetingDate);
  if (!validPublisherId(value.id) || !Number.isSafeInteger(value.revision) ||
    (value.revision as number) < 1 || !Number.isSafeInteger(value.updatedAt) ||
    (value.updatedAt as number) < 0) throw new Error('Invalid task schedule metadata.');
  return {
    id: value.id,
    meetingType: value.meetingType as MeetingType,
    meetingDate: value.meetingDate as string,
    revision: value.revision as number,
    updatedAt: value.updatedAt as number,
    assignments: validateTaskAssignments(value.assignments),
  };
}
