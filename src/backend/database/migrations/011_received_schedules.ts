// Independent imported snapshots never reference local publishers or task schedules.
export const RECEIVED_SCHEDULE_SQL = `
CREATE TABLE local_received_schedules (
  schedule_id TEXT PRIMARY KEY NOT NULL CHECK (length(schedule_id) = 32),
  schedule_json TEXT NOT NULL CHECK (length(schedule_json) BETWEEN 1 AND 16384),
  received_at INTEGER NOT NULL CHECK (received_at >= 0),
  receipt_token TEXT NOT NULL UNIQUE CHECK (length(receipt_token) = 32)
);
`.replace(/\r\n/g, '\n');
