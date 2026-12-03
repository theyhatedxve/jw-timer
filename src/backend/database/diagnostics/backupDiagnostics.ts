import { openDatabaseSync } from 'expo-sqlite';

import {
  APP_SCHEMA_MIGRATIONS,
  migrationChecksum,
} from '../appDatabase';

import { createBackupRepository } from '../repositories/backupRepository';
import { createMeetingRepository } from '../repositories/meetingRepository';
import { createAssignmentRepository } from '../repositories/assignmentRepository';
import { createReceivedScheduleRepository } from '../repositories/receivedScheduleRepository';
import { classifyReceivedImport } from '../../domain/assignments/receivedSchedule';
import { decodeScheduleFile } from '../../domain/assignments/scheduleFile';
import { emptyTaskAssignments, validateTaskSchedule } from '../../domain/assignments/assignments';
import { backupCrypto } from '../../files/backupCrypto';

import {
  BackupFailure,
  decodeBackup,
} from '../../domain/backups/backupFormat';

import type {
  DiagnosticResult,
} from '../../services/diagnostics.types';

function requireCondition(
  condition: boolean,
  message: string,
): void {
  if (!condition) throw new Error(message);
}

async function expectRejection(
  operation: () => Promise<unknown>,
): Promise<void> {
  let rejected = false;

  try {
    await operation();
  } catch {
    rejected = true;
  }

  requireCondition(rejected, 'Invalid ciphertext was accepted.');
}

