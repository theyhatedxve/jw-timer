import { decodeScheduleFile, encodeScheduleFile, MAX_SCHEDULE_FILE_BYTES, type ScheduleFile } from './scheduleFile';
import { validPublisherId } from '../legacy/publisher';

export const MAX_RECEIVED_SCHEDULES = 500;
export interface ReceivedSchedule {
  readonly schedule: ScheduleFile;
  readonly receivedAt: number;
  readonly token: string;
}
export type ReceivedImportKind = 'new' | 'replace' | 'duplicate' | 'older' | 'conflict';
export interface ReceivedImportPreview {
  readonly kind: ReceivedImportKind;
  readonly incoming: ScheduleFile;
  readonly current: ReceivedSchedule | null;
}

export function classifyReceivedImport(incoming: ScheduleFile, current: ReceivedSchedule | null): ReceivedImportKind {
  if (!current) return 'new';
  if (incoming.scheduleId !== current.schedule.scheduleId) throw new Error('Schedule identities do not match.');
  if (incoming.revision < current.schedule.revision) return 'older';
  if (incoming.revision > current.schedule.revision) return 'replace';
  return encodeScheduleFile(incoming) === encodeScheduleFile(current.schedule) ? 'duplicate' : 'conflict';
}

export function validateReceivedSchedule(input: unknown): ReceivedSchedule {
  if (!input || typeof input !== 'object' || Array.isArray(input)) throw new Error('Invalid received schedule.');
  const value = input as Record<string, unknown>;
  if (Object.keys(value).length !== 3 || !Object.hasOwn(value, 'schedule') || !validPublisherId(value.token) ||
    !Number.isSafeInteger(value.receivedAt) || (value.receivedAt as number) < 0) throw new Error('Invalid received schedule metadata.');
  return {
    schedule: decodeScheduleFile(JSON.stringify(value.schedule)),
    receivedAt: value.receivedAt as number,
    token: value.token,
  };
}

/** Decode only well-formed UTF-8; platform text readers may silently replace invalid bytes. */
export function decodeReceivedScheduleBytes(bytes: Uint8Array): ScheduleFile {
  if (bytes.length < 1 || bytes.length > MAX_SCHEDULE_FILE_BYTES) throw new Error('The schedule file is empty or too large.');
  let serialized: string;
  try { serialized = new TextDecoder('utf-8', { fatal: true }).decode(bytes); }
  catch { throw new Error('The schedule file is not valid UTF-8.'); }
  return decodeScheduleFile(serialized);
}

export function isPrivateScheduleCacheUri(uri: string, cacheRoot: string): boolean {
  try {
    const value = new URL(uri);
    const root = new URL(cacheRoot);
    if (value.protocol !== 'file:' || root.protocol !== 'file:' || value.host || root.host || value.search || value.hash) return false;
    const path = decodeURIComponent(value.pathname);
    const base = `${decodeURIComponent(root.pathname).replace(/\/+$/, '')}/DocumentPicker/`;
    return path.startsWith(base) && path.length > base.length && !path.includes('\\') &&
      path.split('/').every(segment => segment !== '.' && segment !== '..');
  } catch { return false; }
}
