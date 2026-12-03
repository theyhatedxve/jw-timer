# Android release builds

EAS cloud builds and local Gradle builds are both supported. Neither requires a Play Store listing. The installed app works offline; EAS is a developer build service, not an app backend. Cloud builds upload source and signing material to Expo.

## Release identity

The app display name is **JW Timer**, replacing **JW Timer Prototype**. The Android package, Expo project linkage, URL scheme, and permanent signing identity are retained.

Keep the Android package `com.jwtimer.feasibility` and the existing permanent signing key. Do not let EAS generate a replacement key: it would prevent updates over existing installs.

The prepared source metadata is version 0.0.7 with Android version code 7. EAS reads versions from `app.config.ts`; automatic version increments are disabled. Future releases need a higher version code. Keep the generated local `android/app/build.gradle` version aligned. The assignment release is tracked in [the release checklist](ASSIGNMENT_RELEASE_CHECKLIST.md); signed APK verification and publication remain pending.

## 1. Link the Expo project

Run from the active source checkout:

```powershell
cd "D:\App-Project-to-build\JW-Timer"
npx.cmd eas-cli@latest login
npx.cmd eas-cli@latest init
```

Use your Expo account and create or link the intended project. If the CLI cannot edit the dynamic `app.config.ts`, follow its instructions to add the real `extra.eas.projectId` UUID to the config object. Never substitute a guessed ID. Copy the linked app config to the short-path build folder too.

