import Constants from 'expo-constants';

import { readLastUpdateAttempt, writeLastUpdateAttempt } from '../backend/database/repositories/appUpdateRepository';
import { fetchLatestAppRelease } from '../backend/online/appReleaseSource';
import { createAppUpdateService } from '../backend/services/appUpdateService';

// OTA updates are disabled; this is the version bundled with the installed APK.
export const appUpdateService = createAppUpdateService({
  installedVersion: Constants.expoConfig?.version ?? '',
  readLastAttempt: readLastUpdateAttempt,
  writeLastAttempt: writeLastUpdateAttempt,
  fetchLatest: fetchLatestAppRelease,
});
