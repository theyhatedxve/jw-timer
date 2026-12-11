import { isCoVisitOptions, type CoVisitOptions } from '../meetings/coVisitProgram';
import type {
  MeetingDraft,
  MeetingType,
} from '../meetings/meeting.types';

import {
  isCalendarDate,
  isTimezone,
  MEETING_LIMITS,
  validateMeetingDraft,
} from '../meetings/meetingValidation';
import {
  createTimer,
  MAX_TIMER_DURATION_MS,
  PART_TITLES,
  type TimerState,
} from './timer';

export interface TimedPart {
  readonly id: string;
  readonly title: string;
  readonly durationMs: number;
  readonly sectionTitle?: string;
  readonly sectionIndex?: number;
}

export interface TimerProgram {
  readonly meetingId: string | null;
  readonly revision: number;
  readonly title: string;
  readonly meetingDate?: string;
  readonly meetingType?: MeetingType;
  readonly timezone?: string;
  readonly parts: readonly TimedPart[];
  readonly coVisit?: CoVisitOptions;
}

interface SavedProgramInput {
  readonly id: string;
  readonly revision: number;
  readonly draft: MeetingDraft;
  readonly coVisit?: CoVisitOptions;
}

function isRecord(
  value: unknown,
): value is Record<string, unknown> {
  return (
    typeof value === 'object' &&
    value !== null &&
    !Array.isArray(value)
  );
}

function validTitle(value: unknown): value is string {
  return (
    typeof value === 'string' &&
    value.trim().length > 0 &&
    value.length <= MEETING_LIMITS.titleLength
  );
}

export function isTimerProgram(
  value: unknown,
): value is TimerProgram {
  if (!isRecord(value)) return false;

  const meetingProgram = value.meetingId !== null;

  if (
    (
      meetingProgram &&
      (
        typeof value.meetingId !== 'string' ||
        !/^[a-f0-9]{32}$/.test(value.meetingId)
      )
    ) ||
    typeof value.revision !== 'number' ||
    !Number.isSafeInteger(value.revision) ||
    (meetingProgram
      ? value.revision < 1
      : value.revision !== 0) ||
    !validTitle(value.title) ||
    (value.coVisit !== undefined && (!meetingProgram || !isCoVisitOptions(value.coVisit))) ||
    (
      value.meetingDate !== undefined &&
      !isCalendarDate(value.meetingDate)
    ) ||
    (
      value.timezone !== undefined &&
      !isTimezone(value.timezone)
    ) ||
    (
      value.meetingType !== undefined &&
      value.meetingType !== 'midweek' &&
      value.meetingType !== 'weekend'
    ) ||
    !Array.isArray(value.parts) ||
    value.parts.length === 0 ||
    value.parts.length >
      MEETING_LIMITS.sectionCount *
      MEETING_LIMITS.partsPerSection
  ) {
    return false;
  }

  const ids = new Set<string>();

  for (const part of value.parts) {
    if (
      !isRecord(part) ||
      typeof part.id !== 'string' ||
      part.id.length === 0 ||
      part.id.length > 100 ||
      (meetingProgram && !/^[a-f0-9]{32}$/.test(part.id)) ||
      ids.has(part.id) ||
      !validTitle(part.title) ||
      typeof part.durationMs !== 'number' ||
      !Number.isSafeInteger(part.durationMs) ||
      part.durationMs <= 0 ||
      part.durationMs > MAX_TIMER_DURATION_MS ||
      (
        part.sectionTitle !== undefined &&
        !validTitle(part.sectionTitle)
      ) ||
      (
        part.sectionIndex !== undefined &&
        (
          typeof part.sectionIndex !== 'number' ||
          !Number.isSafeInteger(part.sectionIndex) ||
          part.sectionIndex < 0 ||
          part.sectionIndex >= MEETING_LIMITS.sectionCount
        )
      )
    ) {
      return false;
    }

    ids.add(part.id);
  }

  return true;
}

export function practiceProgram(
  durationMs = 10_000,
): TimerProgram {
  const program: TimerProgram = {
    meetingId: null,
    revision: 0,
    title: 'Practice program',
    parts: PART_TITLES.map((title, index) => ({
      id: `practice-${index + 1}`,
      title,
      durationMs,
    })),
  };

  if (!isTimerProgram(program)) {
    throw new Error('Invalid practice program.');
  }

  return program;
}

export function programFromMeeting(
  input: SavedProgramInput,
): TimerProgram {
  const validated = validateMeetingDraft(input.draft);

  if (!validated.ok) {
    throw new Error(validated.error.message);
  }

  const parts: TimedPart[] = [];

  for (
    const [sectionIndex, section]
      of validated.value.sections.entries()
  ) {
    for (const part of section.parts) {
      if (!part.isTimed) continue;

      if (!part.id) {
        throw new Error(
          'Save the meeting before opening its timer.',
        );
      }

      parts.push({
        id: part.id,
        title: part.title,
        durationMs: part.durationSeconds * 1000,
        sectionTitle: section.title,
        sectionIndex,
      });
    }
  }

  if (parts.length === 0) {
    throw new Error(
      'This meeting has no timed parts. Edit it and enable timing for at least one part.',
    );
  }

  const program: TimerProgram = {
    meetingId: input.id,
    revision: input.revision,
    title: validated.value.title,
    meetingDate: validated.value.meetingDate,
    meetingType: validated.value.meetingType,
    timezone: validated.value.timezone,
    ...(input.coVisit === undefined ? {} : { coVisit: input.coVisit }),
    parts,
  };

  if (!isTimerProgram(program)) {
    throw new Error('The saved timer program is invalid.');
  }

  return program;
}

export function createProgramTimer(
  program: TimerProgram,
): TimerState {
  if (!isTimerProgram(program)) {
    throw new Error('Invalid timer program.');
  }

  const first = program.parts[0];

  if (!first) throw new Error('The program has no timed parts.');

  return createTimer(first.durationMs);
}
