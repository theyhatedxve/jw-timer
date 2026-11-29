import assert from 'node:assert/strict';
import test from 'node:test';
import { currentWolMonthWeeks, wolWeekForDate, type WolProgramRequest } from '../src/backend/domain/imports/wolProgram';
import { createMonthlyWolImporter } from '../src/backend/services/onlineWorkbookImport';

const request: WolProgramRequest = { language: 'en', timezone: 'Asia/Manila', meetingType: 'midweek', meetingDay: 3 };
const now = Date.parse('2026-11-15T12:00:00Z');

test('month weeks follow congregation meeting day, including previous-month Mondays', () => {
  assert.deepEqual(currentWolMonthWeeks(request, now).map(w => w.monday), ['2026-11-02', '2026-11-09', '2026-11-16', '2026-11-23']);
  assert.deepEqual(currentWolMonthWeeks({ ...request, meetingType: 'weekend', meetingDay: 7 }, now).map(w => w.monday),
    ['2026-10-26', '2026-11-02', '2026-11-09', '2026-11-16', '2026-11-23']);
  assert.ok(wolWeekForDate(request, '2027-01-01').url.endsWith('/2026/53'));
});

test('month is derived in the congregation timezone with explicit fallback weekdays', () => {
  const boundary = Date.parse('2026-11-30T16:30:00Z');
  assert.equal(currentWolMonthWeeks(request, boundary)[0]?.monday, '2026-11-30');
  assert.equal(currentWolMonthWeeks({ ...request, timezone: 'America/Los_Angeles' }, boundary)[0]?.monday, '2026-11-02');
  assert.deepEqual(currentWolMonthWeeks({ ...request, meetingDay: undefined }, now).map(w => w.monday),
    ['2026-11-02', '2026-11-09', '2026-11-16', '2026-11-23', '2026-11-30']);
});

test('monthly partial saves survive retry and only missing weeks require import', async () => {
  const saved = new Set<string>(); let fail = true;
  const importer = createMonthlyWolImporter(async (_request, _signal, week) => {
    assert.ok(week);
    if (saved.has(week.monday)) return { ok: true, value: { monday: week.monday, imported: false } };
    if (week.monday === '2026-11-09' && fail) return { ok: false, error: { field: 'wol', message: 'Unavailable' } };
    saved.add(week.monday);
    return { ok: true, value: { monday: week.monday, imported: true } };
  }, () => now);
  const first = await importer(request, new AbortController().signal);
  assert.ok(first.ok && first.value);
  assert.equal(first.value.imported, 3); assert.equal(first.value.unavailable.length, 1);
  fail = false;
  const retry = await importer(request, new AbortController().signal);
  assert.ok(retry.ok && retry.value);
  assert.equal(retry.value.imported, 1); assert.equal(retry.value.alreadySaved, 3);
  assert.equal(saved.size, 4);
});

test('cancellation retains completed weeks and stops scheduling more requests', async () => {
  const controller = new AbortController(); let calls = 0;
  const importer = createMonthlyWolImporter(async (_request, _signal, week) => {
    assert.ok(week); calls++;
    if (calls === 2) { controller.abort(); return { ok: true, value: null }; }
    return { ok: true, value: { monday: week.monday, imported: true } };
  }, () => now);
  const result = await importer(request, controller.signal);
  assert.ok(result.ok && result.value);
  assert.equal(result.value.imported, 1); assert.equal(result.value.cancelled, true); assert.equal(calls, 2);
});
