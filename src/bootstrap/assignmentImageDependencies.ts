import { assignmentImageFiles } from '../backend/files/assignmentImageFiles';
import { assignmentService } from '../backend/services/assignmentService';
import { createAssignmentImageService } from '../backend/services/assignmentImageService';
import { profileService } from './profileDependencies';

export const assignmentImageService = createAssignmentImageService((meetingType, meetingDate) => {
  const profile = profileService.load();
  if (!profile.ok || !profile.value) throw new Error('Complete the congregation profile before previewing assignments.');
  return {
    schedule: assignmentService.getSchedule(meetingType, meetingDate),
    publishers: assignmentService.listPublishers(),
    congregationName: profile.value.name,
  };
}, assignmentImageFiles);
