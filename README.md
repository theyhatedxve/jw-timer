<p align="center">
  <img src="assets/app-icon.png" alt="JW Timer logo" width="112" height="112" />
</p>

<h1 align="center">JW Timer</h1>

<p align="center">
  A calm, offline-first Android timer for Midweek and Weekend meeting programs.
</p>

<p align="center">
  <a href="https://github.com/theyhatedxve/jw-timer/releases"><strong>Download Latest APK (v0.0.6)</strong></a>
</p>

---

JW Timer helps meeting attendants and timer operators run Midweek and Weekend meeting programs with precision and calm readability. Import programs from Watchtower Online Library (WOL) or supported local PDFs, adjust part durations on the fly, track 12-hour finish times, and present clean Digital, Analog, or Hybrid fullscreen displays—all stored locally on your device.

<p align="center">
  <img src="assets/illustrations/light/onboarding-meetings.svg" alt="Meeting programs" width="220" />
  <img src="assets/illustrations/light/onboarding-timer.svg" alt="Live countdown timer" width="220" />
  <img src="assets/illustrations/light/onboarding-setup.svg" alt="Congregation setup" width="220" />
</p>

## Features

### In Development: Assigned Tasks

The source checkout adds **Congregation profile > Assigned tasks** for local
publisher management and six task slots per dated Midweek or Weekend meeting.
Assignments enforce a seven-day cooldown and recommend task rotation.
This work is not included in the linked v0.0.6 release and awaits owner verification.
Open **Preview** after saving, or **Save and preview** with pending changes.
The preview includes the selected meeting date/type and all six tasks.
**Save Image** saves a PNG to a location chosen through Android's file picker;
**Share Image** opens Android Share for Messenger or another installed app.
**Share schedule file** saves the selected meeting and opens Android Share with
a versioned `.jwtschedule` file containing only that meeting's assigned names.
Pending edits use **Save and share schedule file**. Every attempt reserves a new
revision, including exports after publisher renames.
A native rebuild is required for image export and schedule-file sharing in this
checkout. Recipients can save the attachment to Files, then open
**Settings > Received schedules > Import schedule file**. Review all six tasks
before confirming. Received copies are view-only and can be deleted locally.
Newer revisions require replacement confirmation; duplicate, older and conflicting
files cannot silently overwrite the saved copy. Congregation setup is not required
for received schedules. This import slice uses existing native dependencies.
See
[the feature plan](docs/ASSIGNED_TASKS_FEATURE_PLAN.md) and
[file format](docs/SCHEDULE_FILE_FORMAT.md).

### Live Meeting Timer & 12-Hour Finish Tracking
- **Deliberate operator control**: Every part waits for an explicit **Start** or **Resume**—timers never auto-advance at zero.
- **Overtime tracking**: Reaching `00:00` switches to overtime (`+00:00`, `+00:01`, ...) until you advance or finish.
- **Dual 12-hour finish estimates**:
  - **Estimated Finish**: Locks when the first part starts across the full program and adjusts only when part durations are edited.
  - **Estimated Running Finish Time**: Continues moving later while the timer is stopped/paused or running overtime, stays steady when advancing undertime to the next part, and adjusts on duration edits.
- **Session-only edits**: Edit any part's title or duration during a live session without altering your saved meeting program.
- **Per-part progress & safe switching**: Switching parts via the **Change selected part** dialog preserves each part's elapsed time and shows its position, allotted duration, and saved progress.
- **Interruption recovery**: Returning within one hour automatically resumes a running timer with elapsed time intact; absences over one hour open a recovery prompt so you stay in control.

### Fullscreen Presentation
- **Three display styles**: **Digital**, **Digital + Analog**, and **Analog only** in both portrait and landscape orientations.
- **Semantic readability colors**: Automatic countdown shading—green above 10% remaining, yellow at or below 10%, and red at zero/overtime.
- **Customizable appearance**: Configure fullscreen background, text/detail colors, digit size, title visibility, progress bar, and **Keep screen awake**.

### Meeting Programs & Imports
- **Online WOL import**: Import the complete current Midweek workbook issue or the current month of Weekend programs using your congregation's language and time zone.
- **Local PDF import**: Import supported Meeting Workbook and Watchtower PDF files offline.
- **Full program editor**: Add, edit, reorder, or remove timed parts for both Midweek and Weekend meetings.
- **Weekly schedule alignment**: Configure recurring Midweek and Weekend weekdays and times in your Congregation Profile to automatically align imported programs.

