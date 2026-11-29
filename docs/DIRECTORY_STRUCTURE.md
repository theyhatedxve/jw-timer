# JW-Timer source layout and naming

Frontend and backend are folder groups inside the Android app.
Both run locally on the device. No backend server is introduced.

Phase 6 additions: `backend/domain/sync` owns wire validation and pure acceptance/queue rules; `backend/services/syncService.ts` orchestrates scoped use cases; main-database `syncRepository` owns atomic aggregate persistence; `syncSourceRepository` captures stable-ID draft content; `syncBackup` handles draft-only recovery. `backend/security/syncCryptoNative` and `backend/network/lanDiscoveryNative` adapt the Keystore and NSD module. `frontend/components/sync`, `useSync` and `SyncScreen` remain separate. Native sources live under `modules/device-identity/android`; only the generated root `/android/` directory is ignored.

## Structure

```text
src/
  frontend/
    components/
    screens/
    hooks/
    styles/
    navigation/
    context/

  backend/
    domain/
      meetings/
      profile/
      timer/
    services/
      diagnostics.types.ts
      meetingService.ts
      profileService.ts
    database/
      appDatabase.ts
      diagnostics/
      repositories/

  bootstrap/
    meetingDependencies.ts
    profileDependencies.ts

  constants/
    theme.ts
    strings/

  maps/
  utils/
```

## Responsibilities

- frontend/components: render UI and forward callbacks.
- frontend/screens: assemble views, hooks and dependencies.
- frontend/hooks: editing state, interaction flow and lifecycle.
- frontend/styles: static styles grouped by feature.
- frontend/navigation: typed routes, navigators and links.
- frontend/context: shared React projections and operations.
- backend/domain: pure types, validation and timer rules.
- backend/services: application operations and repository contracts.
- backend/database: SQLite initialization, migrations and adapters.
- bootstrap: connect services to concrete repositories.
- constants: shared tokens and interface text.
- maps: reserved reference category.
- utils: shared pure helpers when needed.

## Dependency rules

1. UI components receive data and callbacks.
2. Hooks invoke services rather than writing SQL.
3. Services depend on domain rules and repository contracts.
4. SQLite adapters implement repository contracts.
5. Domain modules import no React, Expo, navigation or SQLite.
6. Backend modules must not import frontend modules.
7. Bootstrap connects concrete implementations.
8. SQLite owns durable data; form drafts remain temporary state.

## Naming

- Screens: PascalCase + Screen.tsx.
- Components: PascalCase.tsx, optionally Form or View.
- Hooks: use + camelCase.ts.
- Services: camelCase + Service.ts.
- Repositories: camelCase + Repository.ts.
- Storage adapters: camelCase + Storage.ts.
- Types: camelCase.types.ts.
- Stylesheets: camelCase.styles.ts.
- Folders: lowercase.

## Preservation boundary

This grouping changes folder locations and import paths only.
It preserves styles, business logic, database filenames,
migration SQL, checksums, saved-data formats and timer rules.

Source backups are stored under .refactor-backups/.
They do not include the installed phone database.

Verification remains owner-run. Earlier checks do not
automatically verify this rearranged source.

This layout extends ADR 0003. Older folder diagrams are
historical; their business and privacy requirements still apply.

## In-app updates - version 0.0.3

- `backend/services/appUpdateService.ts`: stable-version and APK metadata policy, daily lookup limit.
- `backend/online/appReleaseSource.ts`: public GitHub release lookup.
- `backend/files/appUpdateDownloader.ts`: typed native download/install adapter.
- `frontend/context/AppUpdateContext.tsx`: reminder and download/install lifecycle.
- `frontend/components/settings/AppUpdateDialog.tsx`: themed progress, retry, and install controls.
- `modules/app-updater/android/`: streaming APK transport, verification, private FileProvider, Android install permission/handoff.
- `tests/appUpdate.test.ts`: release/source-policy regressions; Android install checks remain owner-run.

The local module is source, not generated build output. Keep it in version control
and EAS uploads while generated root Android build files remain excluded.

## Congregation meeting schedules

- `backend/domain/profile/profile.ts`: optional weekly schedule types and validation.
- `backend/domain/meetings/meetingSchedule.ts`: shared publication-week alignment and change policy.
- `backend/database/repositories/profileRepository.ts`: atomic profile/schedule transaction.
- `backend/database/repositories/meetingRepository.ts`: imported insert alignment and parent-only rescheduling.
- `frontend/components/profile/MeetingScheduleFields.tsx`: native day/time field controls.
- `modules/meeting-schedule-picker/android/`: Android weekday and time dialogs.
- `tests/meetingSchedule.test.ts`: compatibility, validation, alignment and preservation cases.

Keep the local native module in Git and EAS source uploads. Generated root Android
files remain excluded. Native/device and SQLite transaction checks are owner-run.
