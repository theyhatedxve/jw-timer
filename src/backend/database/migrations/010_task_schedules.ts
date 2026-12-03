// Additive migration. Existing legacy assignments remain unchanged.
export const TASK_SCHEDULE_SQL = `
CREATE TABLE local_task_schedules (
  id TEXT PRIMARY KEY NOT NULL,
  meeting_type TEXT NOT NULL CHECK (meeting_type IN ('midweek', 'weekend')),
  meeting_date TEXT NOT NULL,
  revision INTEGER NOT NULL CHECK (revision >= 1),
  updated_at INTEGER NOT NULL CHECK (updated_at >= 0),
  UNIQUE (meeting_type, meeting_date)
);

CREATE TABLE local_task_assignments (
  schedule_id TEXT NOT NULL REFERENCES local_task_schedules(id) ON DELETE CASCADE,
  slot_key TEXT NOT NULL CHECK (slot_key IN (
    'mic-server-1', 'mic-server-2', 'timer', 'microphone-adjuster',
    'laptop-operator', 'sound-operator'
  )),
  publisher_id TEXT REFERENCES local_publishers(id) ON DELETE RESTRICT,
  PRIMARY KEY (schedule_id, slot_key),
  UNIQUE (schedule_id, publisher_id)
);

CREATE INDEX idx_local_task_schedules_date ON local_task_schedules(meeting_date);
CREATE INDEX idx_local_task_assignments_publisher ON local_task_assignments(publisher_id);
`.replace(/\r\n/g, '\n');
