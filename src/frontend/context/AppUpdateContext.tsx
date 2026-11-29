import {
  createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode,
} from 'react';
import { Alert, AppState, Linking } from 'react-native';

import type { AppUpdateService, UpdateResult } from '../../backend/services/appUpdateService';
import { appUpdateEn as text } from '../../constants/strings/appUpdateEn';
import { useLocalProfile } from '../hooks/useLocalProfile';
import { useOnboarding } from './OnboardingContext';

const AppUpdateContext = createContext<{
  readonly checking: boolean;
  readonly checkForUpdates: () => void;
} | null>(null);

function showResult(result: UpdateResult, manual: boolean): void {
  if (result.status === 'available') {
    Alert.alert(text.availableTitle, text.availableMessage(result.version), [
      { text: text.later, style: 'cancel' },
      {
        text: text.download,
        onPress: () => {
          void Linking.openURL(result.url).catch(() => {
            Alert.alert(text.linkErrorTitle, text.linkErrorMessage);
          });
        },
      },
    ], { cancelable: true });
  } else if (manual && result.status === 'current') {
    Alert.alert(text.currentTitle, text.currentMessage);
  } else if (manual && result.status === 'none') {
    Alert.alert(text.noneTitle, text.noneMessage);
  } else if (manual && result.status === 'unavailable') {
    Alert.alert(text.errorTitle, text.errorMessage);
  }
}

export function AppUpdateProvider({ service, children }: {
  readonly service: AppUpdateService;
  readonly children: ReactNode;
}) {
  const [checking, setChecking] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const { state: profile } = useLocalProfile();
  const { state: onboarding } = useOnboarding();
  const enabled = profile.status === 'ready' &&
    (profile.profile !== null || (onboarding.ok && onboarding.completed));

  const check = useCallback((manual: boolean) => {
    if (pending.current || AppState.currentState !== 'active') return;
    const controller = new AbortController();
    pending.current = controller;
    setChecking(true);
    void service.check(manual, controller.signal).then(result => {
      if (!controller.signal.aborted && AppState.currentState === 'active') {
        showResult(result, manual);
      }
    }).finally(() => {
      if (!controller.signal.aborted) setChecking(false);
      if (pending.current === controller) pending.current = null;
    });
  }, [service]);

  useEffect(() => {
    if (!enabled) return;
    check(false);
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        setChecking(false);
        check(false);
      } else {
        pending.current?.abort();
      }
    });
    return () => {
      subscription.remove();
      pending.current?.abort();
    };
  }, [check, enabled]);

  return (
    <AppUpdateContext.Provider value={{ checking, checkForUpdates: () => check(true) }}>
      {children}
    </AppUpdateContext.Provider>
  );
}

export function useAppUpdates() {
  const value = useContext(AppUpdateContext);
  if (!value) throw new Error('AppUpdateProvider is required.');
  return value;
}
