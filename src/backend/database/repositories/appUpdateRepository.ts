import { getAppDatabase } from '../appDatabase';

const KEY = 'app_update_last_attempt';

export function readLastUpdateAttempt(): number | null {
  const row = getAppDatabase().getFirstSync<{ value_json: string }>(
    'SELECT value_json FROM app_preferences WHERE key = ?', KEY,
  );
  if (!row) return null;
  try {
    if (row.value_json.length > 32) return null;
    const value: unknown = JSON.parse(row.value_json);
    return typeof value === 'number' && Number.isFinite(value) && value >= 0 ? value : null;
  } catch {
    return null;
  }
}

export function writeLastUpdateAttempt(timestamp: number): void {
  if (!Number.isFinite(timestamp) || timestamp < 0) throw new Error('Invalid update timestamp');
  getAppDatabase().runSync(
    `INSERT INTO app_preferences (key, value_json, updated_at)
     VALUES (?, ?, ?)
     ON CONFLICT(key) DO UPDATE SET
       value_json = excluded.value_json, updated_at = excluded.updated_at`,
    KEY, JSON.stringify(timestamp), timestamp,
  );
}
