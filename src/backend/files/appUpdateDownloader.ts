import { requireOptionalNativeModule } from 'expo';
import type { UpdateAsset } from '../services/appUpdateService';

interface NativeAppUpdater {
  prepare(): number;
  download(url: string, size: number, sha256: string, version: string, ticket: number): Promise<boolean>;
  progress(): number;
  cancel(): void;
  clear(): void;
  install(): Promise<string>;
}

function native(): NativeAppUpdater {
  const module = requireOptionalNativeModule<NativeAppUpdater>('AppUpdater');
  if (!module) throw new Error('Rebuild the Android app to enable in-app updates.');
  return module;
}

export const appUpdateDownloader = {
  async download(asset: UpdateAsset, version: string): Promise<void> {
    const module = native();
    const ticket = module.prepare();
    const result = await module.download(asset.url, asset.size, asset.sha256, version, ticket);
    if (result !== true) throw new Error('APK download failed');
  },
  progress: (): number => native().progress(),
  cancel(): void {
    requireOptionalNativeModule<NativeAppUpdater>('AppUpdater')?.cancel();
  },
  clear(): void {
    requireOptionalNativeModule<NativeAppUpdater>('AppUpdater')?.clear();
  },
  async install(): Promise<'permission' | 'opened'> {
    const result = await native().install();
    if (result !== 'permission' && result !== 'opened') throw new Error('Installer unavailable');
    return result;
  },
};
