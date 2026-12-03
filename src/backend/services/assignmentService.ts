import type { MeetingType } from '../domain/meetings/meeting.types';
import { assignmentRepository } from '../database/repositories/assignmentRepository';
import {
  publisherCandidate, validateAssignmentMeeting, TASK_SLOTS,
  type TaskSlot,
} from '../domain/assignments/assignments';

export function createAssignmentService(repository: typeof assignmentRepository) {
  return {
    listPublishers: repository.listPublishers,
    listHistory: repository.listHistory,
    savePublisher: repository.savePublisher,
    saveSchedule: repository.saveSchedule,
    getSchedule(meetingType: MeetingType, meetingDate: string) {
      validateAssignmentMeeting(meetingType, meetingDate);
      return repository.listHistory().find(schedule => schedule.meetingType === meetingType &&
        schedule.meetingDate === meetingDate) ?? null;
    },
    getCandidates(meetingType: MeetingType, meetingDate: string, slot: TaskSlot) {
      validateAssignmentMeeting(meetingType, meetingDate);
      if (!TASK_SLOTS.some(task => task.key === slot)) throw new Error('Invalid task slot.');
      const history = repository.listHistory().filter(schedule =>
        schedule.meetingType !== meetingType || schedule.meetingDate !== meetingDate);
      return repository.listPublishers().map(publisher =>
        publisherCandidate(publisher, meetingType, meetingDate, slot, history))
        .sort((left, right) => Number(right.eligible) - Number(left.eligible) ||
          Number(right.recommended) - Number(left.recommended) || left.displayName.localeCompare(right.displayName));
    },
  };
}

export const assignmentService = createAssignmentService(assignmentRepository);