### Reminders, Appearance & Backups
- **Meeting-day reminders**: Local Android notifications at 9:00 AM and one hour before each scheduled meeting (queued offline for 8 weeks).
- **Light, Dark, and System themes**: Built with high-contrast, accessible typography and 48 dp minimum touch targets.
- **Encrypted local backups**: Export and restore password-protected local backups (12–128 character password) and reset app data cleanly from Settings.
- **In-app update reminders**: Daily automatic checks against public GitHub Releases show an **Update available** reminder pop-up that guides you straight to **Settings > Check for updates** for verified in-app APK downloads.

---

## Installation (Android)

1. Open [GitHub Releases](https://github.com/theyhatedxve/jw-timer/releases) on your Android device.
2. Download the `.apk` file from the latest release (**v0.0.6**).
3. Open the downloaded APK and allow installation when Android prompts you.

### Updating an Existing Installation
- When a newer stable release is published, JW Timer shows a **New update available** pop-up reminder.
- Tap **Update now** to go directly to **Settings**, then tap **Check for updates** to download, verify (SHA-256 digest, package, version, and signing certificate), and launch the Android installer.
- All saved meetings, profile settings, and preferences remain intact on your device.

---

## How to Use

### 1. First-Time Setup
1. Launch JW Timer and follow the short onboarding screens.
2. Tap **Set up now** (or choose to complete setup later in **Settings > Congregation profile**).
3. Enter your congregation name, time zone (for example, `Asia/Manila`), and content language (**English** or **Waray-Waray** for meeting imports).
4. Set your recurring Midweek and Weekend meeting days and times.

### 2. Import or Create a Meeting Program
- **From WOL (Online)**: Open the **Meetings** tab, choose **Midweek** or **Weekend**, and tap **WOL**. Programs are saved locally for offline use.
- **From PDF (Offline)**: Tap **PDF** in **Meetings** (or **Settings > Import meeting PDF**) and choose a supported workbook or Watchtower PDF.
- **Edit a Program**: Open any saved program's actions in **Meetings** to add, edit, or delete parts.

### 3. Run a Live Meeting
1. Open a saved program in the **Timer** tab.
2. Tap **Start** on the first part. **Estimated Finish** locks to the full program duration in 12-hour AM/PM format.
3. Use **Pause / Resume** or **Restart** as needed.
4. To move to the next part or jump to another part, pause the timer and tap the **Next part** card, **Choose timer**, or the top-right **Agenda** icon. Confirm in the **Change selected part** dialog.
5. To adjust a timer mid-meeting without changing your saved program, pause, expand **Choose timer**, and tap the **Edit (pencil)** icon beside any part.
6. Tap **Enter fullscreen** for a distraction-free stage or lectern display. Press Android Back or the close button to exit fullscreen.
7. Open the **Agenda** modal and tap **Reset all timers** when you want to restore the original meeting durations and clear all session progress.

### 4. Configure Meeting Reminders & Backups
- **Meeting reminders**: Go to **Settings > Meeting reminders**, enable reminders, and grant Android notification permission.
- **Backups**: Go to **Settings > Backups and restore** to export or restore an encrypted local backup file.
- **Reset app**: Go to **Settings > Reset app** to erase all local data and return to onboarding.

---

## Privacy & Offline Use

- **100% local storage**: Meeting programs, congregation profile, preferences, and timer checkpoints are stored locally in SQLite on your device.
- **No accounts or tracking**: JW Timer requires no sign-in, no cloud database, and collects no analytics or telemetry.
- **Minimal network access**: The internet is used only when you explicitly import public meeting pages from WOL or when checking public GitHub Releases for app updates. No personal or congregation data is sent during update checks.

---

## Building from Source

JW Timer is built with **TypeScript**, **React Native**, **Expo**, **React Navigation**, **SQLite**, **NativeWind**, and **Lucide React Native**.

### Prerequisites
- Node.js (LTS) and npm
- Android SDK and a compatible JDK (for local Android builds)

### Run Checks & Tests
```bash
npm ci
npm run typecheck
npm test
```

### Run on an Android Device or Emulator
```bash
npm run android
```

### Build an Android Release APK
Using Expo EAS:
```bash
npx eas-cli build --platform android --profile production-apk
```

Or locally with Gradle (requires your own Android release signing configuration):
```bash
cd android
./gradlew assembleRelease
```
