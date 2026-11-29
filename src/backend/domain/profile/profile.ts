export type ProgramLanguage = 'war' | 'en';

export interface WeeklyMeetingSchedule {
  readonly dayOfWeek: number;
  readonly startLocalTime: string;
}

export interface MeetingSchedule {
  readonly midweek?: WeeklyMeetingSchedule;
  readonly weekend?: WeeklyMeetingSchedule;
}

export function isWeeklyMeetingSchedule(input: unknown): input is WeeklyMeetingSchedule {
  if (!input || typeof input !== 'object' || Array.isArray(input)) return false;
  const value = input as Record<string, unknown>;
  return typeof value.dayOfWeek === 'number' && Number.isInteger(value.dayOfWeek) &&
    value.dayOfWeek >= 1 && value.dayOfWeek <= 7 &&
    typeof value.startLocalTime === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(value.startLocalTime);
}

export interface ProfileDraft {
  readonly name: string;
  readonly timezone: string;
  readonly programLanguage: ProgramLanguage;
  readonly meetingSchedule?: MeetingSchedule;
}

export interface LocalProfile extends ProfileDraft {
  readonly recordVersion: 1;
  readonly interfaceLanguage: 'en';
  readonly revision: number;
  readonly congregationId?: string;
}

export function isCongregationId(value: unknown): value is string {
  return typeof value === 'string' &&
    /^[a-f0-9]{32}$/.test(value);
}

export type ProfileErrorCode =
  | 'name'
  | 'timezone'
  | 'language'
  | 'schedule'
  | 'schedule-conflict'
  | 'storage'
  | 'corrupt'
  | 'conflict';

export type ProfileResult<T> =
  | { readonly ok: true; readonly value: T }
  | {
      readonly ok: false;
      readonly code: ProfileErrorCode;
      readonly scheduleConflict?: {
        readonly programTitle: string;
        readonly meetingDate: string;
      };
    };

export const PROFILE_LIMITS = {
  name: 100,
  timezone: 100,
  storedJson: 4096,
} as const;

export function validateProfile(
  input: unknown,
): ProfileResult<ProfileDraft> {
  if (typeof input !== 'object' || input === null) {
    return { ok: false, code: 'corrupt' };
  }

  const value = input as Record<string, unknown>;

  if (typeof value.name !== 'string') {
    return { ok: false, code: 'name' };
  }

  const name = value.name.trim();

  if (name.length === 0 || name.length > PROFILE_LIMITS.name) {
    return { ok: false, code: 'name' };
  }

  if (typeof value.timezone !== 'string') {
    return { ok: false, code: 'timezone' };
  }

  const timezone = value.timezone.trim();

  if (
    timezone.length > PROFILE_LIMITS.timezone ||
    !(timezone === 'UTC' || timezone.includes('/'))
  ) {
    return { ok: false, code: 'timezone' };
  }

  try {
    new Intl.DateTimeFormat('en', {
      timeZone: timezone,
    }).format(0);
  } catch {
    return { ok: false, code: 'timezone' };
  }

  if (
    value.programLanguage !== 'war' &&
    value.programLanguage !== 'en'
  ) {
    return { ok: false, code: 'language' };
  }

  let meetingSchedule: MeetingSchedule | undefined;
  if (value.meetingSchedule !== undefined) {
    if (!value.meetingSchedule || typeof value.meetingSchedule !== 'object' || Array.isArray(value.meetingSchedule)) {
      return { ok: false, code: 'schedule' };
    }
    const schedules = value.meetingSchedule as Record<string, unknown>;
    if ((schedules.midweek !== undefined && !isWeeklyMeetingSchedule(schedules.midweek)) ||
        (schedules.weekend !== undefined && !isWeeklyMeetingSchedule(schedules.weekend))) {
      return { ok: false, code: 'schedule' };
    }
    meetingSchedule = {
      ...(isWeeklyMeetingSchedule(schedules.midweek) ? { midweek: { dayOfWeek: schedules.midweek.dayOfWeek, startLocalTime: schedules.midweek.startLocalTime } } : {}),
      ...(isWeeklyMeetingSchedule(schedules.weekend) ? { weekend: { dayOfWeek: schedules.weekend.dayOfWeek, startLocalTime: schedules.weekend.startLocalTime } } : {}),
    };
  }
  return {
    ok: true,
    value: {
      name,
      timezone,
      programLanguage: value.programLanguage,
      ...(meetingSchedule === undefined ? {} : { meetingSchedule }),
    },
  };
}

export function parseStoredProfile(
  input: unknown,
): ProfileResult<LocalProfile> {
  if (typeof input !== 'object' || input === null) {
    return { ok: false, code: 'corrupt' };
  }

  const value = input as Record<string, unknown>;
  const draft = validateProfile(value);

  if (
    !draft.ok ||
    value.recordVersion !== 1 ||
    value.interfaceLanguage !== 'en' ||
    typeof value.revision !== 'number' ||
    !Number.isSafeInteger(value.revision) ||
    value.revision < 1 ||
    (
      value.congregationId !== undefined &&
      !isCongregationId(value.congregationId)
    )
  ) {
    return { ok: false, code: 'corrupt' };
  }

  return {
    ok: true,
    value: {
      ...draft.value,
      recordVersion: 1,
      interfaceLanguage: 'en',
      revision: value.revision,
      ...(value.congregationId === undefined
        ? {}
        : { congregationId: value.congregationId }),
    },
  };
}