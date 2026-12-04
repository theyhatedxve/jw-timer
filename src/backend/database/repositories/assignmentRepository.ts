import type { SQLiteDatabase } from 'expo-sqlite';
import { getAppDatabase } from '../appDatabase';
import { decodePublisherRecord, type PublisherRow } from './legacyStoredRecords';
import { validPublisherId } from '../../domain/legacy/publisher';
import {
  TASK_SLOTS, isPublisherStanding, publisherCandidate, validateAssignmentMeeting, validateAssignmentPublisher,
  validateTaskAssignments, validateTaskSchedule,
  type AssignmentPublisher, type PublisherStanding, type TaskSchedule, type TaskScheduleDraft,
} from '../../domain/assignments/assignments';
import type { MeetingType } from '../../domain/meetings/meeting.types';

interface ScheduleRow {
  id: string;
  meeting_type: MeetingType;
  meeting_date: string;
  revision: number;
  updated_at: number;
}

export function taskSchedulesExist(db: SQLiteDatabase): boolean {
  return db.getFirstSync('SELECT 1 FROM sqlite_master WHERE type = ? AND name = ?',
    'table', 'local_task_schedules') !== null;
}

export function readTaskSchedules(db: SQLiteDatabase): TaskSchedule[] {
  if (!taskSchedulesExist(db)) return [];
  const schedules = db.getAllSync<ScheduleRow>(
    'SELECT * FROM local_task_schedules ORDER BY meeting_date, meeting_type, id');
  const assignments = db.getAllSync<{ schedule_id: string; slot_key: string; publisher_id: string | null }>(
    'SELECT * FROM local_task_assignments');
  return schedules.map(row => validateTaskSchedule({
    id: row.id, meetingType: row.meeting_type, meetingDate: row.meeting_date,
    revision: row.revision, updatedAt: row.updated_at,
    assignments: Object.fromEntries(assignments.filter(value => value.schedule_id === row.id)
      .map(value => [value.slot_key, value.publisher_id])),
  }));
}

function publisherStandingsExist(db: SQLiteDatabase): boolean {
  return db.getFirstSync('SELECT 1 FROM sqlite_master WHERE type = ? AND name = ?',
    'table', 'local_publisher_standings') !== null;
}

function readPublishers(db: SQLiteDatabase): AssignmentPublisher[] {
  const standings = new Map<string, PublisherStanding>();
  if (publisherStandingsExist(db)) {
    for (const row of db.getAllSync<{ publisher_id: string; standing: string }>(
      'SELECT publisher_id, standing FROM local_publisher_standings',
    )) {
      if (isPublisherStanding(row.standing)) standings.set(row.publisher_id, row.standing);
    }
  }
  return db.getAllSync<PublisherRow>('SELECT * FROM local_publishers ORDER BY display_name COLLATE NOCASE, id')
    .map(row => {
      const publisher = decodePublisherRecord(row, []);
      return {
        id: publisher.id,
        displayName: publisher.displayName,
        isActive: publisher.isActive,
        standing: standings.get(publisher.id) ?? null,
        revision: publisher.revision,
      };
    });
}

function newId(db: SQLiteDatabase): string {
  const id = db.getFirstSync<{ id: string }>('SELECT lower(hex(randomblob(16))) AS id')?.id;
  if (!validPublisherId(id)) throw new Error('Could not create an assignment identity.');
  return id;
}

function writeSchedule(db: SQLiteDatabase, schedule: TaskSchedule): void {
  db.runSync(`INSERT INTO local_task_schedules (id, meeting_type, meeting_date, revision, updated_at)
    VALUES (?, ?, ?, ?, ?) ON CONFLICT(id) DO UPDATE SET revision = excluded.revision,
    updated_at = excluded.updated_at`, schedule.id, schedule.meetingType,
    schedule.meetingDate, schedule.revision, schedule.updatedAt);
  db.runSync('DELETE FROM local_task_assignments WHERE schedule_id = ?', schedule.id);
  for (const slot of TASK_SLOTS) {
    db.runSync('INSERT INTO local_task_assignments (schedule_id, slot_key, publisher_id) VALUES (?, ?, ?)',
      schedule.id, slot.key, schedule.assignments[slot.key]);
  }
}

export function validateStoredTaskSchedules(db: SQLiteDatabase): void {
  const schedules = readTaskSchedules(db);
  const publishers = new Map(readPublishers(db).map(publisher => [publisher.id, publisher]));
  for (const schedule of schedules) {
    for (const slot of TASK_SLOTS) {
      const id = schedule.assignments[slot.key];
      if (id === null) continue;
      const publisher = publishers.get(id);
      if (!publisher) throw new Error('An assigned publisher is missing.');
      const candidate = publisherCandidate({ ...publisher, isActive: true }, schedule.meetingType,
        schedule.meetingDate, slot.key, schedules);
      if (!candidate.eligible) throw new Error(candidate.reason ?? 'Invalid assignment spacing.');
    }
  }
}

