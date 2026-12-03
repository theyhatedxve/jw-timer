import {
  createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode,
} from 'react';
import { Alert, AppState } from 'react-native';

import type { AppUpdateService, UpdateResult } from '../../backend/services/appUpdateService';
import { appUpdateDownloader } from '../../backend/files/appUpdateDownloader';
import { appUpdateEn as text } from '../../constants/strings/appUpdateEn';
import AppUpdateDialog, { type UpdateDownloadPhase } from '../components/settings/AppUpdateDialog';
import AppUpdateReminderDialog from '../components/settings/AppUpdateReminderDialog';
import { useLocalProfile } from '../hooks/useLocalProfile';
import { useOnboarding } from './OnboardingContext';

type AvailableUpdate = Extract<UpdateResult, { status: 'available' }>;
const AppUpdateContext = createContext<{
  readonly checking: boolean;
  readonly availableVersion: string | null;
  readonly checkForUpdates: () => void;
} | null>(null);

export function AppUpdateProvider({ service, children, automaticChecksEnabled = true, onOpenSettings }: {
  readonly service: AppUpdateService;
  readonly automaticChecksEnabled?: boolean;
  readonly onOpenSettings?: () => void;
  readonly children: ReactNode;
}) {
  const [checking, setChecking] = useState(false);
  const [availableVersion, setAvailableVersion] = useState<string | null>(null);
  const [reminder, setReminder] = useState<AvailableUpdate | null>(null);
  const [offer, setOffer] = useState<AvailableUpdate | null>(null);
  const [phase, setPhase] = useState<UpdateDownloadPhase>('offer');
  const [progress, setProgress] = useState(0);
  const [notice, setNotice] = useState<string | null>(null);
  const [installing, setInstalling] = useState(false);
  const pending = useRef<AbortController | null>(null);
  const activeOffer = useRef<AvailableUpdate | null>(null);
  const activeReminder = useRef<AvailableUpdate | null>(null);
  const transfer = useRef(0);
  const downloading = useRef(false);
  const openingInstaller = useRef(false);
  const alive = useRef(true);
  const { state: profile } = useLocalProfile();
  const { state: onboarding } = useOnboarding();
  const enabled = automaticChecksEnabled && profile.status === 'ready' &&
    (profile.profile !== null || (onboarding.ok && onboarding.completed));

  const check = useCallback((manual: boolean): void => {
    if (!alive.current || pending.current || activeOffer.current || (!manual && activeReminder.current) || AppState.currentState !== 'active') return;
    const controller = new AbortController();
    pending.current = controller;
    setChecking(true);
    void service.check(manual, controller.signal).then(result => {
      if (controller.signal.aborted || !alive.current || AppState.currentState !== 'active') return;
      if (result.status === 'available') {
        setAvailableVersion(result.version);
        if (manual) {
          activeReminder.current = null;
          setReminder(null);
          activeOffer.current = result;
          setOffer(result);
          setPhase('offer');
          setNotice(null);
        } else {
          activeReminder.current = result;
          setReminder(result);
        }
      } else if (manual && result.status === 'current') {
        setAvailableVersion(null);
        Alert.alert(text.currentTitle, text.currentMessage);
      } else if (manual && result.status === 'none') {
        setAvailableVersion(null);
        Alert.alert(text.noneTitle, text.noneMessage);
      } else if (manual && result.status === 'unavailable' && result.reason !== 'cancelled') {
        Alert.alert(text.errorTitle, text.checkErrors[result.reason], [
          { text: text.close, style: 'cancel' },
          ...(result.reason === 'configuration' ? [] : [{ text: text.tryAgain, onPress: () => check(true) }]),
        ]);
      }
    }).finally(() => {
      if (!controller.signal.aborted && alive.current) setChecking(false);
      if (pending.current === controller) pending.current = null;
    });
  }, [service]);

  useEffect(() => {
    alive.current = true;
    appUpdateDownloader.clear();
    return () => {
      alive.current = false;
      transfer.current += 1;
      pending.current?.abort();
      appUpdateDownloader.clear();
    };
  }, []);

  useEffect(() => {
    if (!enabled) return;
    check(false);
    const subscription = AppState.addEventListener('change', state => {
      if (state === 'active') {
        setChecking(false);
        check(false);
      } else {
        pending.current?.abort();
        if (downloading.current) {
          transfer.current += 1;
          downloading.current = false;
          appUpdateDownloader.cancel();
          setPhase('error');
          setNotice(text.background);
        }
      }
    });
    return () => { subscription.remove(); pending.current?.abort(); };
  }, [check, enabled]);

  useEffect(() => {
    if (phase !== 'downloading' || !offer) return;
    const interval = setInterval(() => {
      try {
        const bytes = appUpdateDownloader.progress();
        if (Number.isFinite(bytes)) setProgress(Math.max(0, Math.min(100, Math.floor(bytes / offer.asset.size * 100))));
      } catch {
        // Download failure is reported by the pending download promise.
      }
    }, 400);
    return () => clearInterval(interval);
  }, [phase, offer]);

  function close() {
    if (openingInstaller.current) return;
    transfer.current += 1;
    downloading.current = false;
    appUpdateDownloader.clear();
    activeOffer.current = null;
    setOffer(null);
    setNotice(null);
  }

  function download() {
    const release = activeOffer.current;
    if (!release || downloading.current) return;
    const operation = ++transfer.current;
    downloading.current = true;
    setPhase('downloading');
    setProgress(0);
    setNotice(null);
    void appUpdateDownloader.download(release.asset, release.version).then(() => {
      if (alive.current && operation === transfer.current) {
        downloading.current = false;
        setPhase('ready');
        setProgress(100);
      }
    }).catch(() => {
      if (alive.current && operation === transfer.current) {
        downloading.current = false;
        setPhase('error');
        setNotice(text.downloadError);
      }
    });
  }

  function install() {
    if (openingInstaller.current) return;
    openingInstaller.current = true;
    setInstalling(true);
    void appUpdateDownloader.install().then(result => {
      if (alive.current) setNotice(result === 'permission' ? text.permission : text.installerOpened);
    }).catch(() => {
      if (alive.current) {
        setNotice(text.installError);
        setPhase('error');
      }
    }).finally(() => {
      openingInstaller.current = false;
      if (alive.current) setInstalling(false);
    });
  }

  function dismissReminder() {
    activeReminder.current = null;
    setReminder(null);
  }

  function openSettingsForUpdate() {
    activeReminder.current = null;
    setReminder(null);
    onOpenSettings?.();
  }

  return (
    <AppUpdateContext.Provider value={{ checking, availableVersion, checkForUpdates: () => check(true) }}>
      {children}
      {reminder && !offer ? (
        <AppUpdateReminderDialog
          version={reminder.version}
          size={reminder.asset.size}
          onUpdateNow={openSettingsForUpdate}
          onLater={dismissReminder}
        />
      ) : null}
      {offer ? <AppUpdateDialog version={offer.version} size={offer.asset.size} phase={phase} progress={progress} notice={notice}
        installing={installing} onDownload={download} onInstall={install} onClose={close} /> : null}
    </AppUpdateContext.Provider>
  );
}

export function useAppUpdates() {
  const value = useContext(AppUpdateContext);
  if (!value) throw new Error('AppUpdateProvider is required.');
  return value;
}
