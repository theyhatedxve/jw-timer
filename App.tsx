import './global.css';

import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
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
  const { state: profile } = useLocalProfile();
  const { state: onboarding } = useOnboarding();
  const [navigationReady, setNavigationReady] = useState(false);
  const frame = useRef<number | null>(null);

  useEffect(() => () => {
    if (frame.current !== null) cancelAnimationFrame(frame.current);
  }, []);

  // Failed initialization must expose the existing recovery UI, not an endless loader.
  const failed = profile.status === 'error' ||
    (profile.status === 'ready' && profile.profile === null && !onboarding.ok);
  const loading = !failed && (profile.status === 'loading' || !navigationReady);

  return (
    <View style={startupStyles.fill}>
      <View style={startupStyles.fill} pointerEvents={loading ? 'none' : 'auto'}
        accessibilityElementsHidden={loading}
        importantForAccessibility={loading ? 'no-hide-descendants' : 'auto'}>
        <NavigationContainer theme={navigationTheme} linking={linking}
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
      {loading ? (
        <View style={StyleSheet.absoluteFill} accessibilityViewIsModal>
          <StartupLoadingScreen scheme={resolved} />
        </View>
      ) : null}
    </View>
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
          <AppUpdateProvider service={appUpdateService}>
            <StartupNavigation navigationTheme={navigationTheme} />
          </AppUpdateProvider>
        </OnboardingProvider>
      </ProfileProvider>
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <AppResetProvider service={appResetService}>
        <AppearanceProvider service={appearanceService}>
          <FullscreenTimerProvider service={fullscreenTimerService}>
            <ThemedApplication />
          </FullscreenTimerProvider>
        </AppearanceProvider>
      </AppResetProvider>
    </SafeAreaProvider>
  );
}