export async function runBackupChecks():
  Promise<readonly DiagnosticResult[]> {
  const results: DiagnosticResult[] = [];

  async function check(
    name: string,
    operation: () => void | Promise<void>,
  ): Promise<boolean> {
    try {
      await operation();
      results.push({
        name,
        passed: true,
        detail: 'Expected result observed.',
      });
      return true;
    } catch (error) {
      results.push({
        name,
        passed: false,
        detail: error instanceof Error
          ? error.message
          : 'Native diagnostic failed.',
      });
      return false;
    }
  }

  // Explicitly isolated. Never calls getAppDatabase().
  const db = openDatabaseSync(':memory:', {
    useNewConnection: true,
  });

  const publisherId = 'a'.repeat(32);
  const meetingId = 'b'.repeat(32);
  const sectionId = 'c'.repeat(32);
  const partId = 'd'.repeat(32);

  try {
    const initialized = await check('Create isolated fixture', () => {
      db.execSync('PRAGMA foreign_keys = ON');

      db.withTransactionSync(() => {
        db.execSync(`
          CREATE TABLE schema_migrations (
            version INTEGER PRIMARY KEY CHECK (version >= 1),
            checksum TEXT NOT NULL,
            applied_at INTEGER NOT NULL
          );
        `);

        for (const migration of APP_SCHEMA_MIGRATIONS) {
          db.execSync(migration.sql);

          db.runSync(
            `INSERT INTO schema_migrations
             (version, checksum, applied_at) VALUES (?, ?, ?)`,
            migration.version,
            migrationChecksum(migration.sql),
            1,
          );
        }

        db.runSync(
          `INSERT INTO app_preferences
           (key, value_json, updated_at) VALUES (?, ?, ?)`,
          'local_profile',
          JSON.stringify({
            name: 'Backup Diagnostic',
            timezone: 'Asia/Manila',
            programLanguage: 'en',
            interfaceLanguage: 'en',
            recordVersion: 1,
            revision: 1,
          }),
          1,
        );

        db.runSync(
          `INSERT INTO local_publishers
           (id, display_name, is_active, revision,
            created_at, updated_at)
           VALUES (?, ?, 1, 1, 1, 1)`,
          publisherId,
          'Original publisher',
        );

        db.runSync(
          `INSERT INTO local_publisher_roles
           (publisher_id, role_code) VALUES (?, ?)`,
          publisherId,
          'sound',
        );

        db.runSync(
          `INSERT INTO local_meeting_drafts
           (id, title, meeting_type, meeting_date,
            start_local_time, end_local_time,
            timezone, program_language, revision,
            created_at, updated_at, import_source_json)
           VALUES (?, ?, 'midweek', '2026-11-25',
                   '18:30', '20:00', 'Asia/Manila',
                   'en', 1, 1, 1, NULL)`,
          meetingId,
          'Original meeting',
        );

        db.runSync(
          `INSERT INTO local_meeting_sections
           (id, meeting_id, position, title)
           VALUES (?, ?, 0, ?)`,
          sectionId,
          meetingId,
          'Diagnostic section',
        );

        db.runSync(
          `INSERT INTO local_meeting_parts
           (id, meeting_id, section_id, position,
            title, kind, duration_seconds, is_timed)
           VALUES (?, ?, ?, 0, ?, 'talk', 600, 1)`,
          partId,
          meetingId,
          sectionId,
          'Diagnostic part',
        );

        db.runSync(
          `INSERT INTO local_technical_duties
           (meeting_id, duty_key, publisher_id,
            revision, updated_at)
           VALUES (?, 'sound-operator', ?, 1, 1)`,
          meetingId,
          publisherId,
        );
      });
    });

    if (!initialized) return results;

    const repository = createBackupRepository(() => db);
    const original = repository.capture();
    const originalToken = repository.token();

    const replacement = decodeBackup(JSON.stringify({
      ...original,
      tables: {
        ...original.tables,
        local_publishers: original.tables.local_publishers.map(
          row => ({ ...row, display_name: 'Restored publisher' }),
        ),
        local_meeting_drafts:
          original.tables.local_meeting_drafts.map(
            row => ({ ...row, title: 'Restored meeting' }),
          ),
      },
    }));

    const password = 'Diagnostic-only-passphrase';
    const plaintext = JSON.stringify(original);
    const ciphertext: { value?: Uint8Array } = {};

    const cryptoReady = await check(
      'Native encrypted backup round trip',
      async () => {
        ciphertext.value = await backupCrypto.encrypt(
          plaintext,
          password,
        );

        const decrypted = await backupCrypto.decrypt(
          ciphertext.value,
          password,
        );

        requireCondition(
          decrypted === plaintext,
          'Decrypted backup differs from its input.',
        );
      },
    );

    if (cryptoReady && ciphertext.value) {
      const encrypted = ciphertext.value;

      await check('Reject wrong password', async () => {
        await expectRejection(() =>
          backupCrypto.decrypt(
            encrypted,
            'Different-diagnostic-password',
          ),
        );
      });

      await check('Reject modified authentication tag', async () => {
        const modified = encrypted.slice();
        const last = modified.length - 1;

        modified[last] = (modified[last] ?? 0) ^ 1;

        await expectRejection(() =>
          backupCrypto.decrypt(modified, password),
        );
      });
    }

    await check('Preview validates without replacing records', () => {
      const summary = repository.prepare(replacement);

      requireCondition(
        summary.meetings === 1 &&
        summary.publishers === 1 &&
        summary.assignments === 1,
        'Preview counts are incorrect.',
      );

      requireCondition(
        repository.token() === originalToken,
        'Preview modified the fixture.',
      );
    });

    await check('Late restore failure rolls back all records', () => {
      db.execSync(`
        CREATE TEMP TRIGGER backup_restore_abort
        BEFORE INSERT ON local_technical_duties
        BEGIN
          SELECT CASE WHEN
            NOT EXISTS (
              SELECT 1 FROM local_publishers
              WHERE display_name = 'Restored publisher'
            )
            OR NOT EXISTS (
              SELECT 1 FROM local_meeting_drafts
              WHERE title = 'Restored meeting'
            )
          THEN RAISE(ABORT, 'WRONG_FAILURE_POINT') END;

          SELECT RAISE(ABORT, 'EXPECTED_RESTORE_ABORT');
        END;
      `);

      try {
        let failure = '';

        try {
          repository.restore(replacement, originalToken);
        } catch (error) {
          failure = String(error);
        }

        requireCondition(
          failure.includes('EXPECTED_RESTORE_ABORT'),
          'Restore did not fail at the intended final insert.',
        );

        requireCondition(
          repository.token() === originalToken,
          'Failed restore changed original records.',
        );

        // Reuses integrity, foreign-key, and domain validation.
        repository.capture();
      } finally {
        db.execSync('DROP TRIGGER IF EXISTS backup_restore_abort');
      }
    });

    await check('Successful restore replaces fixture records', () => {
      repository.restore(replacement, repository.token());

      const restored = repository.capture();

      requireCondition(
        restored.tables.local_publishers[0]?.display_name ===
          'Restored publisher',
        'Publisher was not restored.',
      );

      requireCondition(
        restored.tables.local_meeting_drafts[0]?.title ===
          'Restored meeting',
        'Meeting was not restored.',
      );

      requireCondition(
        restored.tables.local_technical_duties[0]?.publisher_id ===
          publisherId,
        'Assignment was not restored.',
      );
    });

    await check('Reject stale restore preview without changes', () => {
      const oldToken = repository.token();

      db.runSync(
        'UPDATE local_meeting_drafts SET title = ? WHERE id = ?',
        'Changed after preview',
        meetingId,
      );

      const changedToken = repository.token();
      let rejected = false;

      try {
        repository.restore(original, oldToken);
      } catch (error) {
        rejected =
          error instanceof BackupFailure &&
          error.code === 'changed';
      }

      requireCondition(rejected, 'Stale preview was accepted.');

      requireCondition(
        repository.token() === changedToken,
        'Rejected restore modified current records.',
      );
    });

    await check('Retired assignments survive meeting edits and backup restore', () => {
      db.runSync(
        `INSERT INTO local_part_assignments
           (meeting_id, part_id, role_code, publisher_id, revision, updated_at)
         VALUES (?, ?, 'sound', ?, 2, 123)`,
        meetingId, partId, publisherId,
      );

      const before = repository.capture();
      const meetings = createMeetingRepository(() => db);
      const current = meetings.get(meetingId);
      if (!current.ok || !current.value) throw new Error('Fixture meeting missing.');

      const saved = meetings.save({
        ...current.value.draft,
        startLocalTime: null,
        endLocalTime: null,
        sections: current.value.draft.sections.map(section => ({
          ...section,
          parts: section.parts.filter(part => part.id !== partId),
        })),
      }, { id: meetingId, revision: current.value.revision });

      if (!saved.ok) throw new Error(saved.error.message);

      const archived = repository.capture();
      requireCondition(
        archived.tables.local_part_assignments.length === 0 &&
          archived.tables.local_meeting_parts.length === 0 &&
          archived.tables.local_meeting_drafts[0]?.start_local_time === null &&
          JSON.stringify(archived.tables.legacy_part_assignments_v6) ===
            JSON.stringify(before.tables.local_part_assignments) &&
          JSON.stringify(archived.tables.local_technical_duties) ===
            JSON.stringify(before.tables.local_technical_duties),
        'Meeting edit did not preserve the historical records.',
      );

      repository.restore(before, repository.token());
      requireCondition(
        JSON.stringify(repository.capture().tables.local_part_assignments) ===
          JSON.stringify(before.tables.local_part_assignments),
        'The earlier backup did not restore the original assignment.',
      );

      repository.restore(archived, repository.token());
      requireCondition(
        JSON.stringify(repository.capture().tables.legacy_part_assignments_v6) ===
          JSON.stringify(archived.tables.legacy_part_assignments_v6),
        'The archived assignment did not survive restore.',
      );
    });
    await check('Schema 9 upgrade preserves publishers and migration history', () => {
      const upgrade = openDatabaseSync(':memory:', { useNewConnection: true });
      try {
        upgrade.execSync(`PRAGMA foreign_keys = ON;
          CREATE TABLE schema_migrations (version INTEGER PRIMARY KEY, checksum TEXT, applied_at INTEGER);`);
        for (const migration of APP_SCHEMA_MIGRATIONS.filter(value => value.version <= 9)) {
          upgrade.execSync(migration.sql);
          upgrade.runSync('INSERT INTO schema_migrations VALUES (?, ?, 1)', migration.version, migrationChecksum(migration.sql));
        }
        upgrade.runSync(`INSERT INTO local_publishers
          (id, display_name, is_active, revision, created_at, updated_at) VALUES (?, 'Upgrade publisher', 1, 3, 1, 1)`, publisherId);
        const before = JSON.stringify(upgrade.getAllSync('SELECT * FROM schema_migrations ORDER BY version'));
        const migration = APP_SCHEMA_MIGRATIONS.find(value => value.version === 10);
        if (!migration) throw new Error('Assignment migration missing.');
        upgrade.withTransactionSync(() => {
          upgrade.execSync(migration.sql);
          upgrade.runSync('INSERT INTO schema_migrations VALUES (?, ?, 1)', migration.version, migrationChecksum(migration.sql));
        });
        requireCondition(JSON.stringify(upgrade.getAllSync('SELECT * FROM schema_migrations WHERE version <= 9 ORDER BY version')) === before,
          'Upgrade changed applied migration history.');
        requireCondition(upgrade.getFirstSync<{ revision: number }>('SELECT revision FROM local_publishers WHERE id = ?', publisherId)?.revision === 3,
          'Upgrade changed an existing publisher.');
        requireCondition(createAssignmentRepository(() => upgrade).listHistory().length === 0,
          'Upgrade did not create empty assignment storage.');
        const local = validateTaskSchedule(createAssignmentRepository(() => upgrade).saveSchedule({ meetingType: 'midweek', meetingDate: '2026-12-09',
          assignments: { ...emptyTaskAssignments(), timer: publisherId } }, null));
        const versionTenHistory = JSON.stringify(upgrade.getAllSync('SELECT * FROM schema_migrations ORDER BY version'));
        const receivedMigration = APP_SCHEMA_MIGRATIONS.find(value => value.version === 11);
        if (!receivedMigration) throw new Error('Received schedule migration missing.');
        upgrade.withTransactionSync(() => {
          upgrade.execSync(receivedMigration.sql);
          upgrade.runSync('INSERT INTO schema_migrations VALUES (?, ?, 1)', receivedMigration.version, migrationChecksum(receivedMigration.sql));
        });
        requireCondition(JSON.stringify(upgrade.getAllSync('SELECT * FROM schema_migrations WHERE version <= 10 ORDER BY version')) === versionTenHistory &&
          JSON.stringify(createAssignmentRepository(() => upgrade).listHistory()) === JSON.stringify([local]) &&
          createReceivedScheduleRepository(() => upgrade).list().length === 0,
          'Schema 11 upgrade changed applied history or owned assignments.');
      } finally { upgrade.closeSync(); }
    });
    await check('Assignment transactions, cooldown, backup and legacy restore', () => {
      const assignments = createAssignmentRepository(() => db);
      const initial = repository.capture();
      const first = assignments.saveSchedule({ meetingType: 'midweek', meetingDate: '2026-12-02',
        assignments: { ...emptyTaskAssignments(), timer: publisherId } }, null);
      const baseline = repository.token();
      const rejects = (operation: () => unknown) => {
        let rejected = false;
        try { operation(); } catch { rejected = true; }
        requireCondition(rejected, 'Invalid assignment operation was accepted.');
        requireCondition(repository.token() === baseline, 'Rejected operation changed durable data.');
      };
      rejects(() => assignments.saveSchedule({ meetingType: 'weekend', meetingDate: '2026-12-08',
        assignments: { ...emptyTaskAssignments(), 'sound-operator': publisherId } }, null));
      rejects(() => assignments.saveSchedule({ ...first,
        assignments: { ...first.assignments, 'mic-server-1': publisherId } }, first.revision));
      rejects(() => assignments.saveSchedule(first, 0));
      db.execSync(`CREATE TEMP TRIGGER assignment_save_abort BEFORE INSERT ON local_task_assignments
        WHEN NEW.slot_key = 'timer' BEGIN SELECT RAISE(ABORT, 'EXPECTED_ASSIGNMENT_ABORT'); END;`);
      try {
        rejects(() => assignments.saveSchedule(first, first.revision));
      } finally {
        db.execSync('DROP TRIGGER IF EXISTS assignment_save_abort');
      }
      const second = assignments.saveSchedule({ meetingType: 'weekend', meetingDate: '2026-12-09',
        assignments: { ...emptyTaskAssignments(), 'sound-operator': publisherId } }, null);
      const person = assignments.listPublishers().find(value => value.id === publisherId);
      requireCondition(Boolean(person), 'Publisher missing.');
      if (!person) return;
      assignments.savePublisher({ ...person, isActive: false });
      let stalePublisherRejected = false;
      try { assignments.savePublisher({ ...person, displayName: 'Stale edit' }); }
      catch { stalePublisherRejected = true; }
      requireCondition(stalePublisherRejected, 'Stale publisher edit was accepted.');
      // Deactivation does not prevent saving existing historical assignments unchanged.
      assignments.saveSchedule(second, second.revision);
      const taskBackup = repository.capture();
      requireCondition(taskBackup.version === 4 && taskBackup.taskSchedules?.length === 2,
        'Assignment snapshots missing from backup.');
      repository.prepare(taskBackup);
      const beforeInvalidRestore = repository.token();
      let invalidReferenceRejected = false;
      try {
        repository.prepare({ ...taskBackup, taskSchedules: [{ ...first,
          assignments: { ...emptyTaskAssignments(), timer: 'e'.repeat(32) } }] });
      } catch { invalidReferenceRejected = true; }
      requireCondition(invalidReferenceRejected && repository.token() === beforeInvalidRestore,
        'Invalid assignment backup was accepted or changed current data.');
      repository.restore(initial, repository.token());
      requireCondition(assignments.listHistory().length === 0, 'Restore retained unrelated newer assignments.');
      repository.restore(taskBackup, repository.token());
      requireCondition(assignments.listHistory().length === 2 && !assignments.listPublishers()
        .find(value => value.id === publisherId)?.isActive, 'Assignment backup round trip failed.');
      const { taskSchedules: omitted, receivedSchedules: omittedReceived, ...legacy } = initial;
      void omitted;
      void omittedReceived;
      repository.restore(decodeBackup(JSON.stringify({ ...legacy, version: 2 })), repository.token());
      requireCondition(assignments.listHistory().length === 0, 'Legacy restore did not clear new assignment records.');
      repository.restore(taskBackup, repository.token());
      const { syncDrafts: omittedDrafts, ...versionOne } = legacy;
      void omittedDrafts;
      repository.restore(decodeBackup(JSON.stringify({ ...versionOne, version: 1 })), repository.token());
      requireCondition(assignments.listHistory().length === 0, 'Version 1 restore retained new assignment records.');
    });
    await check('Received schedules stay isolated, revision guarded and compatible with backups', () => {
      const received = createReceivedScheduleRepository(() => db);
      const assignments = createAssignmentRepository(() => db);
      const localSchedule = validateTaskSchedule(assignments.saveSchedule({ meetingType: 'midweek', meetingDate: '2026-12-09',
        assignments: { ...emptyTaskAssignments(), timer: publisherId } }, null));
      const initial = repository.capture();
      requireCondition(initial.taskSchedules?.length === 1 &&
        JSON.stringify(initial.taskSchedules[0]) === JSON.stringify(localSchedule),
        'Received diagnostic must start with a nonempty owned assignment schedule.');
      const owned = () => JSON.stringify({ publishers: repository.capture().tables.local_publishers,
        tasks: repository.capture().taskSchedules });
      const ownedBefore = owned();
      const incoming = decodeScheduleFile(JSON.stringify({ format: 'jw-timer-schedule', version: 1,
        scheduleId: 'e'.repeat(32), revision: 1, congregationName: 'Received Congregation',
        meetingType: 'midweek', meetingDate: '2026-12-09', assignments: { ...emptyTaskAssignments(), timer: 'External Publisher' } }));
      const first = received.commit(incoming, null);
      const unchanged = repository.token();
      const rejectUnchanged = (operation: () => unknown) => {
        let rejected = false;
        try { operation(); } catch { rejected = true; }
        requireCondition(rejected && repository.token() === unchanged, 'Rejected import changed records.');
      };
      requireCondition(classifyReceivedImport(incoming, first) === 'duplicate', 'Duplicate snapshot classification failed.');
      rejectUnchanged(() => received.commit(incoming, first.token));
      rejectUnchanged(() => received.commit({ ...incoming, congregationName: 'Conflicting same revision' }, first.token));
      rejectUnchanged(() => received.commit({ ...incoming, revision: 2 }, null));
      db.execSync(`CREATE TEMP TRIGGER received_import_abort BEFORE INSERT ON local_received_schedules
        BEGIN SELECT RAISE(ABORT, 'EXPECTED_RECEIVED_ABORT'); END;`);
      try { rejectUnchanged(() => received.commit({ ...incoming, revision: 2 }, first.token)); }
      finally { db.execSync('DROP TRIGGER IF EXISTS received_import_abort'); }
      const second = received.commit({ ...incoming, revision: 2, congregationName: 'Updated received name' }, first.token);
      let staleDelete = false;
      try { received.delete(first); } catch { staleDelete = true; }
      requireCondition(staleDelete && received.get(incoming.scheduleId)?.token === second.token, 'Stale deletion removed a newer copy.');
      let olderRejected = false;
      try { received.commit(incoming, second.token); } catch { olderRejected = true; }
      requireCondition(olderRejected && owned() === ownedBefore, 'Received updates changed local publishers or assignments.');
      received.delete(second);
      const reimported = received.commit(second.schedule, null);
      const afterReimport = repository.token();
      let oldReceiptDeleteRejected = false;
      try { received.delete(second); } catch { oldReceiptDeleteRejected = true; }
      let oldPreviewRejected = false;
      try { received.commit({ ...second.schedule, revision: 3 }, second.token); }
      catch { oldPreviewRejected = true; }
      requireCondition(reimported.schedule.revision === second.schedule.revision && reimported.token !== second.token &&
        oldReceiptDeleteRejected && oldPreviewRejected && repository.token() === afterReimport && owned() === ownedBefore,
        'Delete and reimport of the same revision reused a stale receipt or changed local assignments.');
      const captured = repository.capture();
      requireCondition(captured.version === 4 && captured.receivedSchedules?.length === 1 &&
        repository.prepare(captured).receivedSchedules === 1, 'Backup v4 omitted received schedules.');
      received.delete(reimported);
      requireCondition(received.list().length === 0 && owned() === ownedBefore, 'Received deletion changed local records.');
      repository.restore(captured, repository.token());
      requireCondition(received.get(incoming.scheduleId)?.schedule.revision === 2 &&
        JSON.stringify(assignments.listHistory()) === JSON.stringify([localSchedule]) && owned() === ownedBefore,
        'Received backup round trip failed or changed the nonempty owned assignment schedule.');
      const { receivedSchedules: omittedReceived, ...versionThree } = captured;
      void omittedReceived;
      repository.restore(decodeBackup(JSON.stringify({ ...versionThree, version: 3 })), repository.token());
      requireCondition(received.list().length === 0 &&
        JSON.stringify(assignments.listHistory()) === JSON.stringify([localSchedule]) && owned() === ownedBefore,
        'Version 3 restore retained received schedules or changed the nonempty owned assignment schedule.');
      const { receivedSchedules: omittedInitialReceived, taskSchedules: omittedTasks, ...versionTwo } = initial;
      void omittedInitialReceived;
      void omittedTasks;
      repository.restore(captured, repository.token());
      repository.restore(decodeBackup(JSON.stringify({ ...versionTwo, version: 2 })), repository.token());
      requireCondition(received.list().length === 0, 'Version 2 restore retained received schedules.');
      const { syncDrafts: omittedSync, ...versionOne } = versionTwo;
      void omittedSync;
      repository.restore(captured, repository.token());
      repository.restore(decodeBackup(JSON.stringify({ ...versionOne, version: 1 })), repository.token());
      requireCondition(received.list().length === 0, 'Version 1 restore retained received schedules.');
    });
  } catch {
    results.push({
      name: 'Diagnostic setup or fixture validation',
      passed: false,
      detail: 'The isolated diagnostic could not finish.',
    });
  } finally {
    await check('Close isolated database', () => db.closeSync());
  }

  return results;
}
