# Received Schedules Implementation Plan

**Goal:** Import shared schedule files into an independent, view-only local list.

**Spec:** `docs/ASSIGNED_TASKS_FEATURE_PLAN.md` and `docs/SCHEDULE_FILE_FORMAT.md`.

## Architecture

Reuse the version-1 schedule codec and existing Expo document picker/filesystem.
Check the copied file size before reading, decode UTF-8 strictly, validate the
complete payload and remove the private temporary copy after every outcome.
No native-module or dependency addition is needed.

Add an independent received-schedule table through migration 11, preserving
all earlier migrations. Store canonical validated content, receipt time and an
opaque receipt token. Source schedule identity matches revisions; receipt tokens
guard confirmation against deletion/reimport or other changes during review.

Received names are display strings only. Importing never creates publishers,
changes local schedules or contributes to the seven-day assignment cooldown.

## Import and Revision Policy

- New identity: show the complete incoming schedule, then confirm import.
- Identical content and revision: report already imported without writing.
- Older revision: reject without modifying the current copy.
- Same revision, different content: reject as a conflict.
- Newer revision: show complete current and incoming schedules, then confirm
  replacement of that received copy only.
- At commit, validate again and check the expected receipt token in a transaction.
  A changed baseline requires fresh review.

Only received copies can be deleted through this feature, with explicit
confirmation and a stale-record guard. External attachments and backups remain.

## UI and Entry Points

Settings > Received schedules is available without congregation setup.
Assigned tasks also links to the list. The list offers Import schedule file;
details show congregation, type, date, revision and all six roles as text.
Empty slots say Not assigned. Display View only; provide no assignment-edit action.
The file is an unsigned snapshot, not proof of sender identity.

Use existing themes, typography and controls. Review full schedules stacked on
compact screens. Keep draft review readable on errors, disable duplicate actions,
handle picker cancellation neutrally, and guard leaving an active import.

## Backup and Recovery

Backup v4 adds received records while preserving v1/v2/v3 restore support.
Restore older archives with an empty received list; clear existing received data
inside the same transaction. New archives retain owned and received schedules
independently. Include received data in restore tokens and summary feedback.
App reset already removes the whole database.

The previous app cannot read schema 11 or v4 backups. Keep a pre-update backup
for owner upgrade/recovery checks; no automatic database downgrade is provided.
Migration 11 is additive and applied through the existing transactional runner.

## Ownership

1. UI Designer: handoff and read-only source UI review.
2. Backend Architect: import/service/repository, migration, backup and prepared tests.
3. Frontend Developer: Settings/Assignment entries, received list/detail/review,
   strings, navigation and operation guards.
4. Root: integration review, backup summary UI if needed, docs and test scripts.

## Owner Verification

The owner runs tests, typecheck, native diagnostics and device checks. Prepare
focused tests for new/duplicate/older/conflict/newer imports, stale preview/delete,
invalid UTF-8, file cancellation/size and rollback without touching owned records.
Extend isolated backup diagnostics for schema 10 to 11 preservation, v4 round-trip,
and v1/v2/v3 restore clearing received copies.

On device, import an attachment saved to Files. Check access without profile,
review/cancel/import, all six detail rows, revision replacement, restart persistence,
delete/cancel, backups/reset, both themes, large text and Android Back.

## Prepared Changes and Verification

- UI Designer extended the handoff and inspected the received screens by source.
- Frontend Developer added profile-independent Settings access, the Assignment
  link, received list/detail, full import/update review and recoverable feedback.
- Backend Architect added migration 11, receipt-token persistence, strict file
  reading, preview/commit orchestration, backup v4 and regression cases.
- Root added received counts to backup preview and updated docs/test scripts.
- Code review found no remaining actionable source issue. Prepared diagnostics
  now use a nonempty owned schedule for isolation/restore assertions and check
  stale receipts after same-revision deletion/reimport.
- `git diff --check` passed. Tests, typecheck, migration execution, rendered checks
  and device imports were not run.

Owner commands from the repository root:

```powershell
npm.cmd run typecheck
npm.cmd test
```

Restart/reload the app fully so the database runner applies migration 11. This
slice adds no native code and does not require another native rebuild.

Use the development app's **Backup recovery checks** for isolated real-SQLite
migration, rollback and backup tests. Keep a pre-update backup. New v4 archives
require the updated app, while v1/v2/v3 remain restorable by this version.

On the recipient phone, save the shared attachment to Files, then open Settings >
Received schedules > Import schedule file. Review and confirm. Check every role,
duplicate/older/conflicting files, full newer-revision comparison, cancel/retry,
delete/reimport, restart persistence, backup/restore/reset and source-data isolation.

Status: received-schedule slice prepared; owner verification pending. The agreed
feature flows now have source implementations, without a release-readiness claim.
