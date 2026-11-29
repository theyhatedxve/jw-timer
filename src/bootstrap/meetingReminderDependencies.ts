import { createMeetingReminderService } from '../backend/services/meetingReminderService';
import { reminderRepository } from '../backend/database/repositories/reminderRepository';
import { meetingNotifications } from '../backend/notifications/meetingNotifications';
import { profileService } from './profileDependencies';
import { meetingService } from './meetingDependencies';
export const meetingReminderService = createMeetingReminderService({ preference: reminderRepository,
  notifications: meetingNotifications, profile: profileService, meetings: meetingService });
