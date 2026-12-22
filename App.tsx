import './global.css';
import { MeetingRemindersProvider } from './src/frontend/context/MeetingRemindersContext';
import { meetingReminderService } from './src/bootstrap/meetingReminderDependencies';
import { TutorialProvider } from './src/frontend/context/TutorialContext';
import TutorialCoachmark from './src/frontend/components/onboarding/TutorialCoachmark';
import type { RootStackParamList } from './src/frontend/navigation/types';
import { tutorialService } from './src/bootstrap/tutorialDependencies';

import { useEffect, useRef, useState } from 'react';
import { AppState, StyleSheet, View } from 'react-native';
import Constants from 'expo-constants';
import WhatsNewDialog from './src/frontend/components/settings/WhatsNewDialog';
import { whatsNewService } from './src/bootstrap/whatsNewDependencies';
import { whatsNewEn } from './src/constants/strings/whatsNewEn';
import StartupLoadingScreen from './src/frontend/components/common/StartupLoadingScreen';
import { useLocalProfile } from './src/frontend/hooks/useLocalProfile';

import { AppUpdateProvider } from './src/frontend/context/AppUpdateContext';
import { appUpdateService } from './src/bootstrap/appUpdateDependencies';

import { AppResetProvider } from './src/frontend/context/AppResetContext';
import { appResetService } from './src/bootstrap/appResetDependencies';

import {
  DarkTheme,
  DefaultTheme,
  NavigationContainer,
  useNavigationContainerRef,
} from '@react-navigation/native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';

import {
  AppearanceProvider,
  useAppTheme,
} from './src/frontend/context/AppearanceContext';
import { FullscreenTimerProvider } from './src/frontend/context/FullscreenTimerContext';
import { fullscreenTimerService } from './src/bootstrap/fullscreenTimerDependencies';
import { ProfileProvider } from './src/frontend/context/ProfileContext';
import AppNavigator from './src/frontend/navigation/AppNavigator';
import { linking } from './src/frontend/navigation/linking';
import { profileService } from './src/bootstrap/profileDependencies';
import { appearanceService } from './src/bootstrap/appearanceDependencies';
import { onboardingService } from './src/bootstrap/onboardingDependencies';
import { OnboardingProvider, useOnboarding } from './src/frontend/context/OnboardingContext';

