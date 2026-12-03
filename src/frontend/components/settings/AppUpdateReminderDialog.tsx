import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { appUpdateEn as text } from '../../../constants/strings/appUpdateEn';
import { spacing } from '../../../constants/theme';
import { useAppTheme } from '../../context/AppearanceContext';
import AppButton from '../common/AppButton';
import AppIcon from '../common/AppIcon';

interface Props {
  readonly version: string;
  readonly size: number;
  readonly onUpdateNow: () => void;
  readonly onLater: () => void;
}

export default function AppUpdateReminderDialog({
  version,
  size,
  onUpdateNow,
  onLater,
}: Props) {
  const { palette } = useAppTheme();

  return (
    <Modal
      transparent
      animationType="fade"
      onRequestClose={onLater}
      supportedOrientations={['portrait', 'landscape']}
    >
      <SafeAreaView className="flex-1 bg-black/60">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: spacing.large }}
        >
          <View
            accessibilityViewIsModal
            className="w-full max-w-app-content self-center gap-app-medium rounded-app-card border border-app-border bg-app-surface p-app-large"
          >
            <View className="flex-row items-center gap-app-small">
              <View className="rounded-app-button bg-app-selection p-app-small">
                <AppIcon name="bell" color={palette.onSelection} size={20} />
              </View>
              <Text
                accessibilityRole="header"
                className="flex-1 text-xl font-bold text-app-text"
              >
                {text.reminderTitle}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={text.later}
                onPress={onLater}
                className="min-h-app-touch min-w-app-touch items-center justify-center rounded-app-button active:opacity-75"
              >
                <AppIcon name="close" color={palette.secondary} size={20} />
              </Pressable>
            </View>

            <View className="gap-app-small rounded-app-card bg-app-selection p-app-medium">
              <View className="flex-row flex-wrap items-center justify-between gap-app-small">
                <Text className="text-xs font-semibold uppercase tracking-wide text-app-onSelection">
                  {text.availableTitle}
                </Text>
                <View className="rounded-full bg-app-surface px-2.5 py-0.5">
                  <Text className="text-xs font-bold tabular-nums text-app-text">
                    v{version}
                  </Text>
                </View>
              </View>
              <Text className="text-app-body font-semibold text-app-text">
                {text.availableMessage(version)}
              </Text>
              <Text className="text-xs tabular-nums text-app-secondary">
                {text.fileSize(size)}
              </Text>
            </View>

            <Text className="text-sm text-app-secondary">
              {text.reminderMessage}
            </Text>

            <View className="gap-app-small">
              <AppButton label={text.updateNow} onPress={onUpdateNow} />
              <AppButton label={text.later} variant="secondary" onPress={onLater} />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
