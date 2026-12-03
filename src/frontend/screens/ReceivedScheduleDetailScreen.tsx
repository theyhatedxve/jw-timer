import { useCallback, useState } from 'react';
import { Alert, Text } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { receivedScheduleService } from '../../bootstrap/receivedScheduleDependencies';
import { receivedSchedulesEn as text } from '../../constants/strings/receivedSchedulesEn';
import AppScreen from '../components/common/AppScreen';
import AppButton from '../components/common/AppButton';
import ReceivedScheduleContent from '../components/ReceivedScheduleContent';
import type { RootStackParamList } from '../navigation/types';

type Received = NonNullable<ReturnType<typeof receivedScheduleService.get>>;

export default function ReceivedScheduleDetailScreen({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'ReceivedScheduleDetail'>) {
  const [record, setRecord] = useState<Received | null>(null);
  const [loaded, setLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const load = useCallback(() => {
    try { setRecord(receivedScheduleService.get(route.params.scheduleId)); setLoaded(true); setError(null); }
    catch (failure) { setError(failure instanceof Error ? failure.message : text.loadError); }
  }, [route.params.scheduleId]);
  useFocusEffect(load);

  function remove() {
    if (!record) return;
    Alert.alert(text.deleteTitle, text.deleteMessage, [
      { text: text.cancel, style: 'cancel' },
      { text: text.delete, style: 'destructive', onPress: () => {
        try { receivedScheduleService.delete(record); navigation.goBack(); }
        catch (failure) { setError(failure instanceof Error ? failure.message : text.deleteError); }
      } },
    ]);
  }

  return <AppScreen>
    {error ? <><Text accessibilityRole="alert" className="text-app-body text-app-danger">{error}</Text><AppButton label={text.retry} onPress={load} variant="secondary" /></> : null}
    {!loaded && !error ? <Text accessibilityLiveRegion="polite" className="text-app-body text-app-secondary">{text.loading}</Text> : null}
    {loaded && !record ? <Text className="text-app-body text-app-secondary">{text.missing}</Text> : null}
    {record ? <>
      <ReceivedScheduleContent schedule={record.schedule} />
      <Text className="text-sm text-app-secondary">{text.sourceNote}</Text>
      <AppButton label={text.delete} onPress={remove} variant="secondary" />
    </> : null}
  </AppScreen>;
}
