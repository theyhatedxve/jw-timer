# Assigned Tasks Feature Plan

Date: 2026-12-03
Status: All planned flows implemented in source; owner reported completing stage checks. Release verification remains pending.

## Purpose

Manage meeting task assignments locally on one phone. Share a schedule file
that recipients import into JW Timer as a view-only copy. Provide a preview
that users can screenshot, save as an image, or share through a messenger app.

## Scope

- Assign tasks separately for each dated Midweek and Weekend meeting.
- Maintain a local publisher list.
- Enforce a seven-day assignment cooldown across both meeting types.
- Recommend task rotation without requiring it.
- Preview, save, and share the selected meeting's complete assignment list.
- Export and import view-only schedule files manually.
- Include new records in encrypted local backups and app reset handling.

No cloud service, accounts, Wi-Fi pairing, or automatic device synchronization
is included. Recipients receive updates only when a new file is shared and imported.

## Assignment Screen

The user selects Midweek or Weekend and the meeting date. Each dated meeting
keeps its own assignments. The screen provides these six slots:

1. Microphone Server 1
2. Microphone Server 2
3. Timer
4. Adjuster
5. Laptop Operator
6. Amplifier/Sounds Operator

Users can assign, replace, or clear a publisher in each slot. Both microphone
server slots must use different publishers. Empty slots remain valid and display
as **Not assigned** in previews and received schedules.

## Publisher Management

- Add publishers by name.
- Rename publishers.
- Deactivate publishers to prevent new assignments while preserving history.
- Store assignments against stable publisher identities rather than names.

## Assignment Rules

### One task per meeting

A publisher may occupy only one slot in a meeting, including either microphone
server slot.

### Seven-day cooldown

A publisher cannot receive any task less than seven calendar days from another
assigned meeting. This applies across all tasks and both meeting types.

For example, someone assigned on Wednesday becomes eligible again the following
Wednesday. Use meeting dates in the congregation's configured time zone, not
editing timestamps or elapsed hours.

When assigning, replacing, or changing a meeting date, check other assignments
both before and after the target meeting date. Exactly seven days apart is allowed.
Exclude the assignment being edited from its own conflict check.

Removing an assignment removes that assignment's cooldown restriction. Other
assignments can still make the publisher unavailable. Show unavailable publishers
with a reason and their next eligible date based on the saved schedule.

### Task rotation recommendation

After the cooldown, publishers may repeat their previous task. Recommend eligible
publishers whose most recent task before the selected meeting differs from the
selected task. Both microphone server slots count as the same task for this
recommendation. Recommendations never override cooldown restrictions.

## Preview and Image Export

After saving assignments, the user can open **Preview** for the selected meeting.
The preview includes:

- Congregation name.
- Meeting type: Midweek or Weekend.
- Meeting date.
- All six task slots with assigned publisher names or **Not assigned**.

Keep action buttons outside the schedule area so screenshots remain clean.

- **Save Image:** save the complete schedule as PNG through the appropriate
  Android save flow, handling permission requests or cancellation as needed.
- **Share Image:** generate the same complete PNG and open Android Share so
  the user can choose Messenger or another installed app.

Image export must include the complete schedule even when the on-screen preview
needs scrolling. PNG sharing is separate from the importable schedule file.

## Schedule File Sharing

**Share Schedule File** exports only the selected dated meeting's assignment
schedule through Android Share. Include its meeting type, date, congregation
name, all six slots, assigned names, stable schedule identity, and revision.

Use a versioned file format. Share the information required to display the
schedule, rather than the owner's entire publisher list, database, or backup.

### Received schedules

- Recipients import files into a separate **Received Schedules** area.
- Received copies are view-only; recipients cannot edit assignments.
- Recipients may delete their received copies.
- Imported copies do not modify local meetings, publishers, or assignment history.
- A duplicate revision is skipped.
- An older revision cannot replace a newer copy.
- A newer revision replaces the matching received schedule after confirmation.
- Schedule identity must distinguish independent owners and meetings, including
  meetings with the same date and type.

Validate file structure, supported format version, identities, revisions, dates,
and assignment contents before saving. Malformed or unsupported files must leave
existing data unchanged. Treat imported names as display data, not local publisher
identities. A received file is a snapshot, not proof of the sender's identity.

