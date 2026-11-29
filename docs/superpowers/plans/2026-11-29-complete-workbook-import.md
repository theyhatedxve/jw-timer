# Complete Current Workbook Import

Status: owner-approved revision; source implementation and independent source review PASS.

Midweek imports every agenda week in the complete issue containing the current
congregation-local week. Discover its article through the existing WOL meetings
index, follow the same-language workbook breadcrumb, and validate the issue cover
period against all dated contents entries. Use explicit ISO weeks, not guessed
two-month buckets. Include cross-month/year entries; reject malformed dates,
conflicting explicit years, missing edge weeks and internal gaps.

Existing per-week validation/SQLite saves/duplicate checks/cancellation remain.
Completed imports remain offline after closing; retry only missing weeks. Weekend
keeps the approved current-month flow. No PDF downloads, background workers,
schema changes or signing/version changes. Native metadata remains 0.0.4/code4.

Public English and Waray November-December2026 issue indexes were inspected; each
lists nine agenda weeks Nov2..Dec28 including Nov30-Dec6. This source inspection
is not proof of the app's live import execution. Static syntax passed for7changed
TS files. Owner tests and device/persistence checks remain pending.

Owner commands:
~~~powershell
npm.cmd run typecheck
npx.cmd --no-install tsx --test tests/wolProgram.test.ts tests/monthlyWolImport.test.ts tests/wolWorkbookIssue.test.ts
~~~

Verify English/Waray issue import, Nov30-Dec6 availability, duplicate preservation,
partial retry, background cancellation and offline relaunch before building.


Owner verification: typecheck passed;16/18 focused tests passed. Both failing
issue tests exposed an incorrect document-ID year assumption. Fixed calendar-year
resolution to use the issue cover period and entry month; IDs remain opaque.
Explicit conflicting years still reject. Static syntax passed; owner rerun pending.
