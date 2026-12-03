# Assignment Screen Implementation Plan

**Goal:** Open a working local assignment editor from Congregation Profile.

**Architecture:** React Navigation opens an Assignment screen. Presentation hooks
call a local assignment service; pure domain rules own eligibility and rotation.
SQLite owns durable publishers and dated schedules. Existing migrations and old
backup formats remain supported.

**Tech Stack:** Existing React Native, Expo, TypeScript, React Navigation and SQLite.

**Spec:** `docs/ASSIGNED_TASKS_FEATURE_PLAN.md`

## Current Slice

The owner requested beginning implementation with the Assignment screen, a Profile
entry button, and its backend architecture. This slice implements local publisher
management and assignments. Preview images, schedule file exchange, and received
schedules remain subsequent slices; the full feature is not declared complete.

## Constraints

- Preserve the established visual system and existing timer behavior.
- Six slots, including two distinct microphone servers.
- One publisher per meeting, across all slots.
- Cooldown uses calendar dates: fewer than seven days conflicts in either direction;
  exactly seven days is allowed, across Midweek and Weekend.
- Repeating a task is allowed; other tasks are recommended.
- Writes revalidate inside a transaction and preserve saved data on failure.
- Existing migrations and checksums are immutable.
- All tests, typecheck, builds and device checks are owner-run under project instructions.

## Tasks and Ownership

1. **UI Designer:** inspect the existing Profile and design tokens; document the
   Assignment layout, publisher picker, unavailable states and Profile entry.
2. **Backend Architect:** trace schema and backup/reset boundaries; implement the
   assignment domain, local persistence and service; prepare focused regression tests.
   Publish typed contracts to the frontend worker before integration.
3. **Frontend Developer:** implement Profile entry and stack route, dated meeting
   selection, six-slot editing, publisher management, save and failure states using
   established components and the backend contract.
4. **Root:** review integration and invariants, resolve findings, update relevant
   product documentation, and give exact owner-run verification commands.

## Review Focus

- Calendar boundaries, both editing orders, and a publisher already used in another slot.
- Unsaved edits when switching date/type or navigating back.
- Deactivated publishers, long names, empty lists and recoverable failures.
- Transaction rollback, concurrent stale edits, existing databases and backup restore.
- Android Back, keyboard handling, large text, light/dark themes and 48 dp controls.

## Owner Verification

Run `npm run typecheck` and focused assignment tests after changes are prepared.
Run backup-format, legacy-record and app-reset regression tests when persistence changes.
On device, open Profile, assign all six slots, restart, and verify persistence.
Check six-day rejection and seven-day acceptance across both meeting types.
Check publisher rename/deactivation and navigation with unsaved changes.

## Prepared Changes and Verification Status

- UI Designer delivered `docs/ASSIGNMENT_SCREEN_UI.md` and reviewed source states.
- Frontend Developer implemented the Profile entry and assignment/publisher screens.
- Backend Architect implemented domain rules, transactional persistence, migration 10,
  backup v3 and focused regression cases.
- Root coordinated integration, documentation and source review.
- `git diff --check` passed; tests, typecheck, builds and rendered checks were not run.

Owner commands from the repository root:

```powershell
npm run typecheck
npx tsx --test tests/assignments.test.ts tests/backupFormat.test.ts tests/legacyRecords.test.ts tests/appReset.test.ts
```

Also run the existing isolated Backup checks in the development app for real SQLite
migration, transactional rollback and backup restoration coverage. Back up current
device data before testing an update. New v3 archives require the updated app.

Status: local slice prepared; owner verification pending. Subsequent preview and
file-exchange work remains outside this slice.
