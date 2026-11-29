import type { SQLiteDatabase } from 'expo-sqlite';
import { rescheduleImportedMeetings } from './meetingRepository';
import { MeetingScheduleConflict } from '../../domain/meetings/meetingSchedule';

import {
  AppDatabaseError,
  getAppDatabase as database,
} from '../appDatabase';

import type { ProfileRepository } from '../../services/profileService';
import {
  parseStoredProfile,
  PROFILE_LIMITS,
  isCongregationId,
  type LocalProfile,
  type ProfileErrorCode,
  type ProfileResult,
} from '../../domain/profile/profile';

const PROFILE_KEY = 'local_profile';

class ProfileRepositoryError extends Error {
  constructor(readonly code: ProfileErrorCode) {
    super(code);
  }
}

function safely<T>(
  operation: () => T,
): ProfileResult<T> {
  try {
    return { ok: true, value: operation() };
  } catch (error) {
    if (error instanceof MeetingScheduleConflict) {
      return {
        ok: false, code: 'schedule-conflict',
        scheduleConflict: { programTitle: error.programTitle, meetingDate: error.meetingDate },
      };
    }
    return {
      ok: false,
      code:
        error instanceof ProfileRepositoryError ||
        error instanceof AppDatabaseError
          ? error.code
          : 'storage',
    };
  }
}

function readProfile(
  db: SQLiteDatabase,
): LocalProfile | null {
  const row = db.getFirstSync<{ value_json: string }>(
    'SELECT value_json FROM app_preferences WHERE key = ?',
    PROFILE_KEY,
  );

  if (!row) return null;

  if (
    typeof row.value_json !== 'string' ||
    row.value_json.length > PROFILE_LIMITS.storedJson
  ) {
    throw new ProfileRepositoryError('corrupt');
  }

  let decoded: unknown;

  try {
    decoded = JSON.parse(row.value_json);
  } catch {
    throw new ProfileRepositoryError('corrupt');
  }

  const parsed = parseStoredProfile(decoded);

  if (!parsed.ok) {
    throw new ProfileRepositoryError('corrupt');
  }

  return parsed.value;
}

function newCongregationId(db: SQLiteDatabase): string {
  const row = db.getFirstSync<{ id: string }>(
    'SELECT lower(hex(randomblob(16))) AS id',
  );

  if (!isCongregationId(row?.id)) {
    throw new ProfileRepositoryError('storage');
  }

  return row.id;
}

export const localProfileRepository: ProfileRepository = {
    read() {
    return safely<LocalProfile | null>(() => {
      const db = database();
      const outcome: { value: LocalProfile | null } = {
        value: null,
      };

      db.withTransactionSync(() => {
        const current = readProfile(db);

        if (!current || current.congregationId) {
          outcome.value = current;
          return;
        }

        const upgraded = parseStoredProfile({
          ...current,
          congregationId: newCongregationId(db),
          revision: current.revision + 1,
        });

        if (!upgraded.ok) {
          throw new ProfileRepositoryError('corrupt');
        }

        const changed = db.runSync(
          `UPDATE app_preferences
           SET value_json = ?, updated_at = ?
           WHERE key = ?`,
          JSON.stringify(upgraded.value),
          Date.now(),
          PROFILE_KEY,
        );

        if (changed.changes !== 1) {
          throw new ProfileRepositoryError('storage');
        }

        outcome.value = upgraded.value;
      });

      return outcome.value;
    });
  },

  save(draft, expectedRevision) {
    return safely<LocalProfile>(() => {
      const db = database();
      const outcome: { profile?: LocalProfile } = {};

      db.withTransactionSync(() => {
        const current = readProfile(db);

        if (
          (current?.revision ?? null) !== expectedRevision
        ) {
          throw new ProfileRepositoryError('conflict');
        }

        const profile: LocalProfile = {
          ...draft,
          recordVersion: 1,
          interfaceLanguage: 'en',
          revision: (current?.revision ?? 0) + 1,
          congregationId:
            current?.congregationId ?? newCongregationId(db),
        };

        const validated = parseStoredProfile(profile);

        if (!validated.ok) {
          throw new ProfileRepositoryError('corrupt');
        }

        db.runSync(
          `INSERT INTO app_preferences
             (key, value_json, updated_at)
           VALUES (?, ?, ?)
           ON CONFLICT(key) DO UPDATE SET
             value_json = excluded.value_json,
             updated_at = excluded.updated_at`,
          PROFILE_KEY,
          JSON.stringify(validated.value),
          Date.now(),
        );

        rescheduleImportedMeetings(db, validated.value, current);

        const saved = readProfile(db);

        if (!saved) {
          throw new ProfileRepositoryError('corrupt');
        }

        outcome.profile = saved;
      });

      if (!outcome.profile) {
        throw new ProfileRepositoryError('storage');
      }

      return outcome.profile;
    });
  },
};