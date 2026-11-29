import { isWeeklyMeetingSchedule, type ProfileDraft, type ProfileResult } from '../../backend/domain/profile/profile';
import { PROFILE_TEXT as text } from '../../constants/strings/profileEn';

type ProfileFailure = Extract<ProfileResult<never>, { readonly ok: false }>;

/** Present typed failures without parsing exception text or changing the editable draft. */
export function profileErrorMessage(failure: ProfileFailure | null, draft: ProfileDraft): string {
  if (!failure) return '';
  if (failure.code === 'schedule-conflict' && failure.scheduleConflict) {
    return text.scheduleConflict(failure.scheduleConflict.programTitle, failure.scheduleConflict.meetingDate);
  }
  if (failure.code === 'schedule') {
    const incomplete = (['midweek', 'weekend'] as const).filter(type =>
      draft.meetingSchedule?.[type] !== undefined && !isWeeklyMeetingSchedule(draft.meetingSchedule[type]),
    );
    if (incomplete.length) return text.incompleteSchedule(incomplete.map(type => text[type]).join(', '));
  }
  return text.errors[failure.code];
}
