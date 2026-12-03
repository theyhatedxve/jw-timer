import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useFocusEffect, useNavigation, usePreventRemove } from '@react-navigation/native';
import { receivedScheduleService } from '../../bootstrap/receivedScheduleDependencies';
import { receivedSchedulesEn as text } from '../../constants/strings/receivedSchedulesEn';

type Received = ReturnType<typeof receivedScheduleService.list>[number];
type ImportPreview = NonNullable<Awaited<ReturnType<typeof receivedScheduleService.previewImport>>>;

export function useReceivedSchedules() {
  const navigation = useNavigation();
  const [schedules, setSchedules] = useState<Received[]>([]);
  const [loaded, setLoaded] = useState(false);
  const [preview, setPreview] = useState<ImportPreview | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const busyRef = useRef(false);
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; receivedScheduleService.cancelImport(); };
  }, []);

  const load = useCallback(() => {
    if (busyRef.current) return;
    try { setSchedules(receivedScheduleService.list()); setLoaded(true); setError(null); }
    catch (failure) { setError(failure instanceof Error ? failure.message : text.loadError); }
  }, []);
  useFocusEffect(load);

  usePreventRemove(busy || preview !== null, ({ data }) => {
    if (busyRef.current) { Alert.alert(text.importBusyTitle, text.importBusyMessage); return; }
    Alert.alert(text.leaveReviewTitle, text.leaveReviewMessage, [
      { text: text.keepReviewing, style: 'cancel' },
      { text: text.cancelImport, onPress: () => { receivedScheduleService.cancelImport(); navigation.dispatch(data.action); } },
    ]);
  });

  async function importFile() {
    if (busyRef.current || preview) return;
    busyRef.current = true;
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const incoming = await receivedScheduleService.previewImport();
      if (!mounted.current) { receivedScheduleService.cancelImport(); return; }
      if (!incoming) { setNotice(text.cancelled); return; }
      if (incoming.kind === 'new' || incoming.kind === 'replace') setPreview(incoming);
      else {
        receivedScheduleService.cancelImport();
        if (incoming.kind === 'duplicate') setNotice(text.duplicate);
        else setError(incoming.kind === 'older' ? text.older : text.conflict);
      }
    } catch (failure) {
      if (mounted.current) setError(failure instanceof Error ? failure.message : text.importError);
    } finally {
      busyRef.current = false;
      if (mounted.current) setBusy(false);
    }
  }

  function confirm() {
    if (busyRef.current || !preview) return;
    try {
      receivedScheduleService.confirmImport(preview);
      setPreview(null);
      setNotice(preview.kind === 'replace' ? text.replaced : text.imported);
      load();
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : text.importError);
    }
  }

  function cancel() {
    if (busyRef.current) return;
    receivedScheduleService.cancelImport();
    setPreview(null);
    setError(null);
    setNotice(text.cancelled);
  }

  return { schedules, loaded, preview, busy, error, notice, load, confirm, cancel,
    importFile: () => { void importFile(); } };
}
