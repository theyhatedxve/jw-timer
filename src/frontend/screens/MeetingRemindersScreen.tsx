import { meetingRemindersEn as text } from '../../constants/strings/meetingRemindersEn';
import { Linking, Switch, Text, View } from 'react-native';
import { useState } from 'react';
import { useMeetingReminders } from '../context/MeetingRemindersContext';
import { useAppTheme } from '../context/AppearanceContext';
import { useLocalProfile } from '../hooks/useLocalProfile';
import AppScreen from '../components/common/AppScreen';
import AppButton from '../components/common/AppButton';
import AppIcon from '../components/common/AppIcon';

export default function MeetingRemindersScreen() {
  const model = useMeetingReminders();
  const { palette } = useAppTheme();
  const { state: profile } = useLocalProfile();
  const [settingsError, setSettingsError] = useState(false);
  const configured = profile.status === 'ready' && profile.profile !== null;
  const zone = profile.status === 'ready' ? profile.profile?.timezone : undefined;
  const state = model.state;
  return <AppScreen>
    <View className="gap-app-small rounded-app-card bg-app-selection p-app-large">
      <AppIcon name="bell" color={palette.onSelection} size={28} />
      <Text accessibilityRole="header" className="text-xl font-bold text-app-text">{text.heading}</Text>
      <Text className="text-app-body text-app-secondary">{text.introduction}</Text>
    </View>
    <View className="gap-app-medium rounded-app-card border border-app-divider bg-app-surface p-app-medium">
      <View className="flex-row items-center gap-app-medium">
        <Text className="flex-1 text-app-body font-semibold text-app-text">{text.title}</Text>
        <Switch accessibilityLabel={text.title} value={state?.enabled ?? false}
          disabled={model.busy || !state || (!configured && !state.enabled)}
          onValueChange={model.setEnabled} trackColor={{ false: palette.border, true: palette.brand }} thumbColor={palette.surface} />
      </View>
      <Text className="text-app-body text-app-text">{text.morning}</Text>
      <Text className="text-app-body text-app-text">{text.preparation}</Text>
      <Text className="text-sm text-app-secondary">{zone ? text.zone(zone) : text.profileHint}</Text>
      <Text className="text-sm text-app-secondary">{text.earlyHint}</Text>
    </View>
    {model.busy ? <Text accessibilityLiveRegion="polite" className="text-app-body text-app-secondary">{text.updating}</Text> : null}
    {state?.issue === 'permission' ? <>
      <Text accessibilityRole="alert" className="text-app-body text-app-danger">{text.permissionHint}</Text>
      <AppButton variant="secondary" label={text.openSettings} onPress={() => { void Linking.openSettings().catch(() => setSettingsError(true)); }} />
    </> : null}
    {state?.enabled && state.issue === 'schedule' ? <Text className="text-app-body text-app-secondary">{text.scheduleHint}</Text> : null}
    {state?.enabled && state.issue === 'profile' ? <Text className="text-app-body text-app-secondary">{text.missingProfile}</Text> : null}
    {state?.enabled && state.through ? <Text className="text-sm text-app-secondary">{text.through(new Intl.DateTimeFormat('en', { timeZone: zone, dateStyle: 'medium' }).format(new Date(state.through)))}</Text> : null}
    <Text className="text-sm text-app-secondary">{text.deliveryHint}</Text>
    <Text className="text-sm text-app-secondary">{text.wordingHint}</Text>
    {model.error || settingsError ? <Text accessibilityRole="alert" className="text-app-body text-app-danger">{model.error ?? text.settingsError}</Text> : null}
    <AppButton label={text.refresh} variant="secondary" disabled={model.busy} onPress={model.refresh} />
  </AppScreen>;
}
