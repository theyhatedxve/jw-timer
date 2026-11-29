import { useCallback, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';

import type { WolProgramRequest } from '../../backend/domain/imports/wolProgram';
import type { MonthlyWolImporter } from '../../backend/services/onlineWorkbookImport';
import { workbookImportEn as text } from '../../constants/strings/workbookImportEn';

export function useOnlineWorkbookImport(
  importer: MonthlyWolImporter,
  request: WolProgramRequest | null,
  showWeek: (date: string) => void,
) {
  const active = useRef<AbortController | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useFocusEffect(useCallback(() => {
    const subscription = AppState.addEventListener('change', state => {
      if (state !== 'active') active.current?.abort();
    });
    return () => {
      subscription.remove();
      active.current?.abort();
      active.current = null;
      setBusy(false);
    };
  }, []));

  async function run() {
    if (active.current || !request || AppState.currentState !== 'active') return;
    const controller = new AbortController();
    active.current = controller;
    setBusy(true);
    setMessage('');
    setError('');

    try {
      const result = await importer(request, controller.signal);
      if (active.current !== controller) return;
      if (!result.ok) {
        setError(result.error.message);
        return;
      }
      if (!result.value) return;
      setMessage(text.wolMonthSummary(result.value.scope === 'workbook' ? text.workbookIssue : result.value.month, result.value.imported, result.value.alreadySaved, result.value.unavailable.length, result.value.cancelled));
      if (result.value.unavailable.length) setError(text.wolMissingWeeks(result.value.unavailable.join(", ")));
      if (!result.value.cancelled) showWeek(result.value.monday);
    } catch {
      if (!controller.signal.aborted) setError(text.wolFailed);
    } finally {
      if (active.current === controller) {
        active.current = null;
        setBusy(false);
      }
    }
  }

  return {
    busy, message, error,
    ready: request !== null,
    run: () => { void run(); },
    cancel: () => active.current?.abort(),
  };
}
