import { getAppDatabase } from '../appDatabase';
const KEY = 'meeting_reminders_enabled';
export const reminderRepository = {
  read(): boolean {
    const row = getAppDatabase().getFirstSync<{ value_json: string }>('SELECT value_json FROM app_preferences WHERE key = ?', KEY);
    if (!row) return false;
    if (row.value_json !== 'true' && row.value_json !== 'false') throw new Error('Invalid reminder preference.');
    return row.value_json === 'true';
  },
  write(enabled: boolean): void {
    getAppDatabase().runSync(
      `INSERT INTO app_preferences (key, value_json, updated_at) VALUES (?, ?, ?)
       ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at`,
      KEY, JSON.stringify(enabled), Date.now(),
    );
  },
};
