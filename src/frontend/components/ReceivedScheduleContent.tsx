import { Text, View } from 'react-native';

import type { ScheduleFile } from '../../backend/domain/assignments/scheduleFile';
import { TASK_SLOTS } from '../../backend/domain/assignments/assignments';
import { assignmentsEn } from '../../constants/strings/assignmentsEn';
import { receivedSchedulesEn as text } from '../../constants/strings/receivedSchedulesEn';
import { homeTheme } from '../../constants/homeTheme';
import { useAppTheme } from '../context/AppearanceContext';

export function receivedScheduleDate(date: string): string {
  return new Intl.DateTimeFormat('en', { dateStyle: 'full', timeZone: 'UTC' })
    .format(new Date(date + 'T12:00:00Z'));
}

export default function ReceivedScheduleContent({ schedule }: { readonly schedule: ScheduleFile }) {
  const { resolved } = useAppTheme();
  const heroColors = homeTheme[resolved];

  return (
    <View className="gap-app-medium">
      <View
        className="gap-app-small p-app-large"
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
              {assignmentsEn[schedule.meetingType]}
            </Text>
          </View>
          <Text className="text-xs font-semibold" style={{ color: heroColors.detail }}>
            {text.revision(schedule.revision)} · {text.viewOnly}
          </Text>
        </View>
        <Text accessibilityRole="header" className="text-2xl font-extrabold" style={{ color: heroColors.heroText }}>
          {schedule.congregationName}
        </Text>
        <Text className="text-sm font-medium" style={{ color: heroColors.detail }}>
          {receivedScheduleDate(schedule.meetingDate)}
        </Text>
      </View>

      <View className="overflow-hidden rounded-app-card border border-app-divider bg-app-surface">
        {TASK_SLOTS.map((slot, index) => {
          const assigned = schedule.assignments[slot.key];
          return (
            <View
              key={slot.key}
              className={
                'flex-row items-center gap-app-medium px-app-medium py-3 ' +
                (index > 0 ? 'border-t border-app-divider' : '')
              }
            >
              <View
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: assigned ? heroColors.accent : heroColors.badge }}
              />
              <View className="flex-1 gap-0.5">
                <Text className="text-xs text-app-secondary">{slot.label}</Text>
                <Text className={assigned ? 'text-app-body font-bold text-app-text' : 'text-sm text-app-secondary'}>
                  {assigned ?? assignmentsEn.notAssigned}
                </Text>
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}