## Existing Installation Compatibility

Assignment and publisher screens were previously retired under ADR 0006.
This plan restores a narrower feature without restoring device sharing or LAN sync.
ADR 0006 remains a historical record until implementation reconciles current docs.

Existing publisher and assignment tables remain for database and backup compatibility.
Inspect their current constraints before choosing reuse or a new migration. In
particular, the retained technical-duty model does not already represent this
complete six-slot requirement.

Preserve applied migrations, checksums, existing data, and supported backups.
Do not assume retained compatibility code is a complete assignment implementation.
Integrate new owned and received records into backup, restore, and reset behavior.

## Acceptance Conditions

1. Users can manage publishers and save separate Midweek and Weekend assignments.
2. Each meeting exposes all six slots and requires different microphone servers.
3. Duplicate publisher assignments within a meeting are blocked.
4. Assignments six calendar days apart are blocked; seven days apart are allowed.
5. Cooldown checks work across meeting types and in either editing order.
6. Replacing, clearing, or moving assignments recalculates conflicts correctly.
7. Repeating a task remains allowed after cooldown, with other tasks recommended.
8. Preview, saved PNG, shared PNG, and schedule file agree on the selected meeting.
9. Exported images contain all slots without action buttons or clipped content.
10. Recipients can import, view, update, and delete received schedules without
    editing assignments or altering their own meeting and publisher records.
11. Duplicate, stale, malformed, and unsupported imports are handled safely.
12. Existing installations and supported backups remain compatible; new records
    survive backup and restore and are removed by app reset.

## Implementation Status

The first local slice adds a Profile entry, dated Assignment screen, publisher
management, cooldown validation and optional task-rotation recommendations.
Migration 10 adds task schedules without modifying applied migrations. Backup
format v3 includes them, while v1/v2 restore remains supported. No new dependency
or release metadata change is required for this slice.

The second slice adds Preview, Save Image and Share Image for the selected saved
meeting. Save and preview first persists pending edits. A local Android module
measures all six rows into a full PNG, shown identically in the preview and export.
Save uses Android's document picker; Share uses a narrowly scoped content URI and
retained share copy. A native rebuild is required; no database migration or new
npm dependency is introduced. See the [image preview implementation plan](superpowers/plans/2026-12-04-assignment-image-preview.md).

The third slice adds Share schedule file from the Assignment screen, using
`.jwtschedule` UTF-8 JSON for the selected saved meeting only. Each share attempt
saves a new revision so publisher/profile renames can be shared as newer content.
The existing native scoped-file transport handles JSON and PNG without changing
the schema, backup format or dependencies. A native rebuild is required for the
new share method. See [file format](SCHEDULE_FILE_FORMAT.md) and
[export implementation plan](superpowers/plans/2026-12-04-schedule-file-sharing.md).

The fourth slice adds Settings > Received schedules, available without profile
setup, and a secondary Assignment screen entry. Imports use the existing file
picker and strict version-1 codec, with full review before writing. Received copies
are view-only, stored independently, and deletable with confirmation. Duplicate
files are skipped; older or equal-revision conflicting files are rejected. Newer
revisions require full current/incoming review and confirmed replacement. Receipt
tokens guard stale confirmation/delete operations inside transactions.

Migration 11 adds received storage without changing applied migrations. Backup v4
includes received copies, while v1/v2/v3 restores clear them. Import creates no
publishers, local assignments or cooldown entries. This slice requires no native
module or dependency addition. See the
[received implementation plan](superpowers/plans/2026-12-04-received-schedules.md).

The agreed flows now have source implementations. The owner reported completing
the previous verification handoff; individual command/device results were not
independently inspected. Signed release-APK readiness remains unverified. See the
[release checklist and draft notes](ASSIGNMENT_RELEASE_CHECKLIST.md), the
[implementation plan](superpowers/plans/2026-12-03-assignment-screen.md) and
[UI handoff](ASSIGNMENT_SCREEN_UI.md). Tests, typecheck, build and rendered device
verification remain owner-run; prepared source is not runtime proof.
