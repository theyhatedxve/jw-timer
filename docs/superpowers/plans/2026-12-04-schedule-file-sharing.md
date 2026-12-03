# Schedule File Sharing Implementation Plan

**Goal:** Share one selected saved meeting as a versioned schedule file through
Android Share. File import and Received Schedules are subsequent work.

**Spec:** `docs/ASSIGNED_TASKS_FEATURE_PLAN.md`, Schedule File Sharing.

## Architecture

Use the existing local assignment save path and a new bounded schedule-file codec.
The file contains a format/version marker, stable schedule identity, numeric
revision, congregation name, meeting type/date and the six ordered task slots.
Each slot carries only its key and assigned display name or null. Do not export
the publisher directory, publisher IDs, timer progress, profile preferences or backup.

The existing random schedule ID distinguishes independently created schedules,
including meetings with identical dates and types. Restoring a backup preserves
that schedule lineage. The custom extension is `.jwtschedule`; content is UTF-8 JSON.

## Revision and Saved-State Rules

Each explicit share attempt saves the selected schedule, even if assignments are
unchanged. This reserves a newer source revision for the exported names and
congregation label; renaming a publisher must not produce different content at an
already shared revision. Failed or cancelled shares may leave revision gaps.

The editor updates its baseline after that save. File or chooser failure leaves
the saved assignments intact and offers retry. Do not silently export unsaved
edits, overwrite a newer saved revision, or change the selected meeting while
the export is being prepared. Opening the chooser is not proof of delivery.

## Transport and Compatibility

Reuse the native module's restricted FileProvider and retained shared-cache
subtree. Refactor the common chooser pipeline if needed rather than duplicating
PNG transport. Validate the file extension/name and bounded serialized payload
before writing. Use JSON MIME for the schedule file and retain PNG behavior.

Recipient apps receive read access only to the selected file. Keep share files
available after returning to the editor; use existing expiry/reset cleanup.
Do not introduce dependencies or change the database schema or backup format.
A native rebuild is required for the additional module method.

## Ownership

1. Backend Architect: codec, export service, native adapter/transport and focused tests.
2. Frontend Developer: existing editor action, save baseline, busy/error feedback,
   guards and strings, preserving all current UI refinements.
3. Root: integration review, documentation, test-script update and owner handoff.

## Acceptance and Owner Checks

- Correct selected meeting, all six keys and explicit nulls for empty slots.
- Stable identity across repeated exports; strictly newer export revision.
- Renames appear in a newer exported file.
- No directory, local publisher IDs or unrelated app records in the file.
- Invalid/oversized content fails before sharing; Unicode names round-trip.
- Save conflict prevents export; native failures preserve the saved editor state.
- Repeated taps, cancellation and Android Back do not corrupt the editor.
- PNG sharing remains unchanged, and recipients can still read retained files.

Prepare focused codec/service tests. Tests, typecheck, builds and device checks
remain owner-run under project instructions. Source inspection and whitespace
checks are not runtime proof.

## Prepared Changes and Verification

- Backend Architect implemented codec/service/bootstrap, a capability-checked native
  adapter, and shared native PNG/JSON transport. No new storage or migration.
- Frontend Developer added the editor action, persisted baseline updates, operation
  guards and recoverable feedback, preserving current UI refinements.
- Root and Code Reviewer inspected source and tests. No remaining actionable
  correctness finding was identified. `git diff --check` passed.
- Tests, typecheck, native compilation and device sharing were not run.

Owner commands from the repository root:

```powershell
npm.cmd run typecheck
npx.cmd tsx --test tests/scheduleFile.test.ts tests/assignments.test.ts tests/assignmentImage.test.ts
npm.cmd run android
```

Rebuild again even if image export was previously rebuilt: schedule sharing adds
a native method. An older binary reports that a rebuild is required.

On device, open Profile > Assigned tasks. Share a saved meeting, then modify an
assignment and use Save and share schedule file. Check the received `.jwtschedule`
file in a text viewer: correct date/type, all six names/nulls, stable schedule ID
and newer revision. Repeat after renaming a publisher; verify the name and revision.
Cancel the chooser, reopen the editor, and retry without losing saved data. Check
Share Image still produces PNG and that each received attachment remains readable.

Status: export slice prepared; owner verification pending. Import UI and revision
replacement are not implemented in this slice; the codec defines the future import
boundary. See `docs/SCHEDULE_FILE_FORMAT.md`.
