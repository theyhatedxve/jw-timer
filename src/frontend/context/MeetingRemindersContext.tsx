import { meetingRemindersEn as text } from '../../constants/strings/meetingRemindersEn';
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { AppState } from 'react-native';
import * as Notifications from 'expo-notifications';
import { meetingReminderService } from '../../bootstrap/meetingReminderDependencies';
import { subscribeMeetingChanges } from '../../backend/services/meetingChangeEvents';
import type { ReminderState } from '../../backend/services/meetingReminderService';
import { readReminderTarget, REMINDER_PREFIX, type ReminderTarget } from '../../backend/domain/meetings/meetingReminders';
import { useLocalProfile } from '../hooks/useLocalProfile';

interface Value {
  readonly state: ReminderState | null;
  readonly busy: boolean;
  readonly error: string | null;
  refresh(): void;
  setEnabled(value: boolean): void;
}
const Context = createContext<Value | null>(null);
export function MeetingRemindersProvider({ children, canOpen, onOpen }: {
  readonly children: ReactNode;
  readonly canOpen: boolean;
  readonly onOpen: (target: ReminderTarget) => void;
}) {
  const { state: profile } = useLocalProfile();
  const [state, setState] = useState<ReminderState | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mounted = useRef(false);
  const calls = useRef(0);
  const [tap, setTap] = useState<ReminderTarget | null>(null);
  const opening = useRef(onOpen);
  opening.current = onOpen;
  const run = useCallback((enabled?: boolean) => {
    calls.current += 1;
    setBusy(true);
    const operation = enabled === undefined ? meetingReminderService.refresh() : meetingReminderService.setEnabled(enabled);
    void operation.then(value => { if (mounted.current) { setState(value); setError(null); } }, () => {
      if (mounted.current) setError(text.updateError);
    }).finally(() => {
      calls.current -= 1;
      if (mounted.current && calls.current === 0) setBusy(false);
    });
  }, []);
  useEffect(() => { mounted.current = true; return () => { mounted.current = false; }; }, []);
  useEffect(() => {
    if (profile.status !== 'ready') return;
    run();
    let timer: ReturnType<typeof setTimeout> | undefined;
    const unsubscribe = subscribeMeetingChanges(() => {
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => run(), 300);
    });
    const lifecycle = AppState.addEventListener('change', next => { if (next === 'active') run(); });
    return () => { unsubscribe(); lifecycle.remove(); if (timer) clearTimeout(timer); };
  }, [profile, run]);
  useEffect(() => {
    function receive(response: Notifications.NotificationResponse) {
      if (response.actionIdentifier !== Notifications.DEFAULT_ACTION_IDENTIFIER ||
          !response.notification.request.identifier.startsWith(REMINDER_PREFIX)) return;
      const target = readReminderTarget(response.notification.request.content.data);
      if (target) setTap(target);
    }
    const subscription = Notifications.addNotificationResponseReceivedListener(receive);
    try { const last = Notifications.getLastNotificationResponse(); if (last) receive(last); } catch { /* No retained launch response on this runtime. */ }
    return () => subscription.remove();
  }, []);
  useEffect(() => {
    if (!tap || !canOpen) return;
    opening.current(tap);
    setTap(null);
    try { Notifications.clearLastNotificationResponse(); } catch { /* The in-memory response is already consumed. */ }
  }, [tap, canOpen]);
  return <Context.Provider value={{ state, busy, error, refresh: () => run(), setEnabled: run }}>{children}</Context.Provider>;
}
export function useMeetingReminders() {
  const context = useContext(Context);
  if (!context) throw new Error('MeetingRemindersProvider is required.');
  return context;
}
