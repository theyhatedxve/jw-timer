import { useEffect, useRef, useState } from 'react';
import { Alert, Pressable, Text, View } from 'react-native';
import { requireOptionalNativeModule } from 'expo';

import type { WeeklyMeetingSchedule } from '../../../backend/domain/profile/profile';
import { PROFILE_TEXT as text } from '../../../constants/strings/profileEn';
import { useAppTheme } from '../../context/AppearanceContext';
import { useProfileStyles } from '../../styles/profile/profileForm.styles';
import AppIcon from '../common/AppIcon';

interface NativeSchedulePicker {
  pickDay(selected: number, title: string, labels: readonly string[]): Promise<unknown>;
  pickTime(hour: number, minute: number): Promise<unknown>;
}

export function scheduleLabel(value: WeeklyMeetingSchedule | undefined): string {
  return value ? (text.weekdays[value.dayOfWeek - 1] ?? text.notSet) + ', ' + value.startLocalTime : text.notSet;
}

export default function MeetingScheduleFields({ label, value, disabled, onChange }: {
  readonly label: string;
  readonly value: WeeklyMeetingSchedule | undefined;
  readonly disabled: boolean;
  readonly onChange: (schedule: WeeklyMeetingSchedule | undefined) => void;
}) {
  const styles = useProfileStyles();
  const { palette } = useAppTheme();
  const [busy, setBusy] = useState(false);
  const alive = useRef(true);
  useEffect(() => { alive.current = true; return () => { alive.current = false; }; }, []);

  async function pick(field: 'day' | 'time') {
    if (busy || disabled) return;
    const native = requireOptionalNativeModule<NativeSchedulePicker>('MeetingSchedulePicker');
    if (!native) { Alert.alert(text.scheduleTitle, text.scheduleNative); return; }
    setBusy(true);
    try {
      if (field === 'day') {
        const result = await native.pickDay(value?.dayOfWeek || 1, label, text.weekdays);
        if (alive.current && typeof result === 'number' && Number.isInteger(result) && result >= 1 && result <= 7) {
          onChange({ dayOfWeek: result, startLocalTime: value?.startLocalTime ?? '' });
        }
      } else {
        const [hour = 9, minute = 0] = value?.startLocalTime
          ? value.startLocalTime.split(':').map(Number) : [];
        const result = await native.pickTime(hour, minute);
        if (alive.current && typeof result === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(result)) {
          onChange({ dayOfWeek: value?.dayOfWeek ?? 0, startLocalTime: result });
        }
      }
    } catch {
      if (alive.current) Alert.alert(text.scheduleTitle, text.schedulePickerError);
    } finally {
      if (alive.current) setBusy(false);
    }
  }

  const locked = disabled || busy;
  return (
    <View style={styles.field}>
      <Text accessibilityRole="header" style={styles.label}>{label}</Text>
      <Pressable accessibilityRole="button" accessibilityLabel={label + ', ' + text.meetingDay + ', ' + (text.weekdays[(value?.dayOfWeek ?? 0) - 1] ?? text.notSet)}
        accessibilityState={{ disabled: locked }} disabled={locked} onPress={() => { void pick('day'); }}
        style={styles.inputRow} className="active:opacity-75 disabled:opacity-50">
        <AppIcon name="meetings" color={palette.brand} size={23} />
        <Text style={styles.value}>{text.weekdays[(value?.dayOfWeek ?? 0) - 1] ?? text.chooseDay}</Text>
        <AppIcon name="chevronDown" color={palette.secondary} size={22} />
      </Pressable>
      <Pressable accessibilityRole="button" accessibilityLabel={label + ', ' + text.meetingTime + ', ' + (value?.startLocalTime || text.notSet)}
        accessibilityState={{ disabled: locked }} disabled={locked} onPress={() => { void pick('time'); }}
        style={styles.inputRow} className="active:opacity-75 disabled:opacity-50">
        <AppIcon name="clock" color={palette.brand} size={23} />
        <Text style={styles.value}>{value?.startLocalTime || text.chooseTime}</Text>
        <AppIcon name="chevronDown" color={palette.secondary} size={22} />
      </Pressable>
      {value ? (
        <Pressable accessibilityRole="button" accessibilityLabel={text.clearSchedule + ', ' + label}
          accessibilityState={{ disabled: locked }} disabled={locked} onPress={() => onChange(undefined)}
          className="min-h-app-touch justify-center active:opacity-75 disabled:opacity-50">
          <Text style={styles.footnote}>{text.clearSchedule}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}
