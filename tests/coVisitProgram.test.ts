import assert from 'node:assert/strict';
import { test } from 'node:test';

import { buildCoVisitProgram } from '../src/backend/domain/meetings/coVisitProgram';
import type { MeetingDraft, MeetingPartDraft, MeetingResult } from '../src/backend/domain/meetings/meeting.types';
import { createProgramTimer, programFromMeeting } from '../src/backend/domain/timer/timerProgram';
import { elapsed, start } from '../src/backend/domain/timer/timer';
import { makeSessionCheckpoint, parseSessionCheckpoint, resumeInterruptedSession } from '../src/backend/domain/timer/timerCheckpoint';
import { createMeetingService, type SavedMeeting } from '../src/backend/services/meetingService';
import { createTimerSessionService } from '../src/backend/services/timerSessionService';

const part = (id: number, title: string, kind: MeetingPartDraft['kind'], minutes: number): MeetingPartDraft => ({
  id: id.toString(16).padStart(32, '0'),
  title,
  kind,
  durationSeconds: minutes * 60,
  isTimed: minutes > 0,
});

function meeting(
  parts: readonly MeetingPartDraft[],
  options: Partial<MeetingDraft> = {},
): MeetingDraft {
  return {
    title: 'Meeting program',
    meetingType: 'midweek',
    meetingDate: '2026-12-12',
    startLocalTime: '18:00',
    timezone: 'Asia/Manila',
    programLanguage: 'en',
    sections: [{ title: 'Agenda', parts }],
    ...options,
  };
}

function weekend(options?: Partial<MeetingDraft>): MeetingDraft {
  return meeting([
    part(1, 'Opening song and prayer', 'song', 5),
    part(2, 'Public Talk', 'talk', 30),
    part(3, 'Song 40', 'song', 5),
    part(4, 'Article title', 'study', 60),
    part(5, 'Song 42', 'song', 5),
  ], { meetingType: 'weekend', ...options });
}

function value<T>(result: MeetingResult<T>): T {
  if (!result.ok) assert.fail(result.error.message);
  return result.value;
}

test('Midweek replaces the study and puts the visit after the conclusion in the preview and timer', () => {
  for (const [language, title, conclusion, song, songLabel] of [
    ['en', '8. Congregation Bible Study', 'Concluding Comments', 'Song', 'Closing Song'],
    ['war', 'Pag-aram ha Biblia han Kongregasyon', 'Konklusyon', 'Karantahon', 'Kataposan nga Karantahon'],
  ] as const) {
    const study = part(1, title, 'other', 24);
    const comments = part(2, conclusion, 'comments', 3);
    const closing = part(3, song + ' 8', 'song', 5);
    const livingPart = part(4, 'Another meeting part', 'talk', 10);
    const draft = meeting([], {
      programLanguage: language,
      sections: [
        { title: 'Living', parts: [livingPart, study] },
        { title: 'Closing', parts: [comments, closing] },
      ],
    });
    const original = structuredClone(draft);
    const preview = value(buildCoVisitProgram(draft, { closingSongNumber: 71 }));
    const [living, closingSection] = preview.draft.sections;
    assert.equal(preview.visitPartId, study.id);
    assert.deepEqual(living?.parts, [livingPart]);
    assert.deepEqual(closingSection?.parts, [comments, part(1, 'CO Visit Talk', 'talk', 30), { ...closing, title: songLabel + ' 71' }]);
    const timer = programFromMeeting({ id: 'a'.repeat(32), revision: 1, draft: preview.draft });
    assert.deepEqual(timer.parts.map(item => item.title), [livingPart.title, conclusion, 'CO Visit Talk', songLabel + ' 71']);
    assert.deepEqual(draft, original);
  }
});

test('Weekend keeps a saved conclusion before the visit and preserves its allotted time', () => {
  const draft = weekend();
  const parts = draft.sections.flatMap(section => section.parts);
  parts.splice(4, 0, part(6, 'Conclusion', 'comments', 3));
  const preview = value(buildCoVisitProgram(meeting(parts, { meetingType: 'weekend' }), {}));
  const closing = preview.draft.sections.flatMap(section => section.parts).slice(-4);
  assert.deepEqual(closing.map(item => [item.title, item.durationSeconds / 60]), [
    ['Article title', 30], ['Conclusion', 3], ['CO Visit Talk', 30], ['Closing Song 42', 5],
  ]);
});

