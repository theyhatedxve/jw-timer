export const whatsNewEn = {
  title: "What's new",
  version: (version: string): string => 'JW Timer ' + version,
  continue: 'Got it',
  later: 'Close for now',
  saveError: 'Your choice could not be saved. Try again, or close for now; this notice may appear next launch.',
  // Add a release entry when shipping a new version. Never show old notes as a new release.
  releases: {
    '1.0.0': [
      { title: 'Elevated mobile hierarchy', body: 'Refined Home, Meetings, Timer, Settings, and Congregation Profile with calmer grouping, clearer typography, and consistent teal-and-mint surfaces.' },
      { title: 'Streamlined controls and dialogs', body: 'Compact segmented selectors, a single-row week stepper, grouped agenda rows, and an anchored Add or Import bottom sheet.' },
      { title: 'Direct update reminders', body: 'Update reminder dialogs now use the refreshed layout and redirect straight to the App updates screen.' },
    ],
    '0.0.8': [
      { title: 'CO Visit timer', body: 'Turn on CO Visit in Meetings to preview and time the adjusted Midweek or Weekend agenda.' },
      { title: 'Clearer closing agenda', body: 'See concluding comments before the CO Visit talk, with the closing song number on its own line. Enter a different closing song number when needed.' },
    ],
    '0.0.7': [
      { title: 'Assign meeting tasks', body: 'Open Assigned tasks from your congregation profile. Assign two microphone servers, Timer, Adjuster, Laptop Operator and Amplifier/Sounds Operator for each dated meeting.' },
      { title: 'Share the work fairly', body: 'A seven-day cooldown applies across Midweek and Weekend meetings. Task recommendations encourage rotation while allowing previous tasks after the cooldown.' },
      { title: 'Preview and share images', body: 'Preview all six tasks, save a complete PNG, or share the image through another app.' },
      { title: 'Send and receive schedules', body: 'Share a schedule file and import view-only copies in Settings > Received schedules. Review newer updates before replacing a copy; assignment records are included in encrypted backups.' },
    ],
    '0.0.6': [
      { title: '12-hour finish times', body: 'Estimated Finish locks at start in 12-hour AM/PM format and adjusts only when durations are edited. Estimated Running Finish Time tracks idle time, pauses, and overtime while keeping undertime Next steady.' },
      { title: 'Clearer Timer layout', body: 'Promoted schedule and finish times directly under Next part, with Presentation controls grouped cleanly below.' },
      { title: 'Improved part switcher', body: 'Change selected part now opens a focused dialog showing part position, duration, and saved progress.' },
      { title: 'Update reminders', body: 'When a newer release is available, a pop-up reminder lets you jump straight to Settings to check and install.' },
    ],
    '0.0.5': [
      { title: 'Meeting-day reminders', body: 'Enable reminders in Settings for 9 AM and one hour before your meeting, using your congregation schedule and time zone.' },
      { title: 'Import, check and prepare', body: 'Reminders prompt you to import missing programs or check saved ones. Tap a notification to open the matching meeting week.' },
      { title: 'A clearer reminder setup', body: 'See reminder status, timing and your weekly meeting schedule together, with delivery details available when needed.' },
      { title: 'Queued locally', body: 'Reminders work offline within an eight-week queue renewed when you open the app. Android restrictions may delay delivery.' },
    ],
    '0.0.4': [
      { title: 'A calmer meeting console', body: 'Refreshed Home, Meetings, Timer and Settings with matching Light and Dark themes.' },
      { title: 'Fullscreen your way', body: 'Digital, Hybrid and Analog layouts with custom colors, sizes and clear timer controls.' },
      { title: 'Programs ready offline', body: 'Import the complete current Midweek workbook issue or the current month of Weekend programs from WOL.' },
      { title: 'A clearer first launch', body: 'New onboarding artwork, a startup loading screen and app details in Settings > About JW Timer.' },
    ],
  } as Readonly<Record<string, readonly { readonly title: string; readonly body: string }[]>>,
} as const;
