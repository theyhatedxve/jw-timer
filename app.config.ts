import type { ExpoConfig } from 'expo/config';

const config: ExpoConfig = {
  name: 'JW Timer',
  slug: 'jw-timer-phase-0',
  extra: {
    eas: {
      projectId: '4f071d91-2a8c-4feb-9faf-e3c25588a7a4',
    },
  },
  icon: './assets/app-icon.png',
  version: '0.0.7',
  scheme: 'jwtimer-prototype',
  platforms: ['android'],
  orientation: 'default',
  userInterfaceStyle: 'automatic',
  updates: { enabled: false },
  android: {
    package: 'com.jwtimer.feasibility',
    versionCode: 7,
    // Avoid Android's automatic cloud backup for the local prototype database.
    allowBackup: false,
    blockedPermissions: ['android.permission.RECORD_AUDIO'],
  },
  plugins: [
    './plugins/withWindowsCmake.cjs',
    './plugins/withReleaseSigning.cjs',
    'expo-sqlite',
    'expo-notifications',
    ['expo-dev-client', { launchMode: 'most-recent' }],
  ],
};

export default config;
