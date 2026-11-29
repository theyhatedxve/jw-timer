import { Modal, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { whatsNewEn as text } from '../../../constants/strings/whatsNewEn';
import { spacing } from '../../../constants/theme';
import AppButton from '../common/AppButton';

export default function WhatsNewDialog({ version, failed, onClose, onLater }: {
  readonly version: string;
  readonly failed: boolean;
  readonly onClose: () => void;
  readonly onLater: () => void;
}) {
  return (
    <Modal transparent animationType="fade" onRequestClose={failed ? onLater : onClose}
      supportedOrientations={['portrait', 'landscape']}>
      <SafeAreaView className="flex-1 bg-black/60">
        <ScrollView contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: spacing.large }}>
          <View accessibilityViewIsModal className="w-full max-w-app-content self-center gap-app-large rounded-app-card border border-app-divider bg-app-surface p-app-large">
            <View className="gap-app-small">
              <Text accessibilityRole="header" className="text-app-title font-bold text-app-text">{text.title}</Text>
              <Text className="text-app-body font-semibold text-app-onSelection">{text.version(version)}</Text>
            </View>
            {text.releases[version]?.map(item => (
              <View key={item.title} className="gap-app-small">
                <Text accessibilityRole="header" className="text-app-body font-bold text-app-text">{item.title}</Text>
                <Text className="text-app-body text-app-secondary">{item.body}</Text>
              </View>
            ))}
            {failed ? <Text accessibilityRole="alert" className="text-app-body text-app-danger">{text.saveError}</Text> : null}
            <AppButton label={text.continue} onPress={onClose} />
            {failed ? <AppButton label={text.later} variant="secondary" onPress={onLater} /> : null}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
