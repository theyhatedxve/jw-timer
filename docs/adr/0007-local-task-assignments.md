# ADR 0007: Restore local task assignments through Profile

Date: 2026-12-03
Status: Source implementation prepared; owner verification pending.

## Decision

Restore a focused local task-assignment editor opened from Congregation Profile.
Do not add a bottom tab or restore LAN sharing, device identities, pairing,
permissions, or the former publishing-leader model.

Each dated Midweek or Weekend meeting has six slots: two microphone servers,
Timer, Adjuster, Laptop Operator, and Amplifier/Sounds Operator. A publisher may
hold one slot per meeting. Assignments less than seven calendar days apart
conflict across both meeting types. Exactly seven days is allowed. Recommend
a different task from the previous assignment without requiring it.

## Boundaries

The initial implementation slice covered local publisher management, dated task
schedules, persistence, and conflict feedback. Subsequent slices added preview
images, manual schedule-file export and view-only received-file import. No cloud
service, LAN sync or device-pairing feature was restored. Runtime verification
remains owner-run.

Assignments are independent of timed meeting parts. Running timer behavior remains
unchanged. Local assignment schedules must not depend on importing a timer program.

## Compatibility

This decision supersedes only the assignment/publisher retirement portion of
[ADR 0006](0006-retire-assignments-and-device-sharing.md). Device-sharing retirement
remains in force. Preserve migration history and supported backup restoration.
Extend the current SQLite and encrypted-backup path rather than replacing it.

The forward path applies additive migration 10 inside the existing migration
transaction. New exports use backup format v3; the new app accepts older v1/v2
archives, clearing new schedule records when restoring an archive without them.
The old v0.0.6 app cannot read schema 10 or v3 backups. Retain a pre-update backup
for recovery testing; automatic database downgrade is not provided. Keep device
rollout pending until upgrade, failed-write rollback and restore checks pass.

The received-schedule slice adds migration 11 and backup format v4. Its table is
independent of local publishers and assignments. Backup v4 retains both stores;
v1/v2/v3 restore clears received records. Receipt tokens prevent stale update or
delete confirmations, including deletion/reimport of the same source revision.
This JavaScript/SQLite slice requires a full app reload, with no native addition.
See the [received-schedule plan](../superpowers/plans/2026-12-04-received-schedules.md).

## References

- [Agreed feature requirements](../ASSIGNED_TASKS_FEATURE_PLAN.md)
- [Assignment UI handoff](../ASSIGNMENT_SCREEN_UI.md)
- [Current implementation slice](../superpowers/plans/2026-12-03-assignment-screen.md)

## Verification

The owner runs typecheck, focused tests, builds, and device checks. Source review
and prepared tests do not establish runtime or migration success.