function StartupNavigation({ navigationTheme }: {
  readonly navigationTheme: typeof DefaultTheme;
}) {
  const { resolved } = useAppTheme();
  const navigationRef = useNavigationContainerRef<RootStackParamList>();
  const { state: profile } = useLocalProfile();
  const { state: onboarding } = useOnboarding();
  const [navigationReady, setNavigationReady] = useState(false);
  const frame = useRef<number | null>(null);
  const [releaseState, setReleaseState] = useState<'pending' | 'visible' | 'done'>('pending');
  const [releaseSaveFailed, setReleaseSaveFailed] = useState(false);
  const [tutorialState, setTutorialState] = useState<'pending' | 'visible' | 'done'>('pending');
  const [foreground, setForeground] = useState(AppState.currentState === 'active');
  const version = Constants.expoConfig?.version;
  const canEnter = profile.status === 'ready' &&
    (profile.profile !== null || (onboarding.ok && onboarding.completed));

  useEffect(() => {
    const subscription = AppState.addEventListener('change', state => setForeground(state === 'active'));
    return () => subscription.remove();
  }, []);

  useEffect(() => {
    if (!navigationReady || !canEnter || profile.status !== 'ready' || profile.profile === null || tutorialState !== 'pending') return;
    const saved = tutorialService.load();
    setTutorialState(saved.ok && saved.completed ? 'done' : 'visible');
  }, [navigationReady, canEnter, tutorialState, profile]);

  useEffect(() => {
    if (navigationReady && canEnter && tutorialState === 'visible' && navigationRef.isReady()) {
      navigationRef.navigate('Main', { screen: 'Home' });
    }
  }, [navigationReady, canEnter, tutorialState, navigationRef]);

  function finishTutorial(): boolean {
    if (!tutorialService.complete()) return false;
    setTutorialState('done');
    return true;
  }

  useEffect(() => {
    if (!navigationReady || !canEnter || (profile.status === 'ready' && profile.profile !== null && tutorialState !== 'done') || releaseState !== 'pending') return;
    setReleaseState(version && whatsNewEn.releases[version]?.length && whatsNewService.shouldShow(version)
      ? 'visible' : 'done');
  }, [navigationReady, canEnter, tutorialState, releaseState, version, profile]);

  function closeRelease() {
    if (version && whatsNewService.acknowledge(version)) {
      setReleaseSaveFailed(false);
      setReleaseState('done');
    } else setReleaseSaveFailed(true);
  }

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
  }, []);

  // Failed initialization must expose the existing recovery UI, not an endless loader.
  const failed = profile.status === 'error' ||
    (profile.status === 'ready' && profile.profile === null && !onboarding.ok);
  const loading = !failed && (profile.status === 'loading' || !navigationReady);

  return (
    <TutorialProvider active={navigationReady && canEnter && tutorialState === 'visible'}
      hasProfile={profile.status === 'ready' && profile.profile !== null}
      onStart={() => setTutorialState('visible')} onFinish={finishTutorial}
      onLater={() => setTutorialState('done')}
      onNavigate={screen => { if (navigationRef.isReady()) navigationRef.navigate('Main', { screen }); }}>
    <MeetingRemindersProvider canOpen={navigationReady && !loading && !failed && canEnter}
      onOpen={target => {
        if (navigationRef.isReady()) navigationRef.navigate('Main', { screen: 'Meetings', params: {
          reminderDate: target.meetingDate, reminderType: target.meetingType, requestId: 'reminder-' + Date.now(),
        } });
      }}>
    <AppUpdateProvider service={appUpdateService}
      automaticChecksEnabled={navigationReady && canEnter && (profile.status === 'ready' && profile.profile === null || tutorialState === 'done') && releaseState === 'done'}
      onOpenSettings={() => { if (navigationRef.isReady()) navigationRef.navigate('AppUpdates'); }}>
    <View style={startupStyles.fill}>
      <View style={startupStyles.fill} pointerEvents={loading ? 'none' : 'auto'}
        accessibilityElementsHidden={loading}
        importantForAccessibility={loading ? 'no-hide-descendants' : 'auto'}>
        <NavigationContainer ref={navigationRef} theme={navigationTheme} linking={linking}
          fallback={<StartupLoadingScreen scheme={resolved} />}
          onReady={() => {
            // Keep the loading surface through the initial navigation commit.
            frame.current = requestAnimationFrame(() => {
              frame.current = null;
              setNavigationReady(true);
            });
          }}>
          <AppNavigator />
        </NavigationContainer>
      </View>
      {!loading && !failed && canEnter && foreground && (profile.status === 'ready' && profile.profile === null || tutorialState === 'done') && releaseState === 'visible' && version ? (
        <WhatsNewDialog version={version} failed={releaseSaveFailed} onClose={closeRelease}
          onLater={() => setReleaseState('done')} />
      ) : null}
      {!loading && !failed && foreground ? <TutorialCoachmark /> : null}
      {loading ? (
        <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
          <StartupLoadingScreen scheme={resolved} />
        </View>
      ) : null}
    </View>
    </AppUpdateProvider>
    </MeetingRemindersProvider>
    </TutorialProvider>
  );
}

const startupStyles = StyleSheet.create({ fill: { flex: 1 } });

function ThemedApplication() {
  const { resolved, palette } = useAppTheme();
  const base = resolved === 'dark' ? DarkTheme : DefaultTheme;

  const navigationTheme = {
    ...base,
    colors: {
      ...base.colors,
      background: palette.canvas,
      card: palette.surface,
      text: palette.text,
      border: palette.border,
      primary: palette.brand,
    },
  };

  return (
    <>
      <StatusBar style={resolved === 'dark' ? 'light' : 'dark'} />

      <ProfileProvider service={profileService}>
        <OnboardingProvider service={onboardingService}>
          <StartupNavigation navigationTheme={navigationTheme} />
        </OnboardingProvider>
      </ProfileProvider>
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppResetProvider service={appResetService} beforeReset={meetingReminderService.clear}>
        <AppearanceProvider service={appearanceService}>
          <FullscreenTimerProvider service={fullscreenTimerService}>
            <ThemedApplication />
          </FullscreenTimerProvider>
        </AppearanceProvider>
      </AppResetProvider>
    </SafeAreaProvider>
  );
}
