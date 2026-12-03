import { decodeScheduleFile, encodeScheduleFile } from '../domain/assignments/scheduleFile';
import {
  classifyReceivedImport, decodeReceivedScheduleBytes,
  type ReceivedSchedule, type ReceivedImportPreview,
} from '../domain/assignments/receivedSchedule';
import type { createReceivedScheduleRepository } from '../database/repositories/receivedScheduleRepository';

type Repository = ReturnType<typeof createReceivedScheduleRepository>;

export function createReceivedScheduleService(repository: Repository, files: { read(): Promise<Uint8Array | null> }) {
  let generation = 0;
  let reading = false;
  let pending: { preview: ReceivedImportPreview; incoming: string; expectedToken: string | null; kind: ReceivedImportPreview['kind'] } | null = null;
  return {
    list: repository.list,
    get: repository.get,
    delete: repository.delete,
    cancelImport(): void { generation += 1; pending = null; },
    async previewImport(): Promise<ReceivedImportPreview | null> {
      if (reading) throw new Error('A schedule file picker is already open.');
      reading = true;
      const request = ++generation;
      pending = null;
      try {
        const bytes = await files.read();
        if (request !== generation || bytes === null) return null;
        const incoming = decodeReceivedScheduleBytes(bytes);
        const current = repository.get(incoming.scheduleId);
        const preview = { kind: classifyReceivedImport(incoming, current), incoming, current };
        // Keep an independent canonical snapshot and transaction token; mutable UI values cannot change the confirmed payload.
        pending = { preview, incoming: encodeScheduleFile(incoming), expectedToken: current?.token ?? null, kind: preview.kind };
        return preview;
      } finally { reading = false; }
    },
    confirmImport(preview: ReceivedImportPreview): ReceivedSchedule {
      if (!pending || pending.preview !== preview) throw new Error('Review the schedule file again before importing.');
      const operation = pending;
      if (operation.kind !== 'new' && operation.kind !== 'replace') {
        throw new Error('This file cannot replace the received schedule.');
      }
      const saved = repository.commit(decodeScheduleFile(operation.incoming), operation.expectedToken);
      pending = null;
      return saved;
    },
  };
}
