import { useState, type ReactNode } from 'react';
import { Keyboard, Pressable, Text, View } from 'react-native';

import { PROFILE_TEXT as text } from '../../../constants/strings/profileEn';
import { useAppTheme } from '../../context/AppearanceContext';
import type { useProfileForm } from '../../hooks/useProfileForm';
import { useProfileStyles } from '../../styles/profile/profileForm.styles';
import AppIcon from '../common/AppIcon';
import MeetingScheduleFields from './MeetingScheduleFields';

type Model = ReturnType<typeof useProfileForm>;

function ProfileHelp({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { palette } = useAppTheme();
  const styles = useProfileStyles();

  return (
    <View style={[styles.rowBlock, styles.rowDivider]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(value => !value)}
        className="min-h-app-touch flex-row items-center gap-app-small active:opacity-75"
      >
        <Text style={[styles.footnote, { flex: 1, fontWeight: '600' }]}>{title}</Text>
        <AppIcon name={open ? 'chevronUp' : 'chevronDown'} color={palette.secondary} size={18} />
      </Pressable>
      {open ? <Text style={styles.footnote}>{children}</Text> : null}
    </View>
  );
}

export default function ProfileScheduleSection({
  model,
  timezoneOpen,
  openTimezone,
}: {
  readonly model: Model;
  readonly timezoneOpen: boolean;
  readonly openTimezone: () => void;
}) {
  const { draft, saving } = model;
  const { palette } = useAppTheme();
  const styles = useProfileStyles();

  return (
    <View style={styles.group}>
      <Text accessibilityRole="header" style={styles.groupLabel}>{text.scheduleTitle}</Text>
      <View style={styles.section}>
        <View style={styles.rowBlock}>
          <Text style={styles.label}>{text.timezone}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${text.timezone}, ${draft.timezone}`}
            accessibilityHint={text.timezoneHint}
            accessibilityState={{ expanded: timezoneOpen, disabled: saving }}
            disabled={saving}
            onPress={() => { Keyboard.dismiss(); openTimezone(); }}
            className="active:opacity-75 disabled:opacity-50"
            style={[styles.inputRow, model.error === 'timezone' && { borderColor: palette.danger }]}
          >
            <AppIcon name="clock" color={palette.brand} size={18} />
            <Text style={styles.value}>{draft.timezone}</Text>
            <AppIcon name="chevronDown" color={palette.secondary} size={18} />
          </Pressable>
          {model.error === 'timezone' ? (
            <Text accessibilityRole="alert" style={styles.error}>{text.errors.timezone}</Text>
          ) : null}
        </View>

        {(['midweek', 'weekend'] as const).map(type => (
          <View key={type} style={[styles.rowBlock, styles.rowDivider]}>
            <MeetingScheduleFields
              label={text[type]}
              value={draft.meetingSchedule?.[type]}
              disabled={saving}
              onChange={value => model.setDraft(current => ({
                ...current,
                meetingSchedule: { ...current.meetingSchedule, [type]: value },
              }))}
            />
          </View>
        ))}

        <ProfileHelp title={text.scheduleHelp}>{text.scheduleHint}</ProfileHelp>
      </View>
    </View>
  );
}
