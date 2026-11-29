import { Temporal } from '@js-temporal/polyfill';

import type { MeetingDraft, MeetingLanguage, MeetingType } from '../meetings/meeting.types';
import { validateMeetingDraft } from '../meetings/meetingValidation';
import { buildWorkbookCandidates, readWorkbookDate } from './workbookParser';
import { prepareWorkbookCandidate } from './onlineWorkbook';
import { buildAutomaticWeekendProgram } from './weekendProgram';

export interface WolProgramRequest {
  readonly language: MeetingLanguage;
  readonly timezone: string;
  readonly meetingType: MeetingType;
  readonly meetingDay?: number;
}

export interface WolWeek {
  readonly monday: string;
  readonly url: string;
}

const libraries = {
  en: 'en/wol/meetings/r1/lp-e',
  war: 'war/wol/meetings/r110/lp-sa',
} as const;

export function wolWeekForDate(request: WolProgramRequest, calendarDate: string): WolWeek {
  const date = Temporal.PlainDate.from(calendarDate);
  const monday = date.subtract({ days: date.dayOfWeek - 1 }).toString();
  return {
    monday,
    url: 'https://wol.jw.org/' + libraries[request.language] + '/' + date.yearOfWeek + '/' + date.weekOfYear,
  };
}

export function currentWolWeek(request: WolProgramRequest, now = Date.now()): WolWeek {
  const date = Temporal.Instant.fromEpochMilliseconds(now)
    .toZonedDateTimeISO(request.timezone).toPlainDate();
  return wolWeekForDate(request, date.toString());
}

/** Select publication weeks by their actual recurring meeting date in this local month. */
export function currentWolMonthWeeks(request: WolProgramRequest, now = Date.now()): readonly WolWeek[] {
  const today = Temporal.Instant.fromEpochMilliseconds(now).toZonedDateTimeISO(request.timezone).toPlainDate();
  const day = request.meetingDay ?? (request.meetingType === 'midweek' ? 1 : 7);
  if (!Number.isInteger(day) || day < 1 || day > 7) throw new Error('Invalid meeting weekday.');
  let date = today.with({ day: 1 });
  date = date.add({ days: (day - date.dayOfWeek + 7) % 7 });
  const weeks: WolWeek[] = [];
  while (date.month === today.month && date.year === today.year) {
    weeks.push(wolWeekForDate(request, date.toString()));
    date = date.add({ days: 7 });
  }
  return weeks;
}

// Read only text from WOL's article blocks. HTML is never rendered or executed.
export function wolText(html: string): string {
  const named: Readonly<Record<string, string>> = {
    amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ',
    rsquo: '’', lsquo: '‘', rdquo: '”', ldquo: '“', mdash: '—', ndash: '–',
    hellip: '…', shy: '', thinsp: ' ', ensp: ' ', emsp: ' ',
  };
  return html
    .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (entity: string, code: string) => {
      if (!code.startsWith('#')) return named[code] ?? entity;
      const value = code[1]?.toLowerCase() === 'x'
        ? parseInt(code.slice(2), 16) : Number(code.slice(1));
      return value > 0 && value <= 0x10ffff && (value < 0xd800 || value > 0xdfff)
        ? String.fromCodePoint(value) : '';
    })
    .replace(/[\u00ad\u200b]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function wolArticleUrl(
  html: string,
  request: WolProgramRequest,
  week: WolWeek,
): string {
  const weekValue = /<input\b[^>]*\bid="todayWeek"[^>]*\bvalue="([^"]+)"/i.exec(html)?.[1];
  if (!weekValue || !week.url.endsWith('/' + weekValue)) {
    throw new Error('WOL returned a different meeting week. Try again later.');
  }
  const publication = request.meetingType === 'midweek' ? 'mwb' : 'w';
  const prefix = request.language === 'war' ? '/war/wol/d/r110/lp-sa/' : '/en/wol/d/r1/lp-e/';
  const matches = [...html.matchAll(/<a\b[^>]*>/gi)].flatMap(match => {
    const tag = match[0];
    const classes = /\bclass="([^"]*)"/i.exec(tag)?.[1]?.split(/\s+/) ?? [];
    const href = /\bhref="([^"]*)"/i.exec(tag)?.[1];
    return classes.includes('pub-' + publication) && href?.startsWith(prefix) &&
      /^\d+$/.test(href.slice(prefix.length)) ? [href] : [];
  });
  const unique = [...new Set(matches)];
  if (unique.length !== 1) throw new Error('The current program is unavailable in this WOL language.');
  return 'https://wol.jw.org' + unique[0];
}

