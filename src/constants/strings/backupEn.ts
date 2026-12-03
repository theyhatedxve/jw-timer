export const backupEn = {
  title: 'Backup and restore',
  exportTitle: 'Encrypted local backup',
  restoreTitle: 'Restore a protected backup',
  password: 'Backup password',
  passwordHint: 'Use this password to create a backup or unlock the backup you select below.',
  confirmation: 'Repeat password for export',
  export: 'Export encrypted backup',
  preview: 'Select backup and preview',
  restore: 'Restore this backup',
  cancel: 'Cancel',
  replace: 'Replace current data',
  restart: 'Restart app',
  wait: 'Wait for the current operation to finish.',
  saved: 'Encrypted backup saved.',
  restored: 'Backup restored. Restart the app to load the restored data.',
  guidance:
    'Use a long, unique password of 12–128 characters. Lost passwords cannot be recovered. Choose local storage; selected storage apps may sync files online.',
  replacement:
    'Restore replaces the current profile, meetings, publishers, assignments, and received schedules. Current records absent from the backup will be removed. Published sync content returns as drafts in a fresh congregation scope. Publishing and device permissions need explicit reapproval.',
  summary: (
    meetings: number,
    publishers: number,
    assignments: number,
    historicalRows: number,
    receivedSchedules: number,
  ): string =>
    `${meetings} meetings\n${publishers} publishers\n` +
    `${assignments} assigned duties\n${receivedSchedules} received schedules\n${historicalRows} historical rows`,
  errors: {
    invalid:
      'Backup operation failed. Check the password, file, available storage, and app version.',
    changed:
      'Current data changed after the preview. Select the backup and preview it again.',
    password:
      'Use 12–128 characters. For export, both password fields must match.',
    native:
      'Backup encryption is unavailable. Rebuild and install the app.',
  },
} as const;
