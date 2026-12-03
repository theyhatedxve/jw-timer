import * as DocumentPicker from 'expo-document-picker';
import { File, FileMode, Paths } from 'expo-file-system';
import { MAX_SCHEDULE_FILE_BYTES } from '../domain/assignments/scheduleFile';
import { isPrivateScheduleCacheUri } from '../domain/assignments/receivedSchedule';

export const receivedScheduleFiles = {
  async read(): Promise<Uint8Array | null> {
    const result = await DocumentPicker.getDocumentAsync({ type: '*/*', multiple: false, copyToCacheDirectory: true });
    if (result.canceled) return null;
    const asset = result.assets[0];
    if (!asset || !isPrivateScheduleCacheUri(asset.uri, Paths.cache.uri)) throw new Error('The selected schedule could not be read safely.');
    const file = new File(asset.uri);
    try {
      if (!/\.jwtschedule$/i.test(asset.name) || asset.name.length > 160) throw new Error('Select a JW Timer .jwtschedule file.');
      if (!file.exists || !Number.isSafeInteger(file.size) || file.size < 1 || file.size > MAX_SCHEDULE_FILE_BYTES) {
        throw new Error('The schedule file is empty or too large.');
      }
      const handle = file.open(FileMode.ReadOnly);
      try {
        const bytes = await handle.readBytes(MAX_SCHEDULE_FILE_BYTES + 1);
        if (bytes.length < 1 || bytes.length > MAX_SCHEDULE_FILE_BYTES) throw new Error('The schedule file is empty or too large.');
        return bytes;
      } finally { handle.close(); }
    } finally {
      try { if (file.exists) file.delete(); }
      catch { /* The copied cache file is temporary; cleanup must not hide the import result. */ }
    }
  },
};
