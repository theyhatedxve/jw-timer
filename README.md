# JW Timer

JW Timer is an Android app for running Midweek and Weekend meeting timers. Import a program, adjust its parts, and use a digital or analog countdown during the meeting.

The app stores its data locally. Timing, saved programs, and supported local PDF imports work offline. Online imports retrieve public meeting pages from WOL.

## Features

- Home dashboard with quick access to Meetings and Timer.
- Midweek and Weekend programs with calendar-based week selection.
- Complete current Midweek workbook issue and current-month Weekend import from WOL, with saved offline programs.
- Local Meeting Workbook and Watchtower PDF imports.
- Program editing, including adding, changing, and deleting timer parts.
- Start, pause, resume, restart, part selection, overtime, and estimated finish time.
- Fullscreen Digital, Digital + Analog, and Analog displays.
- Custom fullscreen colors, digit sizes, current-part title, and progress visibility.
- Congregation name, content language, time zone, and recurring Midweek/Weekend weekday and time settings.
- Light, Dark, and System appearance.
- Password-protected local backups, restore, and app reset.
- Daily GitHub release reminders and a manual update check in Settings (0.0.3).

## Install

Download a published APK from GitHub Releases. Open it on your Android phone and allow installation from that source when Android prompts you.

For an update, install the newer APK over the existing app. Project builds must keep the same Android package and release signing key to preserve update compatibility.

