import type { MeetingDraft, MeetingPartDraft, MeetingResult } from './meeting.types';
import { validateMeetingDraft } from './meetingValidation';

export interface CoVisitOptions {
  readonly closingSongNumber?: number;
}

export interface CoVisitPreview {
  readonly draft: MeetingDraft;
  readonly visitPartId: string;
}

const VISIT_SECONDS = 30 * 60;
const BIBLE_STUDY_TITLES = ['congregation bible study', 'pag-aram ha biblia han kongregasyon'];
const CONCLUSION_TITLES = ['concluding comments', 'conclusion', 'konklusyon'];
const NUMBERED_SONG = /^(?:song|karantahon)\s+(\d{1,3})$/i;
const PART_ID = /^[0-9a-f]{32}$/;

export function isCoVisitOptions(value: unknown): value is CoVisitOptions {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false;
  const number = (value as CoVisitOptions).closingSongNumber;
  return number === undefined || (Number.isInteger(number) && number >= 1 && number <= 999);
}

function unavailable<T>(message: string): MeetingResult<T> {
  return { ok: false, error: { field: 'coVisit', message } };
}

function normalizedPartTitle(title: string): string {
  return title.trim().replace(/^\d+[.)]?\s+/, '').replace(/\s+/g, ' ').toLowerCase();
}

function clockSeconds(time: string): number {
  return (Number(time.slice(0, 2)) * 60 + Number(time.slice(3))) * 60;
}

function weekendStudySeconds(draft: MeetingDraft, parts: readonly MeetingPartDraft[], study: MeetingPartDraft): number {
  const total = parts.reduce((sum, part) => sum + (part.isTimed ? part.durationSeconds : 0), 0);
  const target = draft.startLocalTime && draft.endLocalTime
    ? clockSeconds(draft.endLocalTime) - clockSeconds(draft.startLocalTime)
    : total;
  return target - (total - study.durationSeconds) - VISIT_SECONDS;
}

function unusedVisitPartId(studyId: string, parts: readonly MeetingPartDraft[]): string {
  const ids = new Set(parts.map(part => part.id));
  const prefix = studyId.slice(0, 24);
  const suffix = Number.parseInt(studyId.slice(24), 16);
  let offset = 1;
  while (true) {
    const candidate = prefix + ((suffix + offset) >>> 0).toString(16).padStart(8, '0');
    if (!ids.has(candidate)) return candidate;
    offset += 1;
  }
}

export function buildCoVisitProgram(draft: MeetingDraft, options: CoVisitOptions): MeetingResult<CoVisitPreview> {
  if (!isCoVisitOptions(options)) return unavailable('Enter a whole closing song number from 1 to 999.');

  const midweek = draft.meetingType === 'midweek';
  const parts = draft.sections.flatMap(section => section.parts);
  const studies = parts.filter(part => midweek
    ? BIBLE_STUDY_TITLES.includes(normalizedPartTitle(part.title))
    : part.kind === 'study' && part.isTimed);
  const study = studies[0];
  if (studies.length !== 1 || !study?.id || !PART_ID.test(study.id)) {
    return unavailable(midweek
      ? 'CO Visit needs one Congregation Bible Study part. Turn off CO Visit to check the agenda.'
      : 'CO Visit needs one timed Watchtower Study. Turn off CO Visit to check the agenda.');
  }

  const studySeconds = midweek ? 0 : weekendStudySeconds(draft, parts, study);
  if (!midweek && studySeconds <= 0) {
    return unavailable('The closing time leaves no time for Watchtower Study. Turn off CO Visit to adjust the meeting.');
  }

  const afterStudy = parts.slice(parts.indexOf(study) + 1);
  const conclusions = afterStudy.filter(part => CONCLUSION_TITLES.includes(normalizedPartTitle(part.title)));
  const visitAnchor = conclusions[conclusions.length - 1] ?? study;
  const closingSongs = afterStudy.filter(part => part.kind === 'song');
  const closingSong = closingSongs.length === 1 ? closingSongs[0] : undefined;
  const savedSongNumber = closingSong ? NUMBERED_SONG.exec(closingSong.title.trim())?.[1] : undefined;
  if (options.closingSongNumber !== undefined && savedSongNumber === undefined) {
    return unavailable('CO Visit could not identify the closing song. Clear the number to keep the saved songs.');
  }

  const visitPartId = midweek ? study.id : unusedVisitPartId(study.id, parts);
  const visit: MeetingPartDraft = {
    id: visitPartId,
    title: 'CO Visit Talk',
    kind: 'talk',
    durationSeconds: VISIT_SECONDS,
    isTimed: true,
  };
  const songLabel = draft.programLanguage === 'war' ? 'Kataposan nga Karantahon' : 'Closing Song';
  const songNumber = options.closingSongNumber ?? savedSongNumber;
  const sections = draft.sections.flatMap(section => {
    const visitParts = section.parts.flatMap(part => {
      if (part === study) {
        if (midweek) return visitAnchor === study ? [visit] : [];
        const shortenedStudy = { ...part, durationSeconds: studySeconds };
        return visitAnchor === study ? [shortenedStudy, visit] : [shortenedStudy];
      }
      if (part === visitAnchor) return [part, visit];
      if (part === closingSong && songNumber !== undefined) return [{ ...part, title: `${songLabel} ${songNumber}` }];
      return [part];
    });
    return visitParts.length === 0 && section.parts.length > 0 ? [] : [{ ...section, parts: visitParts }];
  });
  const result = validateMeetingDraft({ ...draft, sections });
  return result.ok ? { ok: true, value: { draft: result.value, visitPartId } } : result;
}
