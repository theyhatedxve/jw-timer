import { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import {
  emptyTaskAssignments,
  TASK_SLOTS,
  type TaskAssignments,
  type TaskSlot,
} from '../../backend/domain/assignments/assignments';
import type { MeetingType } from '../../backend/domain/meetings/meeting.types';
import { assignmentService } from '../../backend/services/assignmentService';
import { receivedScheduleService } from '../../bootstrap/receivedScheduleDependencies';
import { homeTheme } from '../../constants/homeTheme';
import { assignmentsEn } from '../../constants/strings/assignmentsEn';
import { homeEn } from '../../constants/strings/homeEn';
import AppButton from '../components/common/AppButton';
import AppCard from '../components/common/AppCard';
import AppIcon, { type AppIconName } from '../components/common/AppIcon';
import AppScreen from '../components/common/AppScreen';
import { useAppTheme } from '../context/AppearanceContext';
import { useLocalProfile } from '../hooks/useLocalProfile';
import type { RootStackParamList } from '../navigation/types';

export interface MeetingAssignmentsSnapshot {
  readonly meetingType: MeetingType;
  readonly meetingDate: string;
  readonly congregationName: string;
  readonly assignments: TaskAssignments;
  readonly assignedCount: number;
  readonly source: 'local' | 'received' | 'none';
}

export const TASK_SLOT_ICONS: Record<TaskSlot, AppIconName> = {
  'mic-server-1': 'microphone',
  'mic-server-2': 'microphone',
  timer: 'timer',
  'microphone-adjuster': 'microphoneAdjuster',
  'laptop-operator': 'laptop',
  'sound-operator': 'speaker',
};

export function loadMeetingAssignmentsSnapshot(
  meetingType: MeetingType,
  meetingDate: string,
  fallbackCongregationName: string,
): MeetingAssignmentsSnapshot | null {
  try {
    const localSchedule = assignmentService.getSchedule(meetingType, meetingDate);
    if (localSchedule) {
      const publishersById = new Map(
        assignmentService.listPublishers().map(publisher => [publisher.id, publisher.displayName]),
      );
      const assignments = emptyTaskAssignments();
      let assignedCount = 0;
      for (const slot of TASK_SLOTS) {
        const publisherId = localSchedule.assignments[slot.key];
        const displayName = publisherId ? (publishersById.get(publisherId) ?? null) : null;
        assignments[slot.key] = displayName;
        if (displayName) assignedCount += 1;
      }
      return {
        meetingType,
        meetingDate,
        congregationName: fallbackCongregationName,
        assignments,
        assignedCount,
        source: 'local',
      };
    }

    const received = receivedScheduleService.list().find(
      item => item.schedule.meetingType === meetingType && item.schedule.meetingDate === meetingDate,
    );
    if (received) {
      const assignedCount = TASK_SLOTS.filter(slot => received.schedule.assignments[slot.key] !== null).length;
      return {
        meetingType,
        meetingDate,
        congregationName: received.schedule.congregationName,
        assignments: received.schedule.assignments,
        assignedCount,
        source: 'received',
      };
    }

    return {
      meetingType,
      meetingDate,
      congregationName: fallbackCongregationName,
      assignments: emptyTaskAssignments(),
      assignedCount: 0,
      source: 'none',
    };
  } catch {
    return null;
  }
}

function formatFullDate(date: string): string {
  return new Intl.DateTimeFormat('en', { dateStyle: 'full', timeZone: 'UTC' })
    .format(new Date(date + 'T12:00:00Z'));
}

type Props = NativeStackScreenProps<RootStackParamList, 'MeetingAssignmentsView'>;

export default function MeetingAssignmentsViewScreen({ route }: Props) {
  const { meetingType, meetingDate } = route.params;
  const { palette, resolved } = useAppTheme();
  const { state: profileState } = useLocalProfile();
  const heroColors = homeTheme[resolved];
  const fallbackCongregation =
    profileState.status === 'ready' && profileState.profile ? profileState.profile.name : homeEn.profile;

  const [snapshot, setSnapshot] = useState<MeetingAssignmentsSnapshot | null>(() =>
    loadMeetingAssignmentsSnapshot(meetingType, meetingDate, fallbackCongregation),
  );

  const reload = useCallback(() => {
    setSnapshot(loadMeetingAssignmentsSnapshot(meetingType, meetingDate, fallbackCongregation));
  }, [meetingType, meetingDate, fallbackCongregation]);

  useFocusEffect(useCallback(() => {
    reload();
  }, [reload]));

  if (!snapshot) {
    return (
      <AppScreen>
        <AppCard>
          <Text accessibilityRole="alert" className="text-app-body text-app-danger">
            {assignmentsEn.error}
          </Text>
          <AppButton label={assignmentsEn.retry} onPress={reload} />
        </AppCard>
      </AppScreen>
    );
  }

  return (
    <AppScreen>
      <View
        className="gap-app-medium p-app-large"
        style={{
          backgroundColor: heroColors.hero,
          borderColor: heroColors.badge,
          borderWidth: 1,
          borderRadius: homeTheme.heroRadius,
        }}
      >
        <View className="flex-row flex-wrap items-center justify-between gap-app-small">
          <View className="rounded-full px-3 py-1" style={{ backgroundColor: heroColors.badge }}>
            <Text className="text-xs font-bold uppercase tracking-wide" style={{ color: heroColors.accent }}>
              {assignmentsEn[snapshot.meetingType]}
            </Text>
          </View>
          <View className="rounded-full px-3 py-1" style={{ backgroundColor: heroColors.badge }}>
            <Text className="text-xs font-semibold" style={{ color: heroColors.detail }}>
              {homeEn.viewOnly}
            </Text>
          </View>
        </View>

        <View className="gap-1">
          <Text accessibilityRole="header" className="text-2xl font-extrabold" style={{ color: heroColors.heroText }}>
            {snapshot.congregationName}
          </Text>
          <Text className="text-sm font-semibold" style={{ color: heroColors.detail }}>
            {formatFullDate(snapshot.meetingDate)}
          </Text>
        </View>

        <View
          className="flex-row items-center justify-between pt-3"
          style={{ borderTopWidth: 1, borderTopColor: heroColors.badge }}
        >
          <View className="flex-row items-center gap-1.5">
            {TASK_SLOTS.map(slot => (
              <View
                key={slot.key}
                className="h-2.5 w-2.5 rounded-full"
                style={{
                  backgroundColor: snapshot.assignments[slot.key] ? heroColors.accent : heroColors.badge,
                }}
              />
            ))}
          </View>
          <Text className="text-xs font-bold tabular-nums" style={{ color: heroColors.heroText }}>
            {assignmentsEn.assignedCount(snapshot.assignedCount)}
          </Text>
        </View>
      </View>

      <View className="gap-app-small">
        <Text
          accessibilityRole="header"
          className="px-1 text-xs font-bold uppercase tracking-wide text-app-secondary"
        >
          {assignmentsEn.assignments}
        </Text>

        {snapshot.assignedCount === 0 ? (
          <View className="rounded-app-card border border-app-divider bg-app-surface px-app-medium py-3">
            <Text className="text-sm text-app-secondary">{homeEn.noAssignmentsYet}</Text>
          </View>
        ) : null}

        <View className="overflow-hidden rounded-app-card border border-app-divider bg-app-surface">
          {TASK_SLOTS.map((slot, index) => {
            const assigned = snapshot.assignments[slot.key];
            return (
              <View
                key={slot.key}
                className={
                  'flex-row items-center gap-app-medium px-app-medium py-3.5 ' +
                  (index > 0 ? 'border-t border-app-divider' : '')
                }
              >
                <View
                  className={
                    'h-9 w-9 items-center justify-center rounded-app-button ' +
                    (assigned ? 'bg-app-selection' : 'bg-app-canvas')
                  }
                >
                  <AppIcon
                    name={TASK_SLOT_ICONS[slot.key]}
                    color={assigned ? palette.brand : palette.secondary}
                    size={18}
                  />
                </View>
                <View className="flex-1 gap-0.5">
                  <Text className="text-xs font-medium text-app-secondary">{slot.label}</Text>
                  <Text
                    className={
                      assigned
                        ? 'text-app-body font-bold text-app-text'
                        : 'text-sm italic text-app-secondary'
                    }
                  >
                    {assigned ?? assignmentsEn.notAssigned}
                  </Text>
                </View>
                {assigned ? <AppIcon name="check" color={palette.brand} size={18} /> : null}
              </View>
            );
          })}
        </View>
      </View>
    </AppScreen>
  );
}
