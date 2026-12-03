import { scheduleFileSharing } from '../backend/files/scheduleFileSharing';
import { assignmentService } from '../backend/services/assignmentService';
import { createScheduleFileService } from '../backend/services/scheduleFileService';
import { profileService } from './profileDependencies';

export const scheduleFileService = createScheduleFileService({
  load(saved) {
    const profile = profileService.load();
    if (!profile.ok || !profile.value) throw new Error('Complete the congregation profile before sharing assignments.');
    return {
      schedule: assignmentService.getSchedule(saved.meetingType, saved.meetingDate),
      publishers: assignmentService.listPublishers(),
      congregationName: profile.value.name,
    };
  },
}, scheduleFileSharing);
