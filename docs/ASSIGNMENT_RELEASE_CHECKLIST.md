# Assigned Tasks Release Checklist

Date: 2026-12-04
Status: Feature source prepared; owner reported completing previous checks.
Signed release verification and publication are not recorded as complete.

## Evidence and Scope

The owner reported completion after the received-schedules verification handoff.
Command output and individual device results were not supplied or independently
inspected. Earlier source reviews and `git diff --check` found no remaining
actionable source issues. Do not repeat unchanged checks solely for this document.

All agreed feature flows have source implementations:

- Profile entry, six dated meeting slots and publisher management.
- Seven-calendar-day cooldown and optional task-rotation recommendations.
- Preview, Save Image and Share Image using the same complete PNG.
- Versioned `.jwtschedule` export for the selected meeting.
- Profile-independent import, review, view-only received details and deletion.
- Duplicate/older/conflict rejection and confirmed newer-revision replacement.
- Backup/restore and reset integration with independent received storage.

See [requirements](ASSIGNED_TASKS_FEATURE_PLAN.md),
[file format](SCHEDULE_FILE_FORMAT.md), and
[received-schedule checks](superpowers/plans/2026-12-04-received-schedules.md).

## Remaining Release Work

- [x] Prepared the next release as `0.0.7`, Android code `7`, in `app.config.ts`,
      `package.json` and `android/app/build.gradle`.
- [x] Aligned the package-lock root/package versions and added the `0.0.7` in-app
      What's New entry. Prior release notes remain intact.
- [ ] Review and include the new module, migration, services, screens, tests and
      documentation. Several required files are currently untracked; a build from
      an incomplete commit or archive will omit parts of the feature.
- [ ] Build a signed release APK with the existing package and permanent signing
      identity. Follow [Android release builds](ANDROID_RELEASE_BUILDS.md).
- [ ] Test an update over the previous signed release with a pre-update backup.
      Confirm existing programs, profile, preferences and timer behavior survive.
- [ ] On the signed APK, check the complete sender/recipient file flow, PNG save/
      share, restart persistence and backup/restore/reset. Development-app checks
      do not establish release-APK behavior.
- [ ] Record APK version, version code, SHA-256 and upgrade/device results.
- [ ] Review the APK and release notes before publishing a GitHub Release.

Version metadata and What's New are prepared locally. No signing identity was
changed. No APK was built, installed, uploaded or published by the agent.

## Compatibility to Include in Release Notes

The database adds migrations 10 and 11 without modifying earlier migration text.
Backup v4 includes owned and received assignments. This version restores supported
v1/v2/v3 backups; older archives contain no received records, so restoring them
clears the received list. Older app versions cannot read v4 backups or schema 11.
An automatic database downgrade is not provided.

The APK must contain `modules/assignment-image`, including its restricted provider
and native schedule-sharing method. JavaScript refresh alone cannot add it to an
older binary. Received-file import itself uses existing native dependencies.

## Draft Release Notes

### Added

- Assign publishers to two microphone-server positions, Timer, Adjuster, Laptop
  Operator and Amplifier/Sounds Operator for each Midweek or Weekend meeting.
- Add, rename or deactivate publishers, with a seven-day cooldown and task-rotation
  recommendations.
- Preview complete meeting assignments, save them as PNG, or share an image.
- Share a schedule file and import view-only received copies on another phone.
- Review incoming updates before replacement; safely handle duplicate, older and
  conflicting files, and delete received copies locally.
- Include assignment and received-schedule records in encrypted local backups.

### Usage

Manage tasks in Congregation profile > Assigned tasks. Recipients save an attachment
to Files, then open Settings > Received schedules > Import schedule file. Sharing
is manual; changed assignments require sending and importing a newer file.
