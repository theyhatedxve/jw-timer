// Additive migration for publisher congregation role/standing.
export const PUBLISHER_STANDING_SQL = `
CREATE TABLE local_publisher_standings (
  publisher_id TEXT PRIMARY KEY NOT NULL
    REFERENCES local_publishers(id) ON DELETE CASCADE,
  standing TEXT NOT NULL CHECK (
    standing IN ('unbaptized', 'baptized', 'ministerial-servant', 'elder')
  )
);
`.replace(/\r\n/g, '\n');
