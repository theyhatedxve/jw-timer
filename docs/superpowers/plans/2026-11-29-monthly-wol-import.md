# Current-Month WOL Import Implementation Plan
Status: owner approved scope; implementation authorized.
Goal: Import the selected meeting type for the current congregation-local month and retain programs offline.

## Design and constraints
Use existing website-only WOL parsing, duplicate detection and transactional meeting saves.
Determine month once per import in the congregation timezone. Include weeks whose configured
meeting weekday falls in that month. Without a configured weekday, use Monday for Midweek
and Sunday for Weekend. This fallback selects publication weeks only; it does not invent a saved start time.
Fetch weeks sequentially with existing bounded website requests. Save each successful week immediately.
Keep saved weeks, including existing PDF/local programs; never overwrite on retry.
Report imported, already-saved and unavailable weeks. Retry rechecks saved weeks and fetches missing ones.
Closing/leaving stops unfinished work; committed programs remain in SQLite across process restarts.
No background worker, cloud storage, schema change or PDF download is added.

## Tasks
- [x] Add explicit week selection and pure current-month week enumeration with timezone/ISO-year tests.
- [x] Extend existing weekly importer with a pinned week; compose a sequential monthly coordinator with partial success.
- [x] Wire monthly import into Meetings with configured weekday, counts and unavailable-week feedback.
- [ ] Owner runs typecheck, WOL/monthly suites, relaunch/offline, duplicates, cancellation and month-boundary checks.
Tests and builds remain owner-run. Static/source review cannot establish native persistence proof.


Implementation uses existing SQLite meeting saves; no schema/dependency changes.
Added monthlyWolImport.test.ts without running tests. Source review identified a
background cancellation gap; AppState cancellation and active-run guards were added.
Owner typecheck, test suite and force-stop/offline relaunch proof remain pending.

Final independent source gate: PASS. Static syntax parse: 8 changed TypeScript
files, zero diagnostics. Release remains pending owner-run tests and device proof.
