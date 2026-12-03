import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { usePreventRemove } from '@react-navigation/native';

import { assignmentImageService } from '../../bootstrap/assignmentImageDependencies';
import { assignmentsEn as text } from '../../constants/strings/assignmentsEn';

type Preview = Awaited<ReturnType<typeof assignmentImageService.prepare>>;
type State = { status: 'loading' } | { status: 'error'; message: string } | { status: 'ready'; preview: Preview };

export function useAssignmentPreview(meetingType: 'midweek' | 'weekend', meetingDate: string) {
  const [state, setState] = useState<State>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);
  const [action, setAction] = useState<'save' | 'share' | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);
  const busy = useRef(false);
  const mounted = useRef(false);

  usePreventRemove(action !== null, () => {
    Alert.alert(text.imageActionBusyTitle, text.imageActionBusyMessage);
  });

  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);

  useEffect(() => {
    let disposed = false;
    let prepared: Preview | null = null;
    setState({ status: 'loading' });
    setNotice(null);
    setActionError(null);
    void assignmentImageService.prepare(meetingType, meetingDate).then(preview => {
      prepared = preview;
      if (disposed) { assignmentImageService.release(preview); return; }
      setState({ status: 'ready', preview });
    }).catch(failure => {
      if (!disposed) setState({ status: 'error', message: failure instanceof Error ? failure.message : text.previewError });
    });
    return () => {
      disposed = true;
      // The service defers release until an active export has finished reading.
      if (prepared) assignmentImageService.release(prepared);
    };
  }, [meetingType, meetingDate, attempt]);

  async function run(kind: 'save' | 'share') {
    if (busy.current || state.status !== 'ready') return;
    busy.current = true;
    setAction(kind);
    setNotice(null);
    setActionError(null);
    try {
      if (kind === 'save') {
        const outcome = await assignmentImageService.save(state.preview);
        if (mounted.current) setNotice(outcome === 'saved' ? text.imageSaved : text.saveImageCancelled);
      } else {
        await assignmentImageService.share(state.preview);
        if (mounted.current) setNotice(text.imageShareOpened);
      }
    } catch (failure) {
      if (mounted.current) setActionError(failure instanceof Error ? failure.message : text.imageActionError);
    } finally {
      busy.current = false;
      if (mounted.current) setAction(null);
    }
  }

  const retry = useCallback(() => {
    if (!busy.current) setAttempt(value => value + 1);
  }, []);

  return { state, action, notice, actionError, retry, save: () => { void run('save'); }, share: () => { void run('share'); } };
}