interface ArticleBlock {
  readonly tag: string;
  readonly attributes: string;
  readonly text: string;
}

function articleBlocks(html: string): readonly ArticleBlock[] {
  const article = html.replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, '');
  return [...article.matchAll(/<(h[1-3]|p)\b([^>]*)>([\s\S]*?)<\/\1>/gi)]
    .filter(match => /\bdata-pid="/.test(match[2] ?? ''))
    .map(match => ({
      tag: (match[1] ?? '').toLowerCase(),
      attributes: match[2] ?? '',
      text: wolText(match[3] ?? ''),
    }));
}

function source(url: string, monday: string, type: MeetingType) {
  return {
    filename: 'WOL ' + monday + ' ' + type,
    page: 1,
    parser: 'wol-v1' as const,
    url,
    retrievedAt: new Date().toISOString(),
  };
}

export function readWolProgram(
  html: string,
  request: WolProgramRequest,
  week: WolWeek,
  url: string,
): MeetingDraft {
  const blocks = articleBlocks(html);
  if (blocks.length === 0) throw new Error('The WOL article has no readable program.');
  const importSource = source(url, week.monday, request.meetingType);

  if (request.meetingType === 'midweek') {
    const agenda = blocks.filter(block =>
      block.tag.startsWith('h') || /^\(\d{1,3}\s*min\.?\)/i.test(block.text),
    ).map(block => block.text).join('\n');
    const candidates = buildWorkbookCandidates([agenda], week.monday.slice(0, 4), request.timezone, importSource.filename);
    const candidate = candidates.length === 1 ? candidates[0] : undefined;
    if (!candidate || candidate.draft.meetingDate !== week.monday) {
      throw new Error('The WOL workbook date does not match the current week.');
    }
    const result = prepareWorkbookCandidate(candidate);
    if (!result.draft) throw new Error(result.reason);
    if (result.draft.programLanguage !== request.language) {
      throw new Error('WOL returned a different program language.');
    }
    const validated = validateMeetingDraft({ ...result.draft, importSource });
    if (!validated.ok) throw new Error(validated.error.message);
    return validated.value;
  }

  const title = blocks.filter(block => block.tag === 'h1');
  const songs = blocks.filter(block => /\bpubRefs\b/.test(block.attributes)).flatMap(block => {
    const song = /^(?:SONG|KARANTAHON)\s+(\d{1,3})\b/i.exec(block.text)?.[1];
    return song && Number(song) > 0 ? [song] : [];
  });
  const date = blocks.find(block => /\bcontextTtl\b/.test(block.attributes))?.text;
  const studyDate = date ? readWorkbookDate(date, week.monday.slice(0, 4)) : null;
  if (
    title.length !== 1 || !title[0]?.text || songs.length !== 2 || songs.some(song => !song) ||
    studyDate !== week.monday
  ) {
    throw new Error('The Watchtower title, week, or study songs could not be verified.');
  }
  const result = buildAutomaticWeekendProgram({
    meetingDate: week.monday,
    timezone: request.timezone,
    programLanguage: request.language,
    importSource,
    articleTitle: title[0].text,
    middleSong: Number(songs[0]),
    closingSong: Number(songs[1]),
  });
  if (!result.ok) throw new Error(result.error.message);
  return result.value;
}