The project is linked as [@devdb01/jw-timer-phase-0](https://expo.dev/accounts/devdb01/projects/jw-timer-phase-0). Its ID, stored in `app.config.ts` under `extra.eas.projectId`, is `4f071d91-2a8c-4feb-9faf-e3c25588a7a4`.

For the existing linked checkout, verify the project instead of creating another:

```powershell
npx.cmd eas-cli@latest project:info
```

## 2. Prepare private signing credentials

The `production-apk` profile uses `credentialsSource: "local"`. The existing keystore remains outside the repository:

`C:\Users\chrst\JWTimer-Signing\jwtimer-release.jks`

Run these commands in the project root. They prompt without echoing passwords and create a private, ignored `credentials.json`. This file contains plaintext passwords: do not share it, commit it, or paste it in chat. It is not needed for local Gradle builds.

```powershell
$keystorePath = 'C:\Users\chrst\JWTimer-Signing\jwtimer-release.jks'
if (-not (Test-Path -LiteralPath $keystorePath -PathType Leaf)) {
    throw 'Existing release keystore was not found. Do not generate a replacement.'
}
if (Test-Path -LiteralPath '.\credentials.json') {
    throw 'credentials.json already exists. Keep or review the existing private file.'
}
$storeSecret = Read-Host 'Existing keystore password' -AsSecureString
$keySecret = Read-Host 'Existing key password (enter the same password if shared)' -AsSecureString
try {
    $signingCredentials = @{
        android = @{
            keystore = @{
                keystorePath = $keystorePath
                keystorePassword = [System.Net.NetworkCredential]::new('', $storeSecret).Password
                keyAlias = 'jwtimer'
                keyPassword = [System.Net.NetworkCredential]::new('', $keySecret).Password
            }
        }
    }
    $credentialsPath = Join-Path (Get-Location).Path 'credentials.json'
    [System.IO.File]::WriteAllText(
        $credentialsPath,
        ($signingCredentials | ConvertTo-Json -Depth 4),
        [System.Text.UTF8Encoding]::new($false)
    )
} finally {
    Remove-Variable signingCredentials -ErrorAction SilentlyContinue
    $storeSecret.Dispose()
    $keySecret.Dispose()
}
```

EAS uploads locally managed credentials for the build job and disposes of them after the build. Keep your own secure backup of the permanent key and its passwords.

## 3. Check and build

The owner runs checks and builds:

```powershell
npm.cmd run typecheck
npx.cmd --no-install tsx --test tests/*.test.ts
npx.cmd eas-cli@latest build:inspect --platform android --profile production-apk --stage archive --output ./eas-archive
```

Before building, inspect the upload archive. It should include `src/`, `assets/`, `plugins/`, and the native Expo source in `modules/`. It must exclude the root generated `android/` and `ios/`, `node_modules/`, caches, `.env`, credentials, keys, databases, and private backups. Use a fresh output directory for another inspection.

```powershell
npx.cmd eas-cli@latest build --platform android --profile production-apk
```

The result is a standalone signed APK, not a development client or an AAB. No architecture restriction is configured. Download the APK using the successful build's link.

The root native folders are excluded from upload, so EAS generates Android from `app.config.ts` and the checked-in plugins. All required native customization must live in config or plugins, rather than only in generated Gradle files. The Windows CMake plugin skips non-Windows hosts. The local release-signing plugin skips EAS builds so EAS can inject the existing signing credentials.

Test the downloaded APK on a physical device. Install it over the previous signed release without uninstalling, confirm saved data remains, and check timer behavior and offline imports. Publish only the APK and release notes/checksum to GitHub Releases, never the credentials or keystore.

## Local Gradle fallback

Use the short-path build copy after syncing current source and public build configuration. Local generated Android files are retained.

```powershell
cd C:\Users\chrst\JWTimer\android
$releasePassword = Read-Host 'Keystore password' -AsSecureString
$env:JWTIMER_KEYSTORE_PASSWORD = [System.Net.NetworkCredential]::new('', $releasePassword).Password
try {
    .\gradlew.bat assembleRelease --max-workers=1 --no-parallel
} finally {
    Remove-Item Env:JWTIMER_KEYSTORE_PASSWORD -ErrorAction SilentlyContinue
    $releasePassword.Dispose()
}
```

This assumes the existing key and keystore share a password. If they differ, also supply `JWTIMER_KEY_PASSWORD` privately in that terminal and remove it afterward.

Local output: `android/app/build/outputs/apk/release/app-release.apk`.

## Troubleshooting credentials

Run EAS from the project root, not the Android folder. If EAS reports that `credentials.json` is missing, complete Step 2 in that same root. The local Gradle password commands do not create this file.

Windows PowerShell's `Set-Content -Encoding UTF8` can add a UTF-8 BOM. A BOM was confirmed during setup and caused EAS to reject otherwise valid JSON. Step 2 uses BOM-free UTF-8. To repair an existing file without printing its contents:

```powershell
cd "D:\App-Project-to-build\JW-Timer"
$credentialsPath = Join-Path $PWD.Path 'credentials.json'
[System.IO.File]::WriteAllText(
    $credentialsPath,
    [System.IO.File]::ReadAllText($credentialsPath),
    [System.Text.UTF8Encoding]::new($false)
)
```

The message that no Plain text or Sensitive environment variables were found is informational for this profile. Signing comes from the private local credentials file.

## Publish and update

1. Download the APK from the successful EAS build. Users do not need Expo or Metro.
2. Test the same APK on additional supported devices, including an older or lower-memory phone. Check timer operation, rotation, PDF import, and airplane-mode use.
3. Test an update over the previous signed release without uninstalling. Confirm saved data remains.
4. Upload only the APK, release notes, and checksum to a versioned GitHub Release. Never publish credentials, keys, databases, or backups.
5. For each future release, increase the Android version code, align the release version in app config, package metadata, and generated local Gradle configuration, then rebuild with the same package and permanent signing key.

The signing key proves update identity. A first installation has no previous signing key to match; an update must match the installed app's certificate. A mismatched key causes Android to reject the update. Users receive only the APK and never need the developer's signing key.

EAS Build creates binaries; it does not automatically update installed copies. With OTA updates disabled, users download and install each newer APK.

## Version 0.0.3 update reminders

After onboarding or profile setup, the app checks public GitHub Releases when opened or returned to the foreground, at most once per 24 hours. Failed automatic attempts also count toward this interval. No background service or push notification is used.

Settings includes **Check for updates**, which bypasses the daily limit and shows checking, current-version, no-release, or connection-error feedback. Automatic failures stay silent. Overlapping checks are suppressed; backgrounding or resetting the app cancels the active request.

The check compares numeric stable version tags such as `v0.0.4` against the installed app's bundled version. Drafts, prereleases, malformed responses, and releases without an uploaded APK do not trigger a reminder. **Download update** streams the APK into private app cache and shows its size, progress, and **Cancel download**. **Install update** appears only after checksum, package, newer version code, advertised version, signing certificate, and minimum Android version checks pass. It opens the Android system installer, not a browser. If Android asks for permission to install from JW Timer, allow it, return to the app, and tap Install update again. **Later** dismisses the reminder until the next automatic check, while a manual check remains available.

The request is an unauthenticated public GitHub API lookup with a 10-second timeout. No congregation records, backups, or credentials are included. The last-attempt timestamp is stored in SQLite app preferences and cleared by app reset. No new database migration or dependency is required.

For future releases, publish a stable GitHub Release, attach exactly one universal signed APK with an ASCII filename (letters, numbers, dots, underscores, hyphens) and GitHub-provided SHA-256 asset digest, use a numeric tag such as `v0.0.4`, and mark it as the latest release. A Git tag or EAS build alone will not notify installed apps. Existing 0.0.2 installations need to install 0.0.3 before they can use reminders.

The Android source is in `modules/app-updater/` and must be included in EAS uploads. Rebuild 0.0.3 with EAS to include this module and its `REQUEST_INSTALL_PACKAGES` permission and narrowly scoped, non-exported FileProvider. JavaScript refresh alone cannot add native installation support. The existing EAS upload policy already includes module source.

Downloads allow HTTPS redirects only through GitHub and its release-asset hosts. A download is limited to 512 MiB, 64 KiB streaming buffers, 15-second connection/read timeouts, and a 10-minute transfer deadline. Declared and actual sizes must match; checksum and package verification run before offering installation. Installation rechecks the cached APK. Cancelling, leaving the foreground during transfer, reset, or a new app startup clears temporary APKs. Downloads do not resume after process death.

### Owner verification before building 0.0.3

```powershell
cd "D:\App Project to build\JW-Timer"
npm.cmd run typecheck
npx.cmd --no-install tsx --test tests/appUpdate.test.ts
npx.cmd --no-install tsx --test tests/*.test.ts
```

Check Settings feedback online and in airplane mode, rapid repeated taps, backgrounding during a request, and the daily reminder with a newer published stable APK. Confirm **Later** dismisses, **Download update** stays inside the app, and progress/cancellation/retry work. Download a genuinely newer signed APK, then test install permission denial, granting permission and returning, opening/cancelling the Android installer, and completing an update without uninstalling. Check interrupted downloads, low storage, checksum failures, wrong package/signer/version rejection, and normal timer behavior. Native validation and install permission paths require a rebuilt Android app and device checks; TypeScript tests do not prove them. Confirm reset clears reminder preferences. Do not publish a fake newer release for testing; unit fixtures cover version and payload cases.

After the checks pass, use the existing EAS production-apk command. Install 0.0.3 over the previous signed APK and verify saved data and normal timer behavior.
## Setup status

- Current source configuration: version 0.0.3, Android version code 3, profile `production-apk`.
- Owner completed project linking and reported a successful EAS 0.0.2 build, APK installation, and app launch on an Honor phone. Version 0.0.3 checks, build, and installation are pending.
- This confirms the reported installation and launch on that device; it does not establish full feature coverage or compatibility with other devices.
- Additional-device tests, an in-place upgrade preserving saved data, archive review, full release checks, and GitHub publication have not been confirmed in this conversation.
- Local Gradle remains available. Its latest build result has not been confirmed after the native compiler memory changes.
- No tests, cloud builds, or device checks were run by the assistant for this documentation update.

## References

- [APK builds](https://docs.expo.dev/build-reference/apk/)
- [Local signing credentials](https://docs.expo.dev/app-signing/local-credentials/)
- [Upload exclusions](https://docs.expo.dev/build-reference/easignore/)
- [Build environment variables](https://docs.expo.dev/eas/environment-variables/usage/)

## Build requirement: congregation meeting schedule pickers

The Midweek/Weekend profile controls use the new local Expo module
`modules/meeting-schedule-picker/`. It is included by the existing EAS upload
rules. Rebuild Android to register it; a JavaScript reload or the previously built
APK cannot provide the native picker. No npm installation or new permission is
needed for this module.

Before building, the owner runs:

```powershell
npm.cmd run typecheck
npx.cmd --no-install tsx --test tests/meetingSchedule.test.ts tests/profileScope.test.ts tests/wolProgram.test.ts
npx.cmd --no-install tsx --test tests/*.test.ts
```

After checks, build with the existing production-apk profile and verify native
picker cancellation, profile persistence, existing/new PDF/WOL schedule alignment,
preservation of parts/manual programs/active sessions, and rollback on a custom
end-time conflict. Prior APK/build success does not validate this new module.


## Version 0.0.4 preparation

The active checkout is D:/App Project to build/JW-Timer. Its Expo config, package
metadata, lockfile root entries and generated Android Gradle version now agree on
0.0.4 / code 4. EAS production-apk keeps local version sourcing and disabled
automatic increments. Package identity, Expo project and signing configuration
are unchanged. Generated Graphify output and agent metadata are excluded from
EAS upload; native module source remains included.

The separate C:/Users/chrst/JWTimer short-path copy was not synchronized by this
preparation. Synchronize current public source/config before building from that
copy; changing its version alone would not bring in the new features.

Owner final typecheck, complete tests and physical-device release checks remain
required. No build was started or APK produced by this preparation. Use the
production-apk command above from the active checkout after validation.


## Calm Console redesign: final owner checklist

All seven redesign batches are implemented. The owner reported each batch
completed. Final APK/device acceptance remains pending; this checklist does not
assert that tests or release verification passed. Run from the active checkout:

```powershell
cd "D:\App Project to build\JW-Timer"
npm.cmd run typecheck
npx.cmd --no-install tsx --test tests/*.test.ts
```

Record results against the exact source used for the release build. The npm test
script selects a subset; use the full-suite command above for this release gate.

| Area | Owner acceptance |
|---|---|
| Appearance and navigation | Light/Dark/System, cold launch, theme changes while timing, every route, narrow screens, landscape, 200 percent text and TalkBack. |
| Home | Real next-meeting/profile/session data, shortcuts, empty/error states and bundled artwork offline. |
| Programs | Both meeting types, calendar/week navigation, source selection, part add/edit/delete and Open timer. |
| Online and PDF import | Whole current Midweek workbook issue, monthly Weekend, supported English/Waray PDFs, songs/durations, saved/skipped counts, retry/cancel and offline relaunch. Saved programs remain intact. |
| Timer | Manual Start/Pause/Resume/Restart, running chooser locks, per-part elapsed history, session-only edits, threshold colors, overtime and stable estimated finish. |
| Recovery | Tab changes retain progress; up-to-one-hour running recovery includes downtime; over-one-hour recovery restores a paused checkpoint excluding downtime. |
| Agenda | Selected part, menu actions, retained elapsed time, reset-to-program-defaults confirmation and cancellation. |
| Fullscreen | Digital/Hybrid/Analog, portrait/landscape, independent colors/sizes/toggles, previews, keep awake, overtime advance, Exit and Android Back without stuck orientation. |
| Profile | Setup later, profile-required imports, validation/review, weekday/time/timezone changes and existing-program rescheduling with conflict handling. |
| Backup and restore | Shared password for export/decryption, export confirmation, invalid-file/password feedback, preview, destructive confirmation/cancel and isolated restore/restart. Use disposable data for restore acceptance. |
| Updates and reset | Download/cancel/install states and integrity rejection; reset cancellation and confirmed reset with disposable data, returning to onboarding. |
| Onboarding | Four pages/artworks, Get started/Next/Set up now/Do it later, Back, completion persistence and reachable actions with large text. |

After checks pass, follow the existing archive inspection and production-apk
build steps above. Keep the current package/signing key. Install the resulting
APK over the previous signed release without uninstalling, verify saved data and
version, then repeat the critical offline/timer/orientation flows on the APK.
Do not assume an EAS build proves runtime or upgrade compatibility.

If version code 4 has already shipped, choose a higher code before distributing
a further update; do not silently reuse a published release identity. This
handoff keeps 0.0.4 / code 4 unchanged. No credentials were read or changed.


## Pre-build source cleanup (2026-11-29)

Source-reference audit inspected 212 source modules plus test imports, entry
points, configuration and native/plugin references. Root inventory included
assets/docs/tests/plugins and generated/developer directories. Dependency trees,
Git internals, signing material and private file contents were not treated as
application-source cleanup candidates. No tests, builds, semantic typecheck,
Git commands or Graphify ran. This is not a runtime or release verification pass.

Removed: 12 byte-identical PNG duplicates from assets/illustrations (active copies
remain in src/frontend/assets/illustrations); obsolete OnboardingArtwork.tsx and
onboardingTheme.ts; unreferenced meeting-hall.png; accidental root pager-help
output. Removed one unused spacing import, ten unused timer presentation tokens,
the unused profile badge style and unreachable ProfileSection accordion options.
The separate ProfileHelp disclosures and step/review behavior remain.

Retained: migrations, legacy compatibility/backup code, tests/fixtures, native
modules, generated local Android workspace, node_modules, caches, signing files,
source backups, project instructions and editable design sources. The existing
EAS exclusions already keep dependencies/caches/backups/keys out of upload.
Owner should run the full checks and device acceptance checklist before building.


## Meeting reminder native dependency (2026-11-30)

Expo Notifications (~58.1.9) and its config plugin were added for local scheduled
meeting reminders. A fresh APK is required; an older APK plus Metro cannot supply
the new native module. EAS excludes generated android/ and applies the plugin
during prebuild. Local native projects also need a fresh Expo prebuild before
Gradle builds; preserve any local native customizations before regenerating. The separate short-path copy has not been
synchronized. Release identity remains 0.0.4 / code 4; choose a higher version code
before distributing if code 4 already shipped.

Owner checks, not executed by the assistant:

```powershell
cd "D:\App Project to build\JW-Timer"
npm.cmd run typecheck
npx.cmd --no-install tsx --test tests/meetingReminders.test.ts tests/meetingSchedule.test.ts tests/appReset.test.ts
```

On a new APK, enable Settings > Meeting reminders and grant permission. Check
cold-start taps and foreground taps, missing versus saved program wording,
profile/time-zone changes, early meetings and coinciding slots, permission denial
and revocation, disable, reset, offline/closed-app delivery and device reboot.
Check both themes, large text and TalkBack. Android delivery timing is best effort;
force-stop/battery restrictions may suppress it. The eight-week queue is renewed
on reopening; this is not an indefinitely running background service.


## Version 0.0.5 preparation (2026-11-30)

Current release metadata is 0.0.5 / Android version code 5 in app.config.ts,
package.json, package-lock.json root entries and generated android/app/build.gradle.
The in-app What's new popup has a dedicated 0.0.5 entry. Earlier preparation
sections above are historical; this section supersedes their current-version statements.

This release adds opt-in local meeting reminders at 9 AM and one hour before,
using the congregation schedule/time zone, import/check wording and notification
navigation to the matching meeting week. The compact reminder screen shows its
status, timing and saved schedules, with expandable delivery details. Android
channel creation omits a custom sound filename to use the system default sound.

EAS production-apk still uses local version sourcing, no automatic increments,
a standalone APK and the existing signing credentials. The package and Expo
project linkage are unchanged. Credentials were not opened or changed. The
separate C:/Users/chrst/JWTimer copy has not been synchronized.

The Expo Notifications config plugin is present and EAS regenerates Android
because the generated root android/ folder is excluded from the upload. Native
module sources under modules/ remain included. A fresh APK is required.

Owner release gate (not run by the assistant):

```powershell
cd "D:\App Project to build\JW-Timer"
npm.cmd run typecheck
npx.cmd --no-install tsx --test tests/*.test.ts
```

After these checks pass, use the existing archive inspection procedure, then:

```powershell
npx.cmd eas-cli@latest build --platform android --profile production-apk
```

Install over the previous signed release without uninstalling. Verify version
0.0.5/code 5, retained local data, the new What's new entry, reminder permission
and channel settings, enable/disable/reset, notification taps, schedule changes
and offline/closed-app delivery. Repeat timer/fullscreen/import checks on the APK.
The eight-week reminder queue needs reopening to renew; Android may delay or
suppress delivery. Publish v0.0.5 only after APK/device acceptance. No tests,
builds, Git commands or Graphify ran during this preparation.
