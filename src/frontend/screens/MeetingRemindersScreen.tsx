import { useState } from 'react';
import { Linking, Pressable, Switch, Text, View } from 'react-native';

import { meetingRemindersEn as text } from '../../constants/strings/meetingRemindersEn';
import { PROFILE_TEXT } from '../../constants/strings/profileEn';
import { useMeetingReminders } from '../context/MeetingRemindersContext';
import { useAppTheme } from '../context/AppearanceContext';
import { useLocalProfile } from '../hooks/useLocalProfile';
import AppScreen from '../components/common/AppScreen';
import AppButton from '../components/common/AppButton';
import AppIcon from '../components/common/AppIcon';

export default function MeetingRemindersScreen() {
  const model = useMeetingReminders();
  const { palette } = useAppTheme();
  const { state: profileState } = useLocalProfile();
  const [settingsError, setSettingsError] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const profile = profileState.status === 'ready' ? profileState.profile : null;
  const state = model.state;
  const enabled = state?.enabled ?? false;
  const disabled = model.busy || !state || (!profile && !enabled);
  const ready = enabled && state?.permission && state.count > 0 && !state.issue && !model.error;
  const status = model.busy ? text.updating : model.error ? text.updateFailed
    : !state ? text.checking : state.issue === 'permission' ? text.permissionStatus
      : !enabled ? text.off : !ready ? text.setupNeeded : text.on;
  const through = state?.through
    ? new Intl.DateTimeFormat('en', { timeZone: profile?.timezone, dateStyle: 'medium' }).format(new Date(state.through))
    : null;

  function openSettings() {
    setSettingsError(false);
    void Linking.openSettings().catch(() => setSettingsError(true));
  }

  return (
    <AppScreen>
      <View className="gap-app-large">
        <View className="gap-app-medium rounded-app-card bg-app-selection p-app-medium">
          <Pressable accessibilityRole="switch" accessibilityLabel={text.title}
            accessibilityState={{ checked: enabled, disabled, busy: model.busy }}
            disabled={disabled} onPress={() => model.setEnabled(!enabled)}
            className="min-h-app-touch flex-row items-center gap-app-medium active:opacity-75">
            <AppIcon name="bell" color={palette.onSelection} size={24} />
            <View className="flex-1 gap-1">
              <Text className="text-app-body font-bold text-app-text">{text.title}</Text>
              <Text accessibilityLiveRegion="polite" className="text-sm font-semibold text-app-onSelection">{status}</Text>
            </View>
            <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              <Switch accessible={false} value={enabled} disabled={disabled}
                trackColor={{ false: palette.border, true: palette.brand }} thumbColor={palette.surface} />
            </View>
          </Pressable>
          <Text className="text-app-body text-app-text">{text.controlHint}</Text>
          {state?.issue === 'permission' ? <>
            <Text accessibilityRole="alert" className="text-app-body text-app-danger">{text.permissionHint}</Text>
            <AppButton variant="secondary" label={text.openSettings} onPress={openSettings} />
          </> : null}
          {!profile ? <Text className="text-app-body text-app-text">{text.profileHint}</Text> : null}
          {enabled && state?.issue === 'schedule' ? <Text className="text-app-body text-app-text">{text.scheduleHint}</Text> : null}
          {model.error || settingsError ? <>
            <Text accessibilityRole="alert" className="text-app-body text-app-danger">{model.error ?? text.settingsError}</Text>
            <AppButton label={text.retry} variant="secondary" disabled={model.busy} onPress={model.refresh} />
          </> : null}
        </View>

        <View className="gap-app-small">
          <Text accessibilityRole="header" className="text-xl font-bold text-app-text">{text.timingTitle}</Text>
          <View className="rounded-app-card bg-app-surface px-app-medium">
            <View className="flex-row items-start gap-app-medium py-app-medium">
              <AppIcon name="clock" color={palette.secondary} size={22} />
              <View className="flex-1 gap-1">
                <Text className="text-xl font-bold text-app-text">{text.morningTime}</Text>
                <Text className="text-app-body font-semibold text-app-text">{text.morningTitle}</Text>
                <Text className="text-sm text-app-secondary">{text.morningBody}</Text>
              </View>
            </View>
            <View className="flex-row items-start gap-app-medium border-t border-app-divider py-app-medium">
              <AppIcon name="timer" color={palette.secondary} size={22} />
              <View className="flex-1 gap-1">
                <Text className="text-xl font-bold text-app-text">{text.beforeTime}</Text>
                <Text className="text-app-body font-semibold text-app-text">{text.beforeTitle}</Text>
                <Text className="text-sm text-app-secondary">{text.beforeBody}</Text>
              </View>
            </View>
          </View>
          <Text className="text-sm text-app-secondary">{text.earlyHint}</Text>
        </View>

        <View className="gap-app-small">
          <Text accessibilityRole="header" className="text-xl font-bold text-app-text">{text.scheduleTitle}</Text>
          {profile ? <Text className="text-app-body text-app-secondary">{profile.name}</Text> : null}
          <View className="gap-app-medium py-app-small">
            {(['midweek', 'weekend'] as const).map(type => {
              const schedule = profile?.meetingSchedule?.[type];
              return <View key={type} className="gap-1">
                <Text className="text-sm text-app-secondary">{PROFILE_TEXT[type]}</Text>
                <Text className="text-app-body font-semibold text-app-text">{schedule
                  ? text.schedule(PROFILE_TEXT.weekdays[schedule.dayOfWeek - 1] ?? PROFILE_TEXT.notSet, schedule.startLocalTime)
                  : PROFILE_TEXT.notSet}</Text>
              </View>;
            })}
          </View>
          {profile ? <View className="flex-row items-start gap-app-small">
            <AppIcon name="globe" color={palette.secondary} size={18} />
            <Text selectable className="flex-1 text-sm text-app-secondary">{profile.timezone}</Text>
          </View> : null}
          <Text className="text-sm text-app-secondary">{text.scheduleSource}</Text>
        </View>

        <View className="gap-app-small border-t border-app-divider pt-app-medium">
          {ready && through ? <Text accessibilityLiveRegion="polite" className="text-sm font-semibold text-app-text">{text.through(through)}</Text> : null}
          <Text className="text-sm text-app-secondary">{text.queueHint}</Text>
          {!model.error ? <Pressable accessibilityRole="button" accessibilityState={{ disabled: model.busy }}
            disabled={model.busy} onPress={model.refresh}
            className="min-h-app-touch flex-row items-center gap-app-small self-start active:opacity-75">
            <AppIcon name="restart" color={model.busy ? palette.disabled : palette.onSelection} size={20} />
            <Text className={model.busy ? 'text-app-body font-semibold text-app-disabled' : 'text-app-body font-semibold text-app-onSelection'}>{text.refresh}</Text>
          </Pressable> : null}
          <Pressable accessibilityRole="button" accessibilityState={{ expanded: detailsOpen }}
            onPress={() => setDetailsOpen(value => !value)}
            className="min-h-app-touch flex-row items-center gap-app-medium active:opacity-75">
            <Text className="flex-1 text-app-body font-semibold text-app-text">{text.detailsTitle}</Text>
            <AppIcon name={detailsOpen ? 'chevronUp' : 'chevronDown'} color={palette.secondary} size={20} />
          </Pressable>
          {detailsOpen ? <View className="gap-app-medium pb-app-small">
            <Text className="text-app-body text-app-secondary">{text.deliveryHint}</Text>
            <Text className="text-app-body text-app-secondary">{text.wordingHint}</Text>
          </View> : null}
        </View>
      </View>
    </AppScreen>
  );
}
