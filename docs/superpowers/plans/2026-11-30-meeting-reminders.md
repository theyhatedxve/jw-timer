# Meeting Reminders Implementation Plan

> Implementation: superpowers:executing-plans, inline. Owner runs tests/build/device checks; no Git or Graphify.

**Goal:** Opt-in local reminders at 09:00 and one hour before weekly congregation meetings.
**Architecture:** Pure timezone-aware reminder planning; SQLite preference; Expo Notifications adapter; one serialized application scheduler and lifecycle provider. Refresh on foreground/profile/import changes. Notification taps open the matching meeting week/type.
**Tech Stack:** Existing Temporal polyfill, SQLite, React Navigation; Expo-compatible expo-notifications.
**Spec:** Owner approved 09:00 plus one hour before, congregation timezone, skip morning when meeting starts at/before 09:00, local delivery and Settings switch.

- [x] Plan bounded future DATE notifications using congregation IANA zone; no past/duplicate slots.
- [x] Persist opt-in only after permission is granted. No automatic permission prompt.
- [x] Serialize queue refresh; reconcile only app-owned requests; refresh imports/profile/foreground.
- [x] Route validated notification payloads to the correct type/week. Preserve saved programs.
- [x] Cancel on disable/reset and expose permission/scheduling failures with retry.
- [ ] Owner install/typecheck/tests/new APK and device checks.

Delivery uses an eight-week rolling queue (at most 32 reminders); opening the app renews it. No network/backend, exact-alarm permission or background JS task is required. Notification wording is based on local programs at scheduling time; import changes refresh it while app runs. Android may delay notifications. No claim of indefinite scheduling without reopening the app.

Implementation/source review status: code applied; owner verification remains pending.
Ruling: owner-only verification and no-Git instructions override skill test/commit commands.

Final source review: Code Reviewer inspected the scheduler, native adapter, routing and reset. Two findings addressed: cancel stale slots before replacements; detect disabled Android reminder channels. Regression tests authored, not run.
