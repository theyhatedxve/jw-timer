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

export function formatScheduleTime12Hour(value: string): string {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(value);
  if (!match) return value;
  const hour24 = Number(match[1]);
  const period = hour24 >= 12 ? 'PM' : 'AM';
  const hour12 = hour24 % 12 || 12;
  return `${hour12}:${match[2]} ${period}`;
}

export function scheduleLabel(value: WeeklyMeetingSchedule | undefined): string {
  if (!value) return text.notSet;
  const day = text.weekdays[value.dayOfWeek - 1] ?? text.notSet;
  return `${day}, ${formatScheduleTime12Hour(value.startLocalTime)}`;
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
  const dayText = text.weekdays[(value?.dayOfWeek ?? 0) - 1];
  const timeText = value?.startLocalTime ? formatScheduleTime12Hour(value.startLocalTime) : undefined;

  return (
    <View style={styles.fieldGroup}>
      <View style={styles.fieldHeader}>
        <Text accessibilityRole="header" style={styles.label}>{label}</Text>
        {value ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={text.clearSchedule + ', ' + label}
            accessibilityState={{ disabled: locked }}
            disabled={locked}
            onPress={() => onChange(undefined)}
            style={styles.clearAction}
            className="active:opacity-75 disabled:opacity-50"
          >
            <Text style={styles.clearActionText}>{text.clearSchedule}</Text>
          </Pressable>
        ) : null}
      </View>

      <View style={styles.schedulePair}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label + ', ' + text.meetingDay + ', ' + (dayText ?? text.notSet)}
          accessibilityState={{ disabled: locked }}
          disabled={locked}
          onPress={() => { void pick('day'); }}
          style={[styles.inputRow, styles.scheduleFieldSlot]}
          className="active:opacity-75 disabled:opacity-50"
        >
          <AppIcon name="meetings" color={palette.brand} size={18} />
          <Text numberOfLines={1} style={[styles.value, !dayText && styles.placeholderValue]}>
            {dayText ?? text.chooseDay}
          </Text>
          <AppIcon name="chevronDown" color={palette.secondary} size={18} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={label + ', ' + text.meetingTime + ', ' + (timeText ?? text.notSet)}
          accessibilityState={{ disabled: locked }}
          disabled={locked}
          onPress={() => { void pick('time'); }}
          style={[styles.inputRow, styles.scheduleFieldSlot]}
          className="active:opacity-75 disabled:opacity-50"
        >
          <AppIcon name="clock" color={palette.brand} size={18} />
          <Text numberOfLines={1} style={[styles.value, !timeText && styles.placeholderValue, styles.tabular]}>
            {timeText ?? text.chooseTime}
          </Text>
          <AppIcon name="chevronDown" color={palette.secondary} size={18} />
        </Pressable>
      </View>
    </View>
  );
}
