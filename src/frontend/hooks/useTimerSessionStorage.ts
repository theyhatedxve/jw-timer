import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState } from 'react-native';
import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { pause, restart, type TimerState } from '../../backend/domain/timer/timer';
import { createProgramTimer, type TimerProgram } from '../../backend/domain/timer/timerProgram';
import { restoreSession, resumeInterruptedSession, type SessionCheckpoint } from '../../backend/domain/timer/timerCheckpoint';
import type { TimerSessionService } from '../../backend/services/timerSessionService';
import { timerEn } from '../../constants/strings/timerEn';

interface Runtime {
  readonly program: TimerProgram;
  readonly timer: TimerState;
}

interface TimerStorageOptions {
  readonly service: TimerSessionService;
  readonly promptActive: { current: boolean };
  readonly setPromptOpen: (open: boolean) => void;
  readonly setFullscreen: (fullscreen: boolean) => void;
}

export function useTimerSessionStorage({ service, promptActive, setPromptOpen, setFullscreen }: TimerStorageOptions) {
  const navigation = useNavigation();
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
  const recoveryPromptEpoch = useRef(0);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState('');
  const [dbInfo, setDbInfo] = useState('Opening local storage…');
  const [savedAt, setSavedAt] = useState<number | null>(null);
  const [pendingRecovery, setPendingRecovery] =
    useState<SessionCheckpoint | null>(null);

  const recovery = useRef<SessionCheckpoint | null>(null);
  const [now, setNow] = useState(() => performance.now());
  const [active, setActive] = useState(
    AppState.currentState === 'active',
  );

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
  }, [commit, restoreInterruption, service, setFullscreen]);
  useFocusEffect(
    useCallback(() => {
      return () => {
        recoveryPromptEpoch.current += 1;
        setFullscreen(false);
      };
    }, [setFullscreen]),
  );

  const canControl = useCallback((): boolean => {
    return (
      initialized.current &&
      foreground.current &&
      interruption.current === null &&
      !storageFailed.current &&
      recovery.current === null &&
      !promptActive.current
    );
  }, [promptActive]);

  function restoreCheckpoint() {
    const saved = recovery.current;

    if (!saved || promptActive.current) return;

    if (commit({
      program: saved.program,
      timer: restoreSession(saved),
    })) {
      clearRecovery();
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
        clearRecovery();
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

  const clearRecovery = useCallback(() => {
    recovery.current = null;
    setPendingRecovery(null);
  }, []);

  return {
    session, current, initialized, hasCheckpoint, storageFailed, ready, error, dbInfo, savedAt,
    pendingRecovery, now, active, commit, canControl, clearRecovery, restoreCheckpoint, restartRecoveredPart,
  };
}
