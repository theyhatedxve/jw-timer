import {
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';

import {
  AccessibilityInfo,
  Alert,
  AppState,
  BackHandler,
  useWindowDimensions,
} from 'react-native';

import {
  useFocusEffect,
  useIsFocused,
  useNavigation,
} from '@react-navigation/native';

import { NavigationBar } from 'expo-navigation-bar';

import {
  elapsed,
  formatTime,
  next,
  pause,
  restart,
  start,
  type TimerState,
} from '../../backend/domain/timer/timer';

import {
  createProgramTimer,
  restoreSession,
  resumeInterruptedSession,
  type SessionCheckpoint,
  type TimerProgram,
} from '../../backend/domain/timer/timerProgram';

import type {
  TimerSessionService,
} from '../../backend/services/timerSessionService';

import type {
  TimerProgramRequest,
} from '../navigation/types';

import {
  editSessionPart,
  switchProgramPart,
} from '../../backend/domain/timer/timerAgenda';

import {
  timerEn,
} from '../../constants/strings/timerEn';

import type { AlertButton } from 'react-native';

interface Runtime {
  readonly program: TimerProgram;
  readonly timer: TimerState;
}

export function useTimerSession(
  service: TimerSessionService,
  request: TimerProgramRequest | undefined,
) {
  const navigation = useNavigation();
  const focused = useIsFocused();
  const { width, height, fontScale } = useWindowDimensions();

  const [session, setSession] = useState<Runtime>(() => {
    const program = service.practice();

    return {
      program,
      timer: createProgramTimer(program),
    };
  });

  const current = useRef(session);
  const initialized = useRef(false);
  const foreground = useRef(AppState.currentState === 'active');
  const lastCheckpoint = useRef<SessionCheckpoint | null>(null);
  const interruption = useRef<SessionCheckpoint | null>(null);
  const hasCheckpoint = useRef(false);
  const storageFailed = useRef(false);
  const promptActive = useRef(false);
  const recoveryPromptEpoch = useRef(0);
  const handledRequest = useRef<string | null>(null);
  const latestRequest = useRef<string | null>(null);

  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');
  const [dbInfo, setDbInfo] = useState('Opening local storage…');
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [pendingRecovery, setPendingRecovery] =
    useState<SessionCheckpoint | null>(null);

  const recovery = useRef<SessionCheckpoint | null>(null);

  const [promptOpen, setPromptOpen] = useState(false);
  const [pendingPartSelection, setPendingPartSelection] = useState<{
    readonly index: number;
    readonly program: TimerProgram;
  } | null>(null);
  const pendingSelectionRef = useRef<{
    readonly index: number;
    readonly program: TimerProgram;
  } | null>(null);
  const [now, setNow] = useState(() => performance.now());
  const [fullscreen, setFullscreen] = useState(false);
  const [active, setActive] = useState(
    AppState.currentState === 'active',
  );
  const [keepAwake, setKeepAwake] = useState(true);

  const requestKey = request
    ? `${request.requestId}:${request.meetingId}`
    : null;

  useEffect(() => {
    latestRequest.current = requestKey;
  }, [requestKey]);

  const show = useCallback((value: Runtime) => {
    current.current = value;
    setSession(value);
    setNow(performance.now());
  }, []);

  const commit = useCallback((value: Runtime): boolean => {
    try {
      const saved = service.save(
        value.program,
        value.timer,
        performance.now(),
        Date.now(),
      );

      lastCheckpoint.current = saved;
      hasCheckpoint.current = true;
      storageFailed.current = false;
      setSavedAt(saved.savedAtMs);
      setError('');
      show(value);
      return true;
    } catch {
      const previous = current.current;

      show({
        ...previous,
        timer: pause(previous.timer, performance.now(), Date.now()),
      });

      storageFailed.current = true;

      setError(
        'Checkpoint could not be saved. Timing is paused. Free storage, then retry saving.',
      );

      return false;
    }
  }, [service, show]);

  const restoreInterruption = useCallback((saved: SessionCheckpoint) => {
    const decision = resumeInterruptedSession(saved, Date.now(), performance.now());
    const value = { program: saved.program, timer: decision.timer };
    // Keep the correct program visible even if persisting the resumed state fails.
    show(value);
    if (decision.requiresRecovery) {
      recovery.current = saved;
      setPendingRecovery(saved);
    } else if (saved.status !== 'completed') {
      commit(value);
    }
  }, [commit, show]);

  useEffect(() => {
    try {
      const saved = service.load();
      setDbInfo(service.info());
      if (saved) {
        lastCheckpoint.current = saved;
        hasCheckpoint.current = true;
        setSavedAt(saved.savedAtMs);
        if (foreground.current) {
          restoreInterruption(saved);
        } else {
          interruption.current = saved;
          show({ program: saved.program, timer: restoreSession(saved) });
        }
      }
      initialized.current = true;
      setReady(true);
    } catch {
      storageFailed.current = true;
      setError(
        'Local storage could not be opened or its checkpoint is invalid. Existing data was preserved.',
      );
    }
  }, [service, show, restoreInterruption]);

  useEffect(() => {
    let lastSave = performance.now();
    const ticker = setInterval(() => {
      if (!foreground.current || interruption.current !== null) return;
      const tick = performance.now();
      const value = current.current;
      setNow(tick);
      if (
        initialized.current && !storageFailed.current && recovery.current === null &&
        value.timer.status === 'running' && tick - lastSave >= 1000
      ) {
        lastSave = tick;
        commit(value);
      }
    }, 100);

    const lifecycle = AppState.addEventListener('change', state => {
      const isForeground = state === 'active';
      foreground.current = isForeground;
      setActive(isForeground);
      if (!isForeground) {
        recoveryPromptEpoch.current += 1;
        setFullscreen(false);
        if (
          interruption.current === null && initialized.current && hasCheckpoint.current &&
          !storageFailed.current && recovery.current === null
        ) {
          // Keep the running status and capture the beginning of the absence once.
          if (commit(current.current)) interruption.current = lastCheckpoint.current;
        }
      } else {
        const saved = interruption.current;
        interruption.current = null;
        if (saved && !storageFailed.current && recovery.current === null) {
          restoreInterruption(saved);
        }
        lastSave = performance.now();
        setNow(lastSave);
      }
    });

    return () => {
      clearInterval(ticker);
      lifecycle.remove();
      if (
        initialized.current && hasCheckpoint.current && !storageFailed.current &&
        recovery.current === null && interruption.current === null && foreground.current
      ) {
        const value = current.current;
        try {
          // A normal unmount preserves running status; abrupt kills use the latest periodic checkpoint.
          service.save(value.program, value.timer, performance.now(), Date.now());
        } catch {
          // The previous committed checkpoint remains available for recovery.
        }
      }
    };
  }, [commit, restoreInterruption, service]);
  useFocusEffect(
    useCallback(() => {
      return () => {
        recoveryPromptEpoch.current += 1;
        setFullscreen(false);
      };
    }, []),
  );

  const cancelSelectPart = useCallback(() => {
    if (!pendingSelectionRef.current) return;
    pendingSelectionRef.current = null;
    promptActive.current = false;
    setPromptOpen(false);
    setPendingPartSelection(null);
  }, []);

  const confirmSelectPart = useCallback(() => {
    const pending = pendingSelectionRef.current;
    if (!pending) return;
    pendingSelectionRef.current = null;
    promptActive.current = false;
    setPromptOpen(false);
    setPendingPartSelection(null);

    if (
      !canControl() ||
      !navigation.isFocused() ||
      current.current.program !== pending.program
    ) {
      return;
    }

    commit({
      program: pending.program,
      timer: switchProgramPart(
        pending.program,
        current.current.timer,
        pending.index,
        performance.now(),
        Date.now(),
      ),
    });
  }, [commit, navigation]);

  useEffect(() => {
    if (!focused || !active) cancelSelectPart();
  }, [focused, active, cancelSelectPart]);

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

  const replaceProgram = useCallback((
    program: TimerProgram,
  ) => {
    const replaced = commit({
      program,
      timer: createProgramTimer(program),
    });

    if (replaced) {
      recovery.current = null;
      setPendingRecovery(null);
      setNotice('');
      setFullscreen(false);
    }
  }, [commit]);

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
  }, [commit, navigation, replaceProgram]);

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

    const result = service.forMeeting(request.meetingId);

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
  ]);

  function canControl(): boolean {
    return (
      initialized.current &&
      foreground.current &&
      interruption.current === null &&
      !storageFailed.current &&
      recovery.current === null &&
      !promptActive.current
    );
  }

  function restoreCheckpoint() {
    const saved = recovery.current;

    if (!saved || promptActive.current) return;

    if (commit({
      program: saved.program,
      timer: restoreSession(saved),
    })) {
      recovery.current = null;
      setPendingRecovery(null);
    }
  }

  function restartRecoveredPart() {
    const saved = recovery.current;
    if (!saved || promptActive.current || !foreground.current ||
        AppState.currentState !== 'active' || !navigation.isFocused()) return;

    const epoch = recoveryPromptEpoch.current;
    function resetSavedPart() {
      if (!saved || recovery.current !== saved || recoveryPromptEpoch.current !== epoch ||
          !initialized.current || !foreground.current || interruption.current !== null ||
          AppState.currentState !== 'active' || !navigation.isFocused()) return;

      if (commit({
        program: saved.program,
        timer: restart(restoreSession(saved), Date.now()),
      })) {
        recovery.current = null;
        setPendingRecovery(null);
      }
    }

    if (saved.elapsedMs === 0) {
      resetSavedPart();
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
      if (accept) resetSavedPart();
    }

    Alert.alert(
      timerEn.recoveryRestartTitle,
      timerEn.recoveryRestartMessage(saved.program.parts[saved.partIndex]?.title ?? saved.program.title),
      [
        { text: timerEn.keepCurrent, style: 'cancel', onPress: () => finish(false) },
        { text: timerEn.restart, style: 'destructive', onPress: () => finish(true) },
      ],
      { cancelable: true, onDismiss: () => finish(false) },
    );
  }

  function toggleRunning() {
    if (!canControl()) return;

    const value = current.current;

    commit({
      ...value,
      timer: value.timer.status === 'running'
        ? pause(value.timer, performance.now(), Date.now())
        : start(value.timer, performance.now(), Date.now()),
    });
  }

  function advancePart() {
    if (!canControl()) return;

    const value = current.current;

    commit({
      ...value,
      timer: next(
        value.timer,
        performance.now(),
        value.program.parts.map(part => part.durationMs),
        Date.now(),
      ),
    });
  }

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
        const result = service.forMeeting(existingProgram.meetingId);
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

  function confirmReset() {
    if (!canControl()) return;

    Alert.alert(
      'Restart this part?',
      'Elapsed time will be cleared. The part will wait for Start.',
      [
        { text: 'Keep current', style: 'cancel' },
        {
          text: 'Restart part',
          onPress: () => {
            if (!canControl()) return;

            const value = current.current;

            commit({
              ...value,
              timer: restart(value.timer, Date.now()),
            });
          },
        },
      ],
    );
  }

