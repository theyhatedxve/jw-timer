import type {
  NavigatorScreenParams,
} from '@react-navigation/native';

import type { MeetingDraft } from '../../backend/domain/meetings/meeting.types';
import type { CoVisitOptions } from '../../backend/domain/meetings/coVisitProgram';

export type MainTabParamList = {
  Home: undefined;
  Meetings: { meetingId?: string; requestId?: string; reminderDate?: string; reminderType?: 'midweek' | 'weekend' } | undefined;
  Timer: TimerProgramRequest | undefined;
  SettingsTab: undefined;
};

export interface TimerProgramRequest {
  readonly meetingId: string;
  readonly requestId: string;
  readonly coVisit?: CoVisitOptions;
  readonly previewRevision?: number;
}

export type RootStackParamList = {
  About: undefined;
  AppUpdates: undefined;
  MeetingReminders: undefined;
  Appearance: undefined;
  FullscreenTimerSettings: undefined;
  NativewindPreview: undefined;
  Onboarding: undefined;
  SetupProfile: undefined;
  Main: NavigatorScreenParams<MainTabParamList> | undefined;
  Settings: undefined;
  MeetingPrograms: undefined;
  EditProfile: undefined;
  AssignedTasks: undefined;
  AssignmentPublishers: undefined;
  AssignmentPreview: { meetingType: 'midweek' | 'weekend'; meetingDate: string };
  MeetingAssignmentsView: { meetingType: 'midweek' | 'weekend'; meetingDate: string };
  ReceivedSchedules: undefined;
  ReceivedScheduleDetail: { scheduleId: string };
  PracticeTimer: TimerProgramRequest | undefined;
  Diagnostics: undefined;
  MeetingEditor: {
    meetingId?: string;
    importDraft?: MeetingDraft;
    importKey?: string;
  } | undefined;
  WorkbookImport: undefined;
  Backups: undefined;
  BackupChecks: undefined;
};

declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
