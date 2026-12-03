import { Text, View } from 'react-native';
import type { ScheduleFile } from '../../backend/domain/assignments/scheduleFile';
import { TASK_SLOTS } from '../../backend/domain/assignments/assignments';
import { assignmentsEn } from '../../constants/strings/assignmentsEn';
import { receivedSchedulesEn as text } from '../../constants/strings/receivedSchedulesEn';

export function receivedScheduleDate(date: string): string {
  return new Intl.DateTimeFormat('en', { dateStyle: 'full', timeZone: 'UTC' })
    .format(new Date(date + 'T12:00:00Z'));
}

export default function ReceivedScheduleContent({ schedule }: { readonly schedule: ScheduleFile }) {
  return <View className="gap-app-medium">
    <View className="gap-app-small">
      <Text accessibilityRole="header" className="text-app-title font-bold text-app-text">{schedule.congregationName}</Text>
      <Text className="text-app-body font-semibold text-app-text">{assignmentsEn[schedule.meetingType]} · {receivedScheduleDate(schedule.meetingDate)}</Text>
      <Text className="text-sm text-app-secondary">{text.revision(schedule.revision)} · {text.viewOnly}</Text>
    </View>
    <View className="overflow-hidden rounded-app-card border border-app-divider bg-app-surface">
      {TASK_SLOTS.map((slot, index) => <View key={slot.key} className={'gap-1 p-app-medium ' + (index > 0 ? 'border-t border-app-divider' : '')}>
        <Text className="text-sm text-app-secondary">{slot.label}</Text>
        <Text className="text-app-body font-bold text-app-text">{schedule.assignments[slot.key] ?? assignmentsEn.notAssigned}</Text>
      </View>)}
    </View>
  </View>;
}
