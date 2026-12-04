import { useState } from 'react';
import { Linking, Pressable, Switch, Text, View } from 'react-native';

import { meetingRemindersEn as text } from '../../constants/strings/meetingRemindersEn';
import { PROFILE_TEXT } from '../../constants/strings/profileEn';
import { homeTheme } from '../../constants/homeTheme';
import { useMeetingReminders } from '../context/MeetingRemindersContext';
import { useAppTheme } from '../context/AppearanceContext';
import { useLocalProfile } from '../hooks/useLocalProfile';
import { formatScheduleTime12Hour } from '../components/profile/MeetingScheduleFields';
import AppScreen from '../components/common/AppScreen';
import AppButton from '../components/common/AppButton';
import AppIcon from '../components/common/AppIcon';

export default function MeetingRemindersScreen() {
  const model = useMeetingReminders();
  const { palette, resolved } = useAppTheme();
  const heroColors = homeTheme[resolved];
  const { state: profileState } = useLocalProfile();
  const [settingsError, setSettingsError] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const profile = profileState.status === 'ready' ? profileState.profile : null;
  const state = model.state;
  const enabled = state?.enabled ?? false;
  const disabled = model.busy || !state || (!profile && !enabled);
  const ready = enabled && state?.permission && state.count > 0 && !state.issue && !model.error;
  const status = model.busy
    ? text.updating
    : model.error
      ? text.updateFailed
      : !state
        ? text.checking
        : state.issue === 'permission'
          ? text.permissionStatus
          : !enabled
            ? text.off
            : !ready
              ? text.setupNeeded
              : text.on;
  const through = state?.through
    ? new Intl.DateTimeFormat('en', { timeZone: profile?.timezone, dateStyle: 'medium' })
      .format(new Date(state.through))
    : null;

  function openSettings() {
    setSettingsError(false);
    void Linking.openSettings().catch(() => setSettingsError(true));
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
        <Pressable
          accessibilityRole="switch"
          accessibilityLabel={text.title}
          accessibilityState={{ checked: enabled, disabled, busy: model.busy }}
          disabled={disabled}
          onPress={() => model.setEnabled(!enabled)}
          className="min-h-app-touch flex-row items-center gap-app-medium active:opacity-75"
        >
          <View
            className="h-11 w-11 items-center justify-center rounded-app-button"
            style={{ backgroundColor: heroColors.badge }}
          >
            <AppIcon name="bell" color={heroColors.accent} size={22} />
          </View>
          <View className="flex-1 gap-0.5">
            <Text className="text-lg font-extrabold" style={{ color: heroColors.heroText }}>
              {text.title}
            </Text>
            <Text accessibilityLiveRegion="polite" className="text-xs font-bold" style={{ color: heroColors.accent }}>
              {status}
            </Text>
          </View>
          <View pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            <Switch
              accessible={false}
              value={enabled}
              disabled={disabled}
              trackColor={{ false: palette.border, true: palette.brand }}
              thumbColor={palette.surface}
            />
          </View>
        </Pressable>

        <Text className="text-sm font-medium" style={{ color: heroColors.detail }}>
          {text.controlHint}
        </Text>

        {(ready && through) || !model.error ? (
          <View
            className="flex-row flex-wrap items-center justify-between gap-app-small pt-2"
            style={{ borderTopWidth: 1, borderTopColor: heroColors.badge }}
          >
            <Text accessibilityLiveRegion="polite" className="flex-1 text-xs font-semibold" style={{ color: heroColors.detail }}>
              {ready && through ? text.through(through) : text.queueHint}
            </Text>
            {!model.error ? (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ disabled: model.busy }}
                disabled={model.busy}
                onPress={model.refresh}
                className="min-h-app-touch flex-row items-center gap-1.5 px-1 active:opacity-75 disabled:opacity-50"
              >
                <AppIcon name="restart" color={heroColors.accent} size={15} />
                <Text className="text-xs font-bold" style={{ color: heroColors.accent }}>
                  {text.refresh}
                </Text>
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>

      {state?.issue === 'permission' ? (
        <View className="gap-app-small rounded-app-card border border-app-border bg-app-surface p-app-medium">
          <Text accessibilityRole="alert" className="text-sm font-semibold text-app-danger">
            {text.permissionHint}
          </Text>
          <AppButton variant="secondary" label={text.openSettings} onPress={openSettings} />
        </View>
      ) : null}

      {!profile ? (
        <View className="rounded-app-card border border-app-divider bg-app-surface p-app-medium">
          <Text className="text-sm text-app-secondary">{text.profileHint}</Text>
        </View>
      ) : null}

      {enabled && state?.issue === 'schedule' ? (
        <View className="rounded-app-card border border-app-divider bg-app-surface p-app-medium">
          <Text className="text-sm text-app-secondary">{text.scheduleHint}</Text>
        </View>
      ) : null}

      {model.error || settingsError ? (
        <View className="gap-app-small rounded-app-card border border-app-border bg-app-surface p-app-medium">
          <Text accessibilityRole="alert" className="text-sm font-semibold text-app-danger">
            {model.error ?? text.settingsError}
          </Text>
          <AppButton label={text.retry} variant="secondary" disabled={model.busy} onPress={model.refresh} />
        </View>
      ) : null}

      <View className="gap-app-small">
        <Text
          accessibilityRole="header"
          className="px-1 text-xs font-bold uppercase tracking-wide text-app-secondary"
        >
          {text.timingTitle}
        </Text>
        <View className="flex-row flex-wrap gap-app-small">
          <View className="min-w-app-stat flex-1 gap-1.5 rounded-app-card border border-app-divider bg-app-surface p-app-medium">
            <View className="h-9 w-9 items-center justify-center rounded-app-button bg-app-selection">
              <AppIcon name="clock" color={palette.onSelection} size={18} />
            </View>
            <Text className="text-lg font-extrabold tabular-nums text-app-text">{text.morningTime}</Text>
            <Text className="text-sm font-bold text-app-text">{text.morningTitle}</Text>
            <Text className="text-xs text-app-secondary">{text.morningBody}</Text>
          </View>

          <View className="min-w-app-stat flex-1 gap-1.5 rounded-app-card border border-app-divider bg-app-surface p-app-medium">
            <View className="h-9 w-9 items-center justify-center rounded-app-button bg-app-selection">
              <AppIcon name="timer" color={palette.onSelection} size={18} />
            </View>
            <Text className="text-lg font-extrabold text-app-text">{text.beforeTime}</Text>
            <Text className="text-sm font-bold text-app-text">{text.beforeTitle}</Text>
            <Text className="text-xs text-app-secondary">{text.beforeBody}</Text>
          </View>
        </View>
        <Text className="px-1 text-xs text-app-secondary">{text.earlyHint}</Text>
      </View>

      <View className="gap-app-small">
        <View className="flex-row flex-wrap items-center justify-between gap-app-small px-1">
          <Text
            accessibilityRole="header"
            className="text-xs font-bold uppercase tracking-wide text-app-secondary"
          >
            {text.scheduleTitle}
          </Text>
          {profile ? (
            <Text selectable className="text-xs font-medium text-app-secondary">
              {profile.name} · {profile.timezone}
            </Text>
          ) : null}
        </View>

        <View className="overflow-hidden rounded-app-card border border-app-divider bg-app-surface">
          {(['midweek', 'weekend'] as const).map((type, index) => {
            const schedule = profile?.meetingSchedule?.[type];
            const day = schedule ? (PROFILE_TEXT.weekdays[schedule.dayOfWeek - 1] ?? PROFILE_TEXT.notSet) : PROFILE_TEXT.notSet;
            const time = schedule ? formatScheduleTime12Hour(schedule.startLocalTime) : '—';
            return (
              <View
                key={type}
                className={
                  'flex-row items-center justify-between gap-app-medium px-app-medium py-3.5 ' +
                  (index > 0 ? 'border-t border-app-divider' : '')
                }
              >
                <View className="flex-1 gap-0.5">
                  <Text className="text-xs font-semibold text-app-secondary">{PROFILE_TEXT[type]}</Text>
                  <Text className={schedule ? 'text-app-body font-bold text-app-text' : 'text-sm text-app-secondary'}>
                    {day}
                  </Text>
                </View>
                <Text
                  className={
                    schedule
                      ? 'text-lg font-extrabold tabular-nums text-app-brand'
                      : 'text-sm font-semibold text-app-secondary'
                  }
                >
                  {time}
                </Text>
              </View>
            );
          })}
        </View>
        <Text className="px-1 text-xs text-app-secondary">{text.scheduleSource}</Text>
      </View>

      <View className="gap-app-small border-t border-app-divider pt-app-small">
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: detailsOpen }}
          onPress={() => setDetailsOpen(value => !value)}
          className="min-h-app-touch flex-row items-center gap-app-medium active:opacity-75"
        >
          <Text className="flex-1 text-xs font-bold text-app-secondary">{text.detailsTitle}</Text>
          <AppIcon name={detailsOpen ? 'chevronUp' : 'chevronDown'} color={palette.secondary} size={18} />
        </Pressable>
        {detailsOpen ? (
          <View className="gap-app-small pb-app-small">
            <Text className="text-xs text-app-secondary">{text.deliveryHint}</Text>
            <Text className="text-xs text-app-secondary">{text.wordingHint}</Text>
          </View>
        ) : null}
      </View>
    </AppScreen>
  );
}
