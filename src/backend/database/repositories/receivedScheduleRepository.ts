import type { SQLiteDatabase } from 'expo-sqlite';
import { getAppDatabase } from '../appDatabase';
import { decodeScheduleFile, encodeScheduleFile, type ScheduleFile } from '../../domain/assignments/scheduleFile';
import { validPublisherId } from '../../domain/legacy/publisher';
import {
  classifyReceivedImport, MAX_RECEIVED_SCHEDULES, validateReceivedSchedule, type ReceivedSchedule,
} from '../../domain/assignments/receivedSchedule';

interface ReceivedRow { schedule_id: string; schedule_json: string; received_at: number; receipt_token: string }

function exists(db: SQLiteDatabase): boolean {
  return db.getFirstSync('SELECT 1 FROM sqlite_master WHERE type = ? AND name = ?', 'table', 'local_received_schedules') !== null;
}

function decodeRow(row: ReceivedRow): ReceivedSchedule {
  const record = validateReceivedSchedule({ schedule: decodeScheduleFile(row.schedule_json), receivedAt: row.received_at, token: row.receipt_token });
  if (record.schedule.scheduleId !== row.schedule_id) throw new Error('Saved received schedule is corrupt.');
  return record;
}

function getRecord(db: SQLiteDatabase, id: string): ReceivedSchedule | null {
  if (!validPublisherId(id)) throw new Error('Invalid schedule identity.');
  const row = db.getFirstSync<ReceivedRow>('SELECT * FROM local_received_schedules WHERE schedule_id = ?', id);
  return row ? decodeRow(row) : null;
}

export function readReceivedSchedules(db: SQLiteDatabase): ReceivedSchedule[] {
  if (!exists(db)) return [];
  const rows = db.getAllSync<ReceivedRow>('SELECT * FROM local_received_schedules ORDER BY received_at DESC, schedule_id');
  if (rows.length > MAX_RECEIVED_SCHEDULES) throw new Error('Too many received schedules.');
  return rows.map(decodeRow);
}

export function clearReceivedSchedules(db: SQLiteDatabase): void {
  if (exists(db)) db.execSync('DELETE FROM local_received_schedules');
}

function insert(db: SQLiteDatabase, record: ReceivedSchedule): void {
  db.runSync(`INSERT INTO local_received_schedules (schedule_id, schedule_json, received_at, receipt_token)
    VALUES (?, ?, ?, ?)`, record.schedule.scheduleId, encodeScheduleFile(record.schedule), record.receivedAt, record.token);
}

// The backup repository owns the transaction and clears previous received rows first.
export function restoreReceivedSchedules(db: SQLiteDatabase, records: readonly ReceivedSchedule[]): void {
  if (records.length > MAX_RECEIVED_SCHEDULES) throw new Error('Too many received schedules.');
  if (!exists(db)) {
    if (records.length) throw new Error('Received schedule storage unavailable.');
    return;
  }
  for (const record of records) insert(db, validateReceivedSchedule(record));
}

export function createReceivedScheduleRepository(database: () => SQLiteDatabase) {
  return {
    list: () => readReceivedSchedules(database()),
    get: (id: string) => getRecord(database(), id),
    commit(incomingInput: ScheduleFile, expectedToken: string | null): ReceivedSchedule {
      const incoming = decodeScheduleFile(encodeScheduleFile(incomingInput));
      const db = database();
      let saved!: ReceivedSchedule;
      db.withTransactionSync(() => {
        const current = getRecord(db, incoming.scheduleId);
        if ((current?.token ?? null) !== expectedToken) throw new Error('Received schedule changed. Review the file again.');
        const kind = classifyReceivedImport(incoming, current);
        if (kind !== 'new' && kind !== 'replace') throw new Error('This schedule cannot replace the saved copy.');
        if (!current && readReceivedSchedules(db).length >= MAX_RECEIVED_SCHEDULES) {
          throw new Error('Received schedule storage is full. Delete an old copy before importing.');
        }
        const token = db.getFirstSync<{ id: string }>('SELECT lower(hex(randomblob(16))) AS id')?.id;
        if (!validPublisherId(token)) throw new Error('Could not create a received schedule identity.');
        saved = { schedule: incoming, receivedAt: Date.now(), token };
        if (current) db.runSync('DELETE FROM local_received_schedules WHERE schedule_id = ?', incoming.scheduleId);
        insert(db, saved);
      });
      return saved;
    },
    delete(recordInput: ReceivedSchedule): void {
      const record = validateReceivedSchedule(recordInput);
      const db = database();
      db.withTransactionSync(() => {
        const current = getRecord(db, record.schedule.scheduleId);
        if (!current || current.token !== record.token) throw new Error('Received schedule changed. Reload before deleting.');
        db.runSync('DELETE FROM local_received_schedules WHERE schedule_id = ?', record.schedule.scheduleId);
      });
    },
  };
}

export const receivedScheduleRepository = createReceivedScheduleRepository(getAppDatabase);
