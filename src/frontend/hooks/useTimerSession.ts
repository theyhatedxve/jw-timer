import { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, BackHandler, useWindowDimensions } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { NavigationBar } from 'expo-navigation-bar';
import { elapsed, formatTime } from '../../backend/domain/timer/timer';
import type { TimerSessionService } from '../../backend/services/timerSessionService';
import type { TimerProgramRequest } from '../navigation/types';
import { useTimerSessionStorage } from './useTimerSessionStorage';
import { useTimerProgramLoading } from './useTimerProgramLoading';
import { useTimerPartControls } from './useTimerPartControls';

export function useTimerSession(
  service: TimerSessionService,
  request: TimerProgramRequest | undefined,
) {
  const navigation = useNavigation();
  const focused = useIsFocused();
  const { width, height, fontScale } = useWindowDimensions();
  const [fullscreen, setFullscreen] = useState(false);
  const [keepAwake, setKeepAwake] = useState(true);
  const [promptOpen, setPromptOpen] = useState(false);
  const promptActive = useRef(false);
  const storage = useTimerSessionStorage({ service, promptActive, setPromptOpen, setFullscreen });
  const { session, current, ready, error, dbInfo, savedAt, active, now, pendingRecovery, commit } = storage;
  const { notice, requestReplacement, confirmResetAll } = useTimerProgramLoading({
    service, request, storage, promptActive, promptOpen, setPromptOpen, setFullscreen,
  });
  const partControls = useTimerPartControls({ storage, promptActive, setPromptOpen });

  useEffect(() => {
    if (!focused) return;

    NavigationBar.setHidden(fullscreen && active);

    const back = BackHandler.addEventListener(
      'hardwareBackPress',
      () => {
        if (!fullscreen || !active) return false;

        setFullscreen(false);
        return true;
      },
    );

    return () => {
      back.remove();
      NavigationBar.setHidden(false);
    };
  }, [focused, fullscreen, active]);

  const { program, timer } = session;
  const overtime = elapsed(timer, now) >= timer.durationMs;

  const stateLabel =
    timer.status === 'running' && overtime
      ? 'Overtime'
      : {
          ready: 'Ready to start',
          running: 'Running',
          paused: 'Paused',
          completed: 'Program completed',
        }[timer.status];

  useEffect(() => {
    if (focused && ready && !pendingRecovery) {
      AccessibilityInfo.announceForAccessibility(stateLabel);
    }
  }, [focused, ready, pendingRecovery, stateLabel]);

  const digits = formatTime(timer, now);

  const displaySize = fullscreen
    ? Math.max(22, Math.min(
      height * 0.44 / fontScale,
      (Math.min(width, 1200) - 64) / (digits.length * 0.68 * fontScale),
    ))
    : Math.max(
      22,
      Math.min(
        128,
        (Math.min(width, 640) - 96) /
          (digits.length * 0.62 * fontScale),
      ),
    );

  return {
    program,
    timer,
    pendingRecovery,
    ready,
    error,
    notice,
    dbInfo,
    savedAt,
    fullscreen,
    active: active && focused,
    keepAwake,
    setKeepAwake,
    overtime,
    stateLabel,
    locked:
      !ready ||
      pendingRecovery !== null ||
      error !== '' ||
      promptOpen,
    digits,
    displaySize,
    partTitle:
      program.parts[timer.partIndex]?.title ?? 'Unavailable part',
    recoveryTitle: pendingRecovery
      ?.program.parts[pendingRecovery.partIndex]?.title ?? '',
    isLastPart: timer.partIndex === program.parts.length - 1,
    ...partControls,
    confirmResetAll,
    restoreCheckpoint: storage.restoreCheckpoint,
    restartRecoveredPart: storage.restartRecoveredPart,
    retrySaving: () => commit(current.current),
    toggleFullscreen: () => {
      setFullscreen(value => !value);
    },
    loadShortParts: () => {
      requestReplacement(service.practice(10_000));
    },
    loadLongParts: () => {
      requestReplacement(service.practice(3_600_000));
    },
    openDiagnostics: () => navigation.navigate('Diagnostics'),

    nowMs: now,
    openSettings: () => navigation.navigate('Settings'),
  };
}
