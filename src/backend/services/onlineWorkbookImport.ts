import { currentWolMonthWeeks, currentWolWeek, type WolWeek, type WolProgramRequest } from '../domain/imports/wolProgram';
import { Temporal } from '@js-temporal/polyfill';
import { findSavedProgram } from './meetingService';
import type { MeetingDraft, MeetingResult } from '../domain/meetings/meeting.types';
import type { MeetingService } from './meetingService';

export interface WolImportReport {
  readonly monday: string;
  readonly imported: boolean;
}

function hasSavedWeek(
  meetings: MeetingService,
  request: WolProgramRequest,
  monday: string,
): MeetingResult<boolean> {
  const existing = findSavedProgram(meetings, {
    meetingType: request.meetingType,
    programLanguage: request.language,
    meetingDate: monday,
  });
  return existing.ok ? { ok: true, value: existing.value !== null } : existing;
}

export function createOnlineWorkbookImporter(
  meetings: MeetingService,
  load: (request: WolProgramRequest, signal: AbortSignal, week?: WolWeek) => Promise<MeetingDraft | null>,
) {
  return async (
    request: WolProgramRequest,
    signal: AbortSignal,
    requestedWeek?: WolWeek,
  ): Promise<MeetingResult<WolImportReport | null>> => {
    try {
      if (signal.aborted) return { ok: true, value: null };
      const week = requestedWeek ?? currentWolWeek(request);
      const { monday } = week;
      const existing = hasSavedWeek(meetings, request, monday);
      if (!existing.ok) return existing;
      if (existing.value) return { ok: true, value: { monday, imported: false } };

      const draft = await load(request, signal, week);
      if (signal.aborted || !draft) return { ok: true, value: null };
      if (
        draft.meetingDate !== monday || draft.meetingType !== request.meetingType ||
        draft.programLanguage !== request.language || draft.timezone !== request.timezone
      ) {
        return { ok: false, error: { field: 'wol', message: 'The program does not match the requested week and language.' } };
      }

      // A local program may have been saved while the website request was in flight.
      const latest = hasSavedWeek(meetings, request, monday);
      if (!latest.ok) return latest;
      if (latest.value) return { ok: true, value: { monday, imported: false } };

      const result = meetings.save(draft, null);
      if (!result.ok && result.error.field !== 'importDuplicate') return result;
      return { ok: true, value: { monday, imported: result.ok } };
    } catch (error) {
      if (signal.aborted) return { ok: true, value: null };
      return {
        ok: false,
        error: { field: 'wol', message: error instanceof Error ? error.message : 'WOL import failed. Try again.' },
      };
    }
  };
}

export type OnlineWorkbookImporter = ReturnType<typeof createOnlineWorkbookImporter>;

export interface MonthlyWolImportReport {
  readonly monday: string;
  readonly month: string;
  readonly scope?: 'workbook' | 'month';
  readonly imported: number;
  readonly alreadySaved: number;
  readonly unavailable: readonly string[];
  readonly cancelled: boolean;
}

/** Each weekly save is durable; a retry skips committed weeks rather than replacing them. */
export function createMonthlyWolImporter(
  importWeek: OnlineWorkbookImporter,
  now: () => number = Date.now,
  discoverWorkbookWeeks?: (request: WolProgramRequest, signal: AbortSignal) => Promise<readonly WolWeek[]>,
) {
  return async (request: WolProgramRequest, signal: AbortSignal): Promise<MeetingResult<MonthlyWolImportReport | null>> => {
    if (signal.aborted) return { ok: true, value: null };
    const instant = now();
    const scope = request.meetingType === 'midweek' && discoverWorkbookWeeks ? 'workbook' : 'month';
    const weeks = scope === 'workbook' && discoverWorkbookWeeks
      ? await discoverWorkbookWeeks(request, signal)
      : currentWolMonthWeeks(request, instant);
    if (signal.aborted) return { ok: true, value: null };
    const month = Temporal.Instant.fromEpochMilliseconds(instant).toZonedDateTimeISO(request.timezone).toPlainDate().toString().slice(0, 7);
    let imported = 0;
    let alreadySaved = 0;
    const unavailable: string[] = [];
    for (const week of weeks) {
      if (signal.aborted) break;
      try {
        const result = await importWeek(request, signal, week);
        if (result.ok && result.value) {
          if (result.value.imported) imported++;
          else alreadySaved++;
        } else if (!signal.aborted) unavailable.push(week.monday);
      } catch {
        if (!signal.aborted) unavailable.push(week.monday);
      }
    }
    const current = currentWolWeek(request, instant).monday;
    return { ok: true, value: {
      monday: weeks.find(week => week.monday === current)?.monday ?? weeks[0]?.monday ?? current,
      month, scope, imported, alreadySaved, unavailable, cancelled: signal.aborted,
    } };
  };
}
export type MonthlyWolImporter = ReturnType<typeof createMonthlyWolImporter>;
