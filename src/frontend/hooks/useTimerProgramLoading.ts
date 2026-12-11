import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { pause } from '../../backend/domain/timer/timer';
import { createProgramTimer, type TimerProgram } from '../../backend/domain/timer/timerProgram';
import type { TimerSessionService } from '../../backend/services/timerSessionService';
import { timerEn } from '../../constants/strings/timerEn';
import type { TimerProgramRequest } from '../navigation/types';
import type { useTimerSessionStorage } from './useTimerSessionStorage';

type ProgramStorage = Pick<ReturnType<typeof useTimerSessionStorage>,
  'current' | 'initialized' | 'hasCheckpoint' | 'storageFailed' | 'ready' | 'error' | 'commit' | 'canControl' | 'clearRecovery'>;

interface ProgramLoadingOptions {
  readonly service: TimerSessionService;
  readonly request: TimerProgramRequest | undefined;
  readonly storage: ProgramStorage;
  readonly promptActive: { current: boolean };
  readonly promptOpen: boolean;
  readonly setPromptOpen: (open: boolean) => void;
  readonly setFullscreen: (fullscreen: boolean) => void;
}

export function useTimerProgramLoading({ service, request, storage, promptActive, promptOpen, setPromptOpen, setFullscreen }: ProgramLoadingOptions) {
  const navigation = useNavigation();
  const focused = useIsFocused();
  const { current, initialized, hasCheckpoint, storageFailed, ready, error, commit, canControl, clearRecovery } = storage;
  const [notice, setNotice] = useState('');
  const handledRequest = useRef<string | null>(null);
  const latestRequest = useRef<string | null>(null);

  const requestKey = request
    ? `${request.requestId}:${request.meetingId}`
    : null;

  useEffect(() => {
    latestRequest.current = requestKey;
  }, [requestKey]);

  const replaceProgram = useCallback((
    program: TimerProgram,
  ) => {
    const replaced = commit({
      program,
      timer: createProgramTimer(program),
    });

    if (replaced) {
      clearRecovery();
      setNotice('');
      setFullscreen(false);
    }
  }, [clearRecovery, commit, setFullscreen]);

  const requestReplacement = useCallback((
    program: TimerProgram,
    expectedRequestKey?: string,
  ) => {
    if (
      !initialized.current ||
      storageFailed.current ||
      promptActive.current
    ) {
      return;
    }

    const existing = current.current;

    if (
      !hasCheckpoint.current ||
      existing.timer.status === 'completed'
    ) {
      replaceProgram(program);
      return;
    }

    if (
      existing.timer.status === 'running' &&
      !commit({
        ...existing,
        timer: pause(existing.timer, performance.now(), Date.now()),
      })
    ) {
      return;
    }

    promptActive.current = true;
    setPromptOpen(true);

    let settled = false;

    function finish(accept: boolean) {
      if (settled) return;
      settled = true;

      promptActive.current = false;
      setPromptOpen(false);

      if (
        accept &&
        navigation.isFocused() &&
        (
          expectedRequestKey === undefined ||
          latestRequest.current === expectedRequestKey
        )
      ) {
        replaceProgram(program);
      }
    }

    Alert.alert(
      'Replace unfinished timer?',
      `Load "${program.title}" and discard the current timer progress?`,
      [
        {
          text: 'Keep current',
          style: 'cancel',
          onPress: () => finish(false),
        },
        {
          text: 'Load program',
          style: 'destructive',
          onPress: () => finish(true),
        },
      ],
      {
        cancelable: true,
        onDismiss: () => finish(false),
      },
    );
  }, [commit, current, hasCheckpoint, initialized, navigation, promptActive, replaceProgram, setPromptOpen, storageFailed]);

  useEffect(() => {
    if (
      !ready ||
      !focused ||
      !request ||
      !requestKey ||
      promptOpen ||
      storageFailed.current ||
      handledRequest.current === requestKey
    ) {
      return;
    }

    handledRequest.current = requestKey;

    const result = request.coVisit !== undefined && request.previewRevision === undefined
      ? { ok: false as const, error: { message: 'Reopen the CO Visit program from Meetings.' } }
      : service.forMeeting(request.meetingId, request.coVisit, request.previewRevision);

    if (!result.ok) {
      setNotice(result.error.message);
      return;
    }

    setNotice('');
    requestReplacement(result.value, requestKey);
  }, [
    ready,
    focused,
    request,
    requestKey,
    promptOpen,
    error,
    service,
    requestReplacement,
    storageFailed,
  ]);

  function confirmResetAll() {
    if (!canControl() || current.current.timer.status === 'running') return;

    const existingProgram = current.current.program;
    promptActive.current = true;
    setPromptOpen(true);
    let settled = false;

    function finish(accept: boolean) {
      if (settled) return;
      settled = true;
      promptActive.current = false;
      setPromptOpen(false);

      if (
        !accept ||
        !navigation.isFocused() ||
        !canControl() ||
        current.current.program !== existingProgram ||
        current.current.timer.status === 'running'
      ) return;

      if (existingProgram.meetingId) {
        // Read the saved Meetings program again, rather than the session snapshot.
        const result = service.forMeeting(existingProgram.meetingId, existingProgram.coVisit);
        if (!result.ok) {
          Alert.alert(timerEn.resetAllTitle, result.error.message);
          return;
        }
        replaceProgram(result.value);
      } else {
        replaceProgram({ ...existingProgram });
      }
    }

    Alert.alert(
      timerEn.resetAllTitle,
      timerEn.resetAllMessage,
      [
        { text: timerEn.keepCurrent, style: 'cancel', onPress: () => finish(false) },
        { text: timerEn.resetAll, style: 'destructive', onPress: () => finish(true) },
      ],
      { cancelable: true, onDismiss: () => finish(false) },
    );
  }

  return { notice, requestReplacement, confirmResetAll };
}
