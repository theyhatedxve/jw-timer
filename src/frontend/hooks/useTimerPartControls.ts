import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, AppState, type AlertButton } from 'react-native';
import { useIsFocused, useNavigation } from '@react-navigation/native';
import { next, pause, restart, start } from '../../backend/domain/timer/timer';
import { editSessionPart, switchProgramPart } from '../../backend/domain/timer/timerAgenda';
import type { TimerProgram } from '../../backend/domain/timer/timerProgram';
import { timerEn } from '../../constants/strings/timerEn';
import type { useTimerSessionStorage } from './useTimerSessionStorage';

interface PartControlsOptions {
  readonly storage: Pick<ReturnType<typeof useTimerSessionStorage>, 'current' | 'commit' | 'canControl' | 'active'>;
  readonly promptActive: { current: boolean };
  readonly setPromptOpen: (open: boolean) => void;
}

export function useTimerPartControls({ storage, promptActive, setPromptOpen }: PartControlsOptions) {
  const navigation = useNavigation();
  const focused = useIsFocused();
  const { current, commit, canControl, active } = storage;
  const [pendingPartSelection, setPendingPartSelection] = useState<{
    readonly index: number;
    readonly program: TimerProgram;
  } | null>(null);
  const pendingSelectionRef = useRef<{
    readonly index: number;
    readonly program: TimerProgram;
  } | null>(null);

  const cancelSelectPart = useCallback(() => {
    if (!pendingSelectionRef.current) return;
    pendingSelectionRef.current = null;
    promptActive.current = false;
    setPromptOpen(false);
    setPendingPartSelection(null);
  }, [promptActive, setPromptOpen]);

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
  }, [canControl, commit, current, navigation, promptActive, setPromptOpen]);

  useEffect(() => {
    if (!focused || !active) cancelSelectPart();
  }, [focused, active, cancelSelectPart]);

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

  return {
    confirmReset, toggleRunning, selectPart, pendingPartSelection, confirmSelectPart,
    cancelSelectPart, advancePart, openPartMenu, editPart,
  };
}
