import { Modal, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { appUpdateEn as text } from '../../../constants/strings/appUpdateEn';
import { spacing } from '../../../constants/theme';
import AppButton from '../common/AppButton';
import AppIcon from '../common/AppIcon';
import { useAppTheme } from '../../context/AppearanceContext';

export type UpdateDownloadPhase = 'offer' | 'downloading' | 'ready' | 'error';

export default function AppUpdateDialog({ version, size, phase, progress, notice, installing, onDownload, onInstall, onClose }: {
  readonly version: string;
  readonly size: number;
  readonly phase: UpdateDownloadPhase;
  readonly progress: number;
  readonly notice: string | null;
  readonly installing: boolean;
  readonly onDownload: () => void;
  readonly onInstall: () => void;
  readonly onClose: () => void;
}) {
  const { palette } = useAppTheme();
  const title = phase === 'downloading' ? text.downloading
    : phase === 'ready' ? text.ready : text.availableTitle;
  return (
    <Modal transparent animationType="fade" onRequestClose={onClose} supportedOrientations={['portrait', 'landscape']}>
      <SafeAreaView className="flex-1 bg-black/60">
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: spacing.large }}>
          <View accessibilityViewIsModal className="w-full max-w-lg self-center gap-app-medium rounded-app-card border border-app-divider bg-app-surface p-app-large">
            <View className="flex-row items-center gap-app-small">
              <AppIcon name="bell" color={palette.brand} size={24} />
              <Text accessibilityRole="header" className="flex-1 text-app-title font-bold text-app-text">{title}</Text>
            </View>
            <Text className="text-app-body text-app-secondary">{text.availableMessage(version)}</Text>
            <Text className="text-sm text-app-secondary">{text.fileSize(size)}</Text>
            {phase === 'downloading' ? (
              <View accessibilityRole="progressbar" accessibilityLabel={text.downloading}
                accessibilityValue={{ min: 0, max: 100, now: progress }} className="gap-app-small">
                <View className="h-2 overflow-hidden rounded-full bg-app-border">
                  <View className="h-full bg-app-brand" style={{ width: `${progress}%` }} />
                </View>
                <Text className="text-app-body text-app-text">{text.progress(progress)}</Text>
              </View>
            ) : null}
            {phase === 'ready' ? <Text className="text-app-body text-app-secondary">{text.readyMessage}</Text> : null}
            {notice ? <Text accessibilityRole={phase === 'error' ? 'alert' : undefined} accessibilityLiveRegion="polite" className="text-app-body text-app-text">{notice}</Text> : null}
            {phase === 'offer' || phase === 'error'
              ? <AppButton label={phase === 'error' ? text.tryAgain : text.download} onPress={onDownload} />
              : phase === 'ready'
                ? <AppButton label={installing ? text.installing : text.install} disabled={installing} onPress={onInstall} />
                : null}
            <AppButton label={phase === 'downloading' ? text.cancel : phase === 'offer' ? text.later : text.close}
              variant="secondary" onPress={onClose} disabled={installing} />
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
