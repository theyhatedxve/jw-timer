import './global.css';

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
import { OnboardingProvider } from './src/frontend/context/OnboardingContext';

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
            <NavigationContainer theme={navigationTheme} linking={linking}>
              <AppNavigator />
            </NavigationContainer>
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