function editLoadedProgram() {
  if (!canControl()) return;

  const meetingId = current.current.program.meetingId;

  if (meetingId) {
    navigation.navigate('Main', { screen: 'Meetings', params: { meetingId, requestId: String(Date.now()) } });
  }
}

function selectPart(index: number) {
  if (!canControl()) return;

  const existing = current.current;
  const part = existing.program.parts[index];

  if (
    !Number.isSafeInteger(index) ||
    index < 0 ||
    !part ||
    (
      index === existing.timer.partIndex &&
      existing.timer.status !== 'completed'
    )
  ) {
    return;
  }

  function loadSelectedPart() {
    if (
      !canControl() ||
      !navigation.isFocused() ||
      current.current.program !== existing.program
    ) {
      return;
    }

    commit({
      program: existing.program,
      timer: switchProgramPart(existing.program, current.current.timer, index, performance.now(), Date.now()),
    });
  }

  if (existing.timer.status === 'completed') {
    loadSelectedPart();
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
  const pending = { index, program: existing.program };
  pendingSelectionRef.current = pending;
  setPendingPartSelection(pending);
}

  function editPart(index: number, title: string, durationMs: number, expectedProgram: TimerProgram): boolean {
    if (!canControl() || !navigation.isFocused() || AppState.currentState !== 'active' ||
        current.current.program !== expectedProgram) return false;
    try {
      const value = current.current;
      return commit(editSessionPart(value.program, value.timer, index, title, durationMs, performance.now()));
    } catch {
      return false;
    }
  }
  function openPartMenu(index: number, onEditDuration: () => void) {
    if (!canControl()) return;

    const existing = current.current;
    const part = existing.program.parts[index];

    if (!part) return;

    function sameProgram(): boolean {
      return current.current.program === existing.program;
    }

    const buttons: AlertButton[] = [
      {
        text: timerEn.editDuration,
        onPress: () => {
          if (sameProgram() && canControl() &&
              (current.current.timer.status === 'ready' || current.current.timer.status === 'paused')) onEditDuration();
        },
      },
    ];
    if (index !== existing.timer.partIndex) {
      buttons.push({
        text: timerEn.selectPart,
        onPress: () => { if (sameProgram()) selectPart(index); },
      });
    }

    if (existing.program.meetingId) {
      buttons.push({
        text: timerEn.viewMeeting,
        onPress: () => {
          if (sameProgram()) editLoadedProgram();
        },
      });
    }

    buttons.push({
      text: timerEn.cancel,
      style: 'cancel',
    });

    Alert.alert(part.title, timerEn.partMenu, buttons);
  }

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
    confirmReset,
    confirmResetAll,
    restoreCheckpoint,
    restartRecoveredPart,
    toggleRunning,
    selectPart,
    pendingPartSelection,
    confirmSelectPart,
    cancelSelectPart,
    advancePart,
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
    openPartMenu,
    editPart,
    openSettings: () => navigation.navigate('Settings'),
  };
}
