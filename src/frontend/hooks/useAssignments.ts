import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useFocusEffect, useNavigation, usePreventRemove } from '@react-navigation/native';
import { Temporal } from '@js-temporal/polyfill';

import { assignmentService } from '../../backend/services/assignmentService';
import { scheduleFileService } from '../../bootstrap/scheduleFileDependencies';
import { emptyTaskAssignments, TASK_SLOTS, type TaskSlot, type TaskSchedule } from '../../backend/domain/assignments/assignments';
import { assignmentsEn as text } from '../../constants/strings/assignmentsEn';
import { useLocalProfile } from './useLocalProfile';

export function useAssignments() {
  const navigation = useNavigation();
  const { state: profileState } = useLocalProfile();
  const profile = profileState.status === 'ready' ? profileState.profile : null;
  const [meetingType, setType] = useState<'midweek' | 'weekend'>('midweek');
  const [meetingDate, setDate] = useState(() => Temporal.Now.plainDateISO(profile?.timezone ?? 'UTC').toString());
  const [schedule, setSchedule] = useState<TaskSchedule | null>(null);
  const [draft, setDraft] = useState(emptyTaskAssignments);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [publisherVersion, setPublisherVersion] = useState(0);
  const [sharingFile, setSharingFile] = useState(false);
  const sharingRef = useRef(false);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const draftRef = useRef(draft);
  draftRef.current = draft;
  const dirty = TASK_SLOTS.some(slot => draft[slot.key] !== (schedule?.assignments[slot.key] ?? null));
  const dirtyRef = useRef(dirty);
  dirtyRef.current = dirty;
  const afterSave = useRef<(() => void) | null>(null);

  useEffect(() => {
    if (!dirty && afterSave.current) {
      const action = afterSave.current;
      afterSave.current = null;
      action();
    }
  }, [dirty]);

  const load = useCallback(() => {
    if (sharingRef.current) return;
    try {
      const saved = assignmentService.getSchedule(meetingType, meetingDate);
      setSchedule(saved);
      setDraft(saved ? { ...saved.assignments } : emptyTaskAssignments());
      setStatus('ready');
      setError(null);
    } catch (failure) {
      setStatus('error');
      setError(failure instanceof Error ? failure.message : text.error);
    }
  }, [meetingType, meetingDate]);

  useFocusEffect(useCallback(() => {
    // Preserve the assignment draft when returning from publisher management.
    if (!dirtyRef.current) load();
    setPublisherVersion(value => value + 1);
  }, [load]));

  usePreventRemove(dirty || sharingFile, ({ data }) => {
    if (sharingRef.current) {
      Alert.alert(text.scheduleShareBusyTitle, text.scheduleShareBusyMessage);
      return;
    }
    Alert.alert(text.discardTitle, text.discardMessage, [
      { text: text.keepEditing, style: 'cancel' },
      { text: text.discard, style: 'destructive', onPress: () => navigation.dispatch(data.action) },
      { text: text.save, onPress: () => saveThen(() => navigation.dispatch(data.action)) },
    ]);
  });

  function changeMeeting(type: 'midweek' | 'weekend', date: string) {
    if (sharingRef.current) return;
    if (type === meetingType && date === meetingDate) return;
    const change = () => {
      dirtyRef.current = false;
      setDraft(emptyTaskAssignments());
      setSchedule(null);
      setNotice(null);
      setStatus('loading');
      setType(type);
      setDate(date);
    };
    if (!dirty) { change(); return; }
    Alert.alert(text.discardTitle, text.discardMessage, [
      { text: text.keepEditing, style: 'cancel' },
      { text: text.discard, style: 'destructive', onPress: change },
      { text: text.save, onPress: () => saveThen(change) },
    ]);
  }

  function saveThen(action: () => void) {
    if (sharingRef.current) return;
    afterSave.current = action;
    if (!save()) afterSave.current = null;
  }

  function openPreview() {
    if (sharingRef.current) return;
    const open = () => navigation.navigate('AssignmentPreview', { meetingType, meetingDate });
    if (dirty) { saveThen(open); return; }
    // Persist even an empty new schedule so preview always reads saved records.
    if (schedule || save()) open();
  }

  function reloadSaved() {
    if (sharingRef.current) return;
    if (!dirty) { load(); return; }
    Alert.alert(text.discardTitle, text.discardMessage, [
      { text: text.keepEditing, style: 'cancel' },
      { text: text.discard, style: 'destructive', onPress: load },
    ]);
  }

  function persist(): TaskSchedule | null {
    try {
      const saved = assignmentService.saveSchedule({ meetingType, meetingDate, assignments: draftRef.current }, schedule?.revision ?? null);
      setSchedule(saved);
      setDraft({ ...saved.assignments });
      setError(null);
      setNotice(text.saved);
      return saved;
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : text.error);
      setNotice(null);
      return null;
    }
  }

  function save(): boolean {
    if (sharingRef.current) return false;
    return persist() !== null;
  }

  async function shareScheduleFile() {
    if (sharingRef.current || status !== 'ready') return;
    sharingRef.current = true;
    setSharingFile(true);
    // Every export reserves a new revision, including publisher/profile name changes.
    const saved = persist();
    try {
      if (!saved) return;
      setNotice(null);
      await scheduleFileService.share(saved);
      if (mounted.current) setNotice(text.scheduleShareOpened);
    } catch (failure) {
      if (mounted.current) {
        const reason = failure instanceof Error ? failure.message : '';
        setError(reason ? `${text.scheduleShareError} ${reason}` : text.scheduleShareError);
        setNotice(null);
      }
    } finally {
      sharingRef.current = false;
      if (mounted.current) setSharingFile(false);
    }
  }

  return {
    profile, meetingType, meetingDate, draft, status, error, notice, dirty,
    publisherVersion, load, reloadSaved, save, changeMeeting, openPreview, sharingFile,
    shareScheduleFile: () => { void shareScheduleFile(); },
    hasSavedSchedule: schedule !== null,
    assign: (slot: TaskSlot, id: string | null) => {
      if (sharingRef.current) return;
      setDraft(current => ({ ...current, [slot]: id }));
      setNotice(null);
      setError(null);
    },
  };
}