test('Weekend inserts a stable visit after Watchtower without changing the overall timed duration', () => {
  const draft = weekend();
  const original = structuredClone(draft);
  const first = value(buildCoVisitProgram(draft, {}));
  const second = value(buildCoVisitProgram(draft, {}));
  const parts = first.draft.sections[0]?.parts ?? [];
  assert.deepEqual(parts.map(item => item.title), [
    'Opening song and prayer', 'Public Talk', 'Song 40', 'Article title', 'CO Visit Talk', 'Closing Song 42',
  ]);
  assert.deepEqual(parts.map(item => item.durationSeconds / 60), [5, 30, 5, 30, 30, 5]);
  assert.equal(parts[4]?.id, first.visitPartId);
  assert.equal(first.visitPartId, second.visitPartId);
  assert.equal(new Set(parts.map(item => item.id)).size, parts.length);
  assert.deepEqual(draft, original);
});

test('Weekend uses the saved closing window when available', () => {
  const result = value(buildCoVisitProgram(weekend({ endLocalTime: '19:35' }), {}));
  const parts = result.draft.sections[0]?.parts ?? [];
  assert.equal(parts[3]?.durationSeconds, 20 * 60);
  assert.equal(parts.reduce((total, item) => total + item.durationSeconds, 0), 95 * 60);
  assert.equal(buildCoVisitProgram(weekend({ endLocalTime: '19:15' }), {}).ok, false);
});

test('rejects invalid visit options and ambiguous layouts without losing the normal agenda', () => {
  const study = part(1, 'Congregation Bible Study', 'study', 30);
  assert.equal(buildCoVisitProgram(meeting([]), {}).ok, false);
  assert.equal(buildCoVisitProgram(meeting([study, { ...study, id: '2'.repeat(32) }]), {}).ok, false);
  for (const number of [0, -1, 1000, 0.5, NaN]) {
    assert.equal(buildCoVisitProgram(weekend(), { closingSongNumber: number }).ok, false);
  }
  const unknownClosingSong = meeting([study, part(2, 'Closing music', 'song', 5)]);
  assert.equal(buildCoVisitProgram(unknownClosingSong, {}).ok, true);
  assert.equal(buildCoVisitProgram(unknownClosingSong, { closingSongNumber: 30 }).ok, false);
  const duplicateWeekendStudy = weekend({
    sections: [{ title: 'Agenda', parts: [part(1, 'First study', 'study', 60), part(2, 'Next study', 'study', 60)] }],
  });
  assert.equal(buildCoVisitProgram(duplicateWeekendStudy, {}).ok, false);
});

test('Timer loads a visit from the preview revision and can recover or reload it later', () => {
  let saved: SavedMeeting = { id: 'a'.repeat(32), revision: 1, updatedAt: 0, draft: weekend() };
  const meetings = createMeetingService({
    list: () => ({ ok: true, value: [] }),
    get: () => ({ ok: true, value: saved }),
    save: () => assert.fail('Opening a visit must not write to the meeting'),
  });
  const service = createTimerSessionService(meetings, {
    read: () => null,
    write: () => {},
    info: () => 'Memory',
  });
  const options = { closingSongNumber: 50 };
  const program = value(service.forMeeting(saved.id, options, 1));
  const timer = start(createProgramTimer(program), 1000, 10_000);
  const before = makeSessionCheckpoint(program, timer, 3000, 12_000);
  const recovered = parseSessionCheckpoint(JSON.parse(JSON.stringify(before)));
  const decision = resumeInterruptedSession(recovered, 13_000, 6000);
  assert.equal(decision.requiresRecovery, false);
  assert.equal(elapsed(decision.timer, 6000), 3000);
  assert.equal(recovered.program.parts[4]?.title, 'CO Visit Talk');
  assert.equal(recovered.program.parts[5]?.title, 'Closing Song 50');
  assert.deepEqual(recovered.program.coVisit, options);
  assert.throws(() => parseSessionCheckpoint({ ...before, program: { ...program, coVisit: { closingSongNumber: 0 } } }));

  saved = { ...saved, revision: 2 };
  assert.equal(service.forMeeting(saved.id, options, 1).ok, false);
  assert.equal(value(service.forMeeting(saved.id, recovered.program.coVisit)).parts[5]?.title, 'Closing Song 50');

  const standard = value(service.forMeeting(saved.id));
  assert.equal(standard.parts[4]?.title, 'Song 42');
  assert.equal(parseSessionCheckpoint(makeSessionCheckpoint(standard, createProgramTimer(standard), 0, 0)).program.coVisit, undefined);
});