// The caller owns the restore transaction. Clear before replacing legacy publishers.
export function clearTaskSchedules(db: SQLiteDatabase): void {
  if (taskSchedulesExist(db)) {
    db.execSync('DELETE FROM local_task_assignments; DELETE FROM local_task_schedules;');
  }
}

export function restoreTaskSchedules(db: SQLiteDatabase, schedules: readonly TaskSchedule[]): void {
  if (!taskSchedulesExist(db)) {
    if (schedules.length) throw new Error('Assignment storage is unavailable.');
    return;
  }
  for (const schedule of schedules) writeSchedule(db, validateTaskSchedule(schedule));
  validateStoredTaskSchedules(db);
}

export function createAssignmentRepository(database: () => SQLiteDatabase) {
  return {
    listPublishers: () => readPublishers(database()),
    listHistory: () => readTaskSchedules(database()),
    savePublisher(input: {
      id?: string;
      displayName: string;
      isActive: boolean;
      standing?: PublisherStanding | null;
      revision?: number;
    }): AssignmentPublisher {
      const draft = validateAssignmentPublisher(input.displayName, input.isActive);
      if (input.id !== undefined && !validPublisherId(input.id)) throw new Error('Invalid publisher identity.');
      if (input.standing !== undefined && input.standing !== null && !isPublisherStanding(input.standing)) {
        throw new Error('Choose a valid publisher role.');
      }
      const db = database();
      let saved!: AssignmentPublisher;
      db.withTransactionSync(() => {
        const current = input.id ? readPublishers(db).find(publisher => publisher.id === input.id) : undefined;
        if (input.id && (!current || current.revision !== input.revision)) {
          throw new Error('Publisher changed. Reload before saving.');
        }
        const revision = (current?.revision ?? 0) + 1;
        if (!Number.isSafeInteger(revision)) throw new Error('Publisher revision limit reached.');
        const id = current?.id ?? newId(db);
        const now = Date.now();
        if (current) {
          // Existing role rows and creation metadata remain intact.
          db.runSync(`UPDATE local_publishers SET display_name = ?, is_active = ?, revision = ?, updated_at = ? WHERE id = ?`,
            draft.displayName, draft.isActive ? 1 : 0, revision, now, id);
        } else {
          db.runSync(`INSERT INTO local_publishers (id, display_name, is_active, revision, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?)`, id, draft.displayName, draft.isActive ? 1 : 0, revision, now, now);
        }
        const nextStanding = input.standing === undefined ? (current?.standing ?? null) : input.standing;
        if (input.standing !== undefined && publisherStandingsExist(db)) {
          if (input.standing === null) {
            db.runSync('DELETE FROM local_publisher_standings WHERE publisher_id = ?', id);
          } else {
            db.runSync(
              `INSERT INTO local_publisher_standings (publisher_id, standing)
               VALUES (?, ?) ON CONFLICT(publisher_id) DO UPDATE SET standing = excluded.standing`,
              id,
              input.standing,
            );
          }
        }
        saved = { id, displayName: draft.displayName, isActive: draft.isActive, standing: nextStanding, revision };
      });
      return saved;
    },
    saveSchedule(draft: TaskScheduleDraft, expectedRevision: number | null): TaskSchedule {
      validateAssignmentMeeting(draft.meetingType, draft.meetingDate);
      const assignments = validateTaskAssignments(draft.assignments);
      const db = database();
      let saved!: TaskSchedule;
      db.withTransactionSync(() => {
        const schedules = readTaskSchedules(db);
        const current = schedules.find(schedule => schedule.meetingType === draft.meetingType &&
          schedule.meetingDate === draft.meetingDate);
        if ((current?.revision ?? null) !== expectedRevision) throw new Error('Assignments changed. Reload before saving.');
        const publishers = new Map(readPublishers(db).map(publisher => [publisher.id, publisher]));
        for (const slot of TASK_SLOTS) {
          const id = assignments[slot.key];
          if (id === null) continue;
          const publisher = publishers.get(id);
          if (!publisher) throw new Error('An assigned publisher no longer exists.');
          const unchanged = current?.assignments[slot.key] === id;
          const candidate = publisherCandidate(unchanged ? { ...publisher, isActive: true } : publisher,
            draft.meetingType, draft.meetingDate, slot.key,
            schedules.filter(schedule => schedule.id !== current?.id));
          if (!candidate.eligible) throw new Error(`${publisher.displayName}: ${candidate.reason}`);
        }
        const revision = (current?.revision ?? 0) + 1;
        if (!Number.isSafeInteger(revision)) throw new Error('Schedule revision limit reached.');
        saved = { ...draft, assignments, id: current?.id ?? newId(db), revision, updatedAt: Date.now() };
        writeSchedule(db, saved);
      });
      return saved;
    },
  };
}

export const assignmentRepository = createAssignmentRepository(getAppDatabase);