[Download releases](https://github.com/theyhatedxve/jw-timer/releases)

Current source version is **0.0.5** (Android version code **5**), pending owner checks and a new build. For version 0.0.2, the owner reported a completed EAS APK build and successful installation and launch on an Honor phone. Additional-device compatibility, full feature checks, and public release publication remain unconfirmed.

## Update reminders

Since version 0.0.3, the app checks public GitHub Releases at most once per 24 hours when the app opens or returns to the foreground after onboarding. Settings also provides **Check for updates**. Automatic connection failures stay silent, and the timer continues to work offline.

A newer stable release with one universal APK offers **Download update** and **Later**. The APK downloads inside JW Timer with progress and cancellation. After verification, **Install update** opens the Android system installer. Android may first ask you to allow installations from JW Timer; return and tap Install update again. No browser is opened. Updates require the same signing key. Downloaded APKs must match the published SHA-256 digest, app package, advertised version, and installed signing certificate, with a higher Android version code. Users on 0.0.2 must first install 0.0.3 to receive future reminders. No congregation data is included in the version lookup.

## First use

When the app opens, a loading screen shows the app logo, name, and installed build version while startup checks and profile loading complete. The app then opens onboarding or Home as appropriate.

1. Follow onboarding. Choose **Set up now**, or complete setup later from Settings.
2. Enter the congregation name and time zone. Use `Asia/Manila` for the Philippines.
3. Choose English or Waray-Waray for supported meeting-content imports. The interface currently uses English.
4. Open **Meetings** and choose Midweek or Weekend.

Profile setup supplies the time zone and content language used by meeting imports. In **Settings > Congregation profile**, choose a weekday and time for Midweek and Weekend meetings using the native pickers. These are recurring weekly schedules, not single calendar dates.

New PDF and WOL programs are scheduled on that weekday within their original publication week. Changing a schedule also reschedules existing imported programs of that type. The profile and program changes save together. Parts, durations, and active timer sessions stay unchanged. Manual programs are preserved. Clearing a schedule stops future alignment for that type and leaves its already saved dates/times in place.

## Import and edit a program

### Online

Use **WOL** in Meetings to import the complete current Midweek workbook issue, or the current month for Weekend, using the congregation time zone and language. Completed weeks stay saved offline after closing the app; retry skips existing programs and checks missing weeks. The app reads the website and creates the timers automatically. Browsing another week still lets you open its saved programs.

### Local PDF

Use **PDF** in Meetings, or **Import meeting PDF** in Settings, and select a supported Meeting Workbook or Watchtower PDF. Recognized programs are saved automatically. Existing matching programs are skipped.

Weekend programs include song parts, a 30-minute public talk, and a 60-minute Watchtower study.

### Edit

Open a saved program's actions in Meetings to edit its parts, add a timer, or delete a program. Import source choices identify PDF and WOL programs.

## Run a meeting

1. Open the program in Timer.
2. Tap **Start** for the selected part.
3. Use **Pause/Resume** or **Restart part** as needed.
4. Pause before using the program picker to select a different part. Each part retains its elapsed time.
5. At zero, timing continues into overtime until you advance or finish the program.

While Ready or Paused, expand **Choose timer** and tap the **pencil icon** beside a timer to change its title and duration for this session only. Elapsed time is kept, including overtime. Saved meeting programs stay unchanged. Edits remain in the recoverable session checkpoint; **Reset all timers** or reopening the program from Meetings restores saved meeting defaults.

Running timers keep progressing across tab changes and app interruptions. Returning within one hour automatically resumes a running checkpoint and includes time spent away, even if Android killed the process. Manually paused timers stay paused. After more than an hour away, the app shows **Recover saved timer** and restores the checkpoint paused without adding closed time. Tap Pause before leaving if you want timing to stop. Abrupt kills use the last periodic checkpoint; the app does not require a background service.

The agenda shows all parts and an estimated finish time. **Reset all timers** reloads saved meeting defaults and clears session progress.

## Fullscreen display

Open **Settings > Fullscreen display** to choose a display style and save it.

- **Digital** shows the numeric countdown.
- **Digital + Analog** stacks Digital above Analog in portrait and places them side by side in landscape.
- **Analog only** shows the countdown dial.

The thick hand shows minutes and the thin hand shows seconds. Longer parts include an hour count. The colored sector represents the remaining portion of the current part.

Countdown digits, progress, analog hands, and the remaining-time sector use automatic colors in both Timer and fullscreen: green above 10% remaining, yellow at 10% or less while time remains, and red at zero or overtime. The same rule appears in the fullscreen preview. Digit size remains configurable. Custom colors apply to the background, titles/details, and overtime accents. The dial has a transparent background.

Landscape fullscreen includes an overtime Next action and a Close button beside the status badge. The regular Timer screen returns to portrait after leaving fullscreen.

## Backup and reset

Use **Settings > Backups and restore** to export a password-protected backup or restore saved meeting data. Backup passwords must contain 12 to 128 characters. Keep the backup file and password somewhere safe.

Restore asks for confirmation before replacing local data. **Reset app** erases local app data and returns to onboarding. Original PDFs and backups saved outside the app remain in their chosen locations.

## Development

The project uses TypeScript, React Native, Expo native modules, React Navigation, SQLite, NativeWind, and Lucide React Native.

Install dependencies and run checks from the project root.

```powershell
npm.cmd ci
npm.cmd run typecheck
npm.cmd test
```

The default test command selects the core suites. Run the complete test-file set when preparing a release.

```powershell
npx.cmd --no-install tsx --test tests/*.test.ts
```

Local Android development requires the Android SDK, a compatible Java installation, and an emulator or connected device.

```powershell
npm.cmd run android
```

Release APKs can be built with Expo EAS in the cloud or with local Gradle. Follow [Android release builds](docs/ANDROID_RELEASE_BUILDS.md) for account linking, existing-key signing, upload checks, and both workflows.

Build a release APK from the generated Android project after configuring the permanent signing key and supplying its password.

```powershell
cd android
.\gradlew.bat assembleRelease --max-workers=1 --no-parallel
```

The APK is written to `android/app/build/outputs/apk/release/app-release.apk`.

Keep keystores and credentials outside version control. Each update needs a higher Android version code and consistent version values in `app.config.ts` and the generated `android/app/build.gradle`.

Project architecture and working instructions are in `docs/`. The app is under active development. Release notes identify tested changes and known issues for each published APK.


## Meeting reminders

Enable **Settings > Meeting reminders** and allow Android notifications. The app
uses your congregation's saved weekly schedule and time zone to queue a reminder
at 9:00 AM and one hour before each meeting. Meetings at or before 9:00 AM receive
only the preparation reminder; coinciding reminders are combined.

Missing programs prompt you to import; saved programs prompt you to check them
and prepare the timer. Tapping opens the relevant meeting type and week.
Reminders work locally while the app is closed, with an eight-week queue renewed
when the app opens. Imports and schedule changes refresh it. Wording reflects
saved programs when scheduled. Android battery restrictions and force-stop can
prevent or delay delivery. This feature requires a new APK with Expo Notifications.
