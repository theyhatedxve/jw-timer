import { Pressable, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { receivedSchedulesEn as text } from '../../constants/strings/receivedSchedulesEn';
import { assignmentsEn } from '../../constants/strings/assignmentsEn';
import AppScreen from '../components/common/AppScreen';
import AppButton from '../components/common/AppButton';
import AppIcon from '../components/common/AppIcon';
import ReceivedScheduleContent, { receivedScheduleDate } from '../components/ReceivedScheduleContent';
import { useReceivedSchedules } from '../hooks/useReceivedSchedules';
import { useAppTheme } from '../context/AppearanceContext';

export default function ReceivedSchedulesScreen() {
  const model = useReceivedSchedules();
  const navigation = useNavigation();
  const { palette } = useAppTheme();
  return <AppScreen>
    {model.preview ? <>
      <Text accessibilityRole="header" className="text-app-body font-bold text-app-text">{model.preview.kind === 'replace' ? text.reviewReplace : text.reviewNew}</Text>
      {model.preview.kind === 'replace' && model.preview.current ? <View className="gap-app-medium">
        <Text accessibilityRole="header" className="text-app-body font-bold text-app-text">{text.current}</Text>
        <ReceivedScheduleContent schedule={model.preview.current.schedule} />
      </View> : null}
      <View className="gap-app-medium">
        <Text accessibilityRole="header" className="text-app-body font-bold text-app-text">{text.incoming}</Text>
        <ReceivedScheduleContent schedule={model.preview.incoming} />
      </View>
      <Text className="text-sm text-app-secondary">{text.sourceNote}</Text>
      {model.error ? <>
        <Text accessibilityRole="alert" className="text-app-body text-app-danger">{model.error}</Text>
        <Text className="text-sm text-app-secondary">{text.reviewFailureHint}</Text>
      </> : null}
      <AppButton label={model.preview.kind === 'replace' ? text.replace : text.import} disabled={model.busy} onPress={model.confirm} />
      <AppButton label={text.cancel} disabled={model.busy} variant="secondary" onPress={model.cancel} />
    </> : <>
      <Text className="text-app-body text-app-secondary">{text.description}</Text>
      <AppButton label={model.busy ? text.importing : text.importFile} onPress={model.importFile} disabled={model.busy} />
      {model.notice ? <Text accessibilityLiveRegion="polite" className="text-app-body text-app-text">{model.notice}</Text> : null}
      {model.error ? <><Text accessibilityRole="alert" className="text-app-body text-app-danger">{model.error}</Text><AppButton label={text.retry} onPress={model.load} disabled={model.busy} variant="secondary" /></> : null}
      {!model.loaded && !model.error ? <Text accessibilityLiveRegion="polite" className="text-app-body text-app-secondary">{text.loading}</Text> : null}
      {model.loaded && model.schedules.length === 0 ? <Text className="text-app-body text-app-secondary">{text.empty}</Text> : null}
      {model.schedules.map(record => <Pressable key={record.schedule.scheduleId} accessibilityRole="button" disabled={model.busy} accessibilityState={{ disabled: model.busy }}
        onPress={() => navigation.navigate('ReceivedScheduleDetail', { scheduleId: record.schedule.scheduleId })}
        className="min-h-app-touch flex-row items-center gap-app-medium rounded-app-card border border-app-divider bg-app-surface p-app-medium active:opacity-75 disabled:opacity-50">
        <View className="flex-1 gap-app-small">
          <Text className="text-app-body font-bold text-app-text">{record.schedule.congregationName}</Text>
          <Text className="text-app-body text-app-text">{receivedScheduleDate(record.schedule.meetingDate)}</Text>
          <Text className="text-sm text-app-secondary">{assignmentsEn[record.schedule.meetingType]} · {text.revision(record.schedule.revision)} · {text.viewOnly}</Text>
        </View>
        <AppIcon name="chevronRight" size={20} color={palette.secondary} />
      </Pressable>)}
    </>}
  </AppScreen>;
}
