export const meetingRemindersEn = {
  title: "Meeting reminders",
  heading: "Ready for your meeting",
  introduction: "A morning reminder to import or check your program, then a reminder to prepare JW Timer one hour before the meeting.",
  morning: "Morning: 9:00 AM",
  preparation: "Preparation: 1 hour before",
  profileHint: "Set up your congregation profile to enable reminders.",
  earlyHint: "For meetings at or before 9 AM, only the earlier preparation reminder is scheduled. Coinciding reminders are combined.",
  updating: "Updating reminders...",
  permissionHint: "Notifications are not allowed. Enable them in Android settings, then return and switch reminders on.",
  openSettings: "Open Android app settings",
  scheduleHint: "Choose a weekday and time for a meeting in Congregation profile.",
  missingProfile: "Set up your congregation profile before reminders can be scheduled.",
  deliveryHint: "Reminders are local and work offline while the app is closed. Opening the app renews an eight-week queue. Imports and schedule changes refresh it. Android battery restrictions or force-stop may delay or prevent delivery.",
  wordingHint: "Reminder text reflects saved programs when scheduled. Tapping opens that meeting week so you can check its current status.",
  settingsError: "Could not open Android settings. Open them manually.",
  refresh: "Refresh reminders",
  updateError: "Could not update reminders. Check notification permissions and try again.",
  zone: (zone: string) => 'Uses ' + zone + ' and your saved Midweek/Weekend schedules.',
  through: (date: string) => 'Reminders queued through ' + date + '.',
  notificationTitle: (type: 'midweek' | 'weekend', before: boolean) =>
    (type === 'midweek' ? 'Midweek meeting' : 'Weekend meeting') + (before ? ' in one hour' : ' today'),
  notificationBody: (saved: boolean, time: string, zone: string) =>
    (saved ? 'Check your saved program' : 'Import your meeting program') +
    ' and prepare JW Timer for ' + time + ' (' + zone + ').',
} as const;
