# ADR 0007: Restore local task assignments through Profile

Date: 2026-12-03
Status: Implementation in progress; owner verification pending.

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

The current implementation slice covers local publisher management, dated task
schedules, persistence, and conflict feedback. The approved full feature also
includes preview images and manual view-only schedule-file exchange. Those flows
remain separate subsequent work and must not be represented by placeholder actions.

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

## References

- [Agreed feature requirements](../ASSIGNED_TASKS_FEATURE_PLAN.md)
- [Assignment UI handoff](../ASSIGNMENT_SCREEN_UI.md)
- [Current implementation slice](../superpowers/plans/2026-12-03-assignment-screen.md)

## Verification

The owner runs typecheck, focused tests, builds, and device checks. Source review
and prepared tests do not establish runtime or migration success.