/** Follow the current article's own issue breadcrumb, never construct an issue from month names. */
export function wolWorkbookIssueUrl(html: string, request: WolProgramRequest): string {
  const library = request.language === 'war' ? '/war/wol/library/r110/lp-sa/' : '/en/wol/library/r1/lp-e/';
  const links = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)]
    .filter(match => match[1]?.startsWith(library) && /^mwb\d{2}\b/i.test(wolText(match[2] ?? '')))
    .map(match => match[1] ?? '');
  const unique = [...new Set(links)];
  if (unique.length !== 1) throw new Error('The workbook issue link could not be verified.');
  return 'https://wol.jw.org' + unique[0];
}

/** Parse explicit dated contents entries; reject gaps rather than silently import a partial issue. */
export function readWolWorkbookIssueWeeks(html: string, request: WolProgramRequest, current: WolWeek): readonly WolWeek[] {
  const prefix = request.language === 'war' ? '/war/wol/d/r110/lp-sa/' : '/en/wol/d/r1/lp-e/';
  const entries = [...html.matchAll(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)]
    .filter(match => match[1]?.startsWith(prefix) && /^\d{9}$/.test((match[1] ?? '').slice(prefix.length)))
    .map(match => ({ href: match[1] ?? '', title: wolText(match[2] ?? '') }));
  const covers = entries.filter(entry => /workbook/i.test(entry.title) && /\b\d{4}\b/.test(entry.title));
  const cover = covers[0];
  if (!cover || new Set(covers.map(entry => entry.href)).size !== 1) throw new Error('The workbook issue period could not be verified.');
  const years = cover.title.match(/\b\d{4}\b/g) ?? [];
  const year = years[0];
  if (!year) throw new Error('The workbook issue year is missing.');
  const months = cover.title.split(/[^\p{L}]+/u).flatMap(word => {
    const date = readWorkbookDate(word + ' 1-2', year);
    return date ? [Temporal.PlainDate.from(date).month] : [];
  });
  const firstMonth = months[0];
  const lastMonth = months.at(-1);
  if (!firstMonth || !lastMonth) throw new Error('The workbook issue months could not be verified.');
  const firstDate = Temporal.PlainDate.from({ year: Number(year), month: firstMonth, day: 1 });
  const lastDate = Temporal.PlainDate.from({
    year: Number(years.at(-1) ?? year), month: lastMonth, day: 1,
  }).add({ months: 1 }).subtract({ days: 1 });
  const firstMonday = firstDate.add({ days: (8 - firstDate.dayOfWeek) % 7 }).toString();
  const lastMonday = lastDate.subtract({ days: lastDate.dayOfWeek - 1 }).toString();
  const dates = new Set<string>();
  for (const entry of entries) {
    const firstWord = entry.title.match(/^\p{L}+/u)?.[0] ?? '';
    const monthDate = readWorkbookDate(firstWord + ' 1-2', year);
    if (!monthDate) continue; // Non-agenda supplementary article.
    // WOL document IDs are opaque; the issue period owns calendar years.
    const month = Temporal.PlainDate.from(monthDate).month;
    const issueYear = String(firstDate.year + (month < firstMonth ? 1 : 0));
    const explicitYear = entry.title.match(/^\p{L}+\s+\d{1,2},?\s+(\d{4})\s*[-\u2013\u2014]/u)?.[1];
    if (explicitYear && explicitYear !== issueYear) throw new Error('The workbook meeting year conflicts with its publication.');
    const date = readWorkbookDate(entry.title.replace(/,?\s+\d{4}(?=\s*[-\u2013\u2014])/g, ''), explicitYear ?? issueYear);
    if (!date || wolWeekForDate(request, date).monday !== date) throw new Error('A workbook agenda date could not be verified.');
    dates.add(date);
  }
  const sorted = [...dates].sort();
  if (!dates.has(current.monday) || sorted.length < 4 || sorted.length > 10 ||
      sorted[0] !== firstMonday || sorted.at(-1) !== lastMonday) {
    throw new Error('The complete current workbook contents could not be verified.');
  }
  for (let index = 1; index < sorted.length; index++) {
    const previous = sorted[index - 1];
    if (!previous || Temporal.PlainDate.from(previous).add({ days: 7 }).toString() !== sorted[index]) {
      throw new Error('The workbook contents have a missing week.');
    }
  }
  return sorted.map(date => wolWeekForDate(request, date));
}
