import { requireOptionalNativeModule } from 'expo';
import type { ScheduleFileSharing } from '../services/scheduleFileService';

interface NativeScheduleSharing {
  shareSchedule(serialized: string, filename: string): Promise<'opened'>;
}

export const scheduleFileSharing: ScheduleFileSharing = {
  async share(serialized, filename) {
    const module = requireOptionalNativeModule<NativeScheduleSharing>('AssignmentImage');
    if (!module || typeof module.shareSchedule !== 'function') {
      throw new Error('Rebuild the Android app to enable schedule file sharing.');
    }
    return module.shareSchedule(serialized, filename);
  },
};
