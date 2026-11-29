import assert from 'node:assert/strict';
import test from 'node:test';
import { currentWolWeek, wolWorkbookIssueUrl, readWolWorkbookIssueWeeks } from '../src/backend/domain/imports/wolProgram';
const request = { language: 'en' as const, timezone: 'Asia/Manila', meetingType: 'midweek' as const };
const week = currentWolWeek(request, Date.parse('2026-11-25T12:00:00Z'));
const titles = ['November 2-8', 'November 9-15', 'November 16-22', 'November 23-29',
 'November 30\u2013December 6', 'December 7-13', 'December 14-20', 'December 21-27', 'December 28, 2026\u2013January 3, 2027'];
const contents = '<a href="/en/wol/d/r1/lp-e/202026400">Our Christian Life and Ministry - Meeting Workbook, November-December 2026</a>' + titles.map((title,index) => '<a href="/en/wol/d/r1/lp-e/' + (202026401+index) + '">' + title + '</a>').join('\n');
test('verified workbook contents include every issue week across month/year boundaries', () => {
 const weeks = readWolWorkbookIssueWeeks(contents, request, week);
 assert.equal(weeks.length,9);
 assert.equal(weeks[0]?.monday,'2026-11-02');
 assert.equal(weeks[4]?.monday,'2026-11-30');
 assert.equal(weeks[8]?.monday,'2026-12-28');
});
test('issue discovery uses only the same-language WOL breadcrumb', () => {
 const path='/en/wol/library/r1/lp-e/all-publications/meeting-workbooks/2026/november';
 assert.equal(wolWorkbookIssueUrl('<a href="'+path+'">mwb26 November pp. 6-7</a>',request),'https://wol.jw.org'+path);
 assert.throws(()=>wolWorkbookIssueUrl('<a href="https://evil.invalid">mwb26 November</a>',request));
 assert.throws(()=>wolWorkbookIssueUrl('<a href="/war/wol/library/r110/lp-sa/example">mwb26</a>',request));
});
test('incomplete or unrelated contents fail instead of reporting the issue complete', () => {
 assert.throws(()=>readWolWorkbookIssueWeeks(contents.replace(/<a[^>]*>November 16-22<\/a>/,''),request,week));
 assert.throws(()=>readWolWorkbookIssueWeeks('',request,week));
});

test('Midweek imports verified issue weeks beyond current month; Weekend keeps monthly selection', async () => {
  const { createMonthlyWolImporter } = await import('../src/backend/services/onlineWorkbookImport');
  const { wolWeekForDate } = await import('../src/backend/domain/imports/wolProgram');
  let discoveries = 0; const seen: string[] = [];
  const importer = createMonthlyWolImporter(async (_request, _signal, selected) => {
    assert.ok(selected); seen.push(selected.monday);
    return { ok: true, value: { monday: selected.monday, imported: true } };
  }, () => Date.parse('2026-11-25T12:00:00Z'), async () => {
    discoveries++; return ['2026-11-23','2026-11-30','2026-12-07'].map(date => wolWeekForDate(request,date));
  });
  const midweek = await importer(request,new AbortController().signal);
  assert.ok(midweek.ok && midweek.value);
  assert.equal(midweek.value.scope,'workbook');
  assert.equal(midweek.value.imported,3);
  assert.ok(seen.includes('2026-12-07'));
  seen.length=0;
  const weekend = await importer({...request,meetingType:'weekend'},new AbortController().signal);
  assert.ok(weekend.ok && weekend.value);
  assert.equal(weekend.value.scope,'month');
  assert.equal(discoveries,1);
});

test('missing or malformed issue edges and conflicting explicit years are rejected', () => {
 for (const title of [titles[0], titles[8]]) {
  assert.ok(title);
  assert.throws(() => readWolWorkbookIssueWeeks(contents.replace(title, 'November bad-date'), request, week));
 }
 assert.throws(() => readWolWorkbookIssueWeeks(contents.replace('November 2-8','Supplementary article'),request,week));
 assert.throws(() => readWolWorkbookIssueWeeks(contents.replace('December 28, 2026','December 28, 2027'),request,week));
});

test('Waray contents cover the same whole issue', () => {
 const war = contents.replaceAll('/en/wol/d/r1/lp-e/', '/war/wol/d/r110/lp-sa/').replaceAll('November','Nobyembre').replaceAll('December','Disyembre').replaceAll('January','Enero');
 assert.equal(readWolWorkbookIssueWeeks(war,{...request,language:'war'},week).length,9);
});
