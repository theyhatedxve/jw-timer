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
      <SafeAreaView className="flex-1 bg-black/55">
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: spacing.large }}
        >
          <View
            accessibilityViewIsModal
            className="w-full max-w-app-content self-center gap-5 rounded-app-card border border-app-divider bg-app-surface p-6"
          >
            <View className="flex-row items-start gap-3">
              <View className="h-10 w-10 items-center justify-center rounded-full bg-app-selection">
                <AppIcon name="globe" color={palette.onSelection} size={20} />
              </View>
              <View className="flex-1 gap-1">
                <View className="flex-row flex-wrap items-center gap-2">
                  <Text
                    accessibilityRole="header"
                    className="text-xl font-bold leading-7 text-app-text"
                  >
                    {text.reminderTitle}
                  </Text>
                  <View className="rounded-full bg-app-selection px-2.5 py-0.5">
                    <Text className="text-xs font-bold tabular-nums text-app-onSelection">
                      v{version}
                    </Text>
                  </View>
                </View>
                <Text className="text-xs font-medium tabular-nums text-app-secondary">
                  {text.fileSize(size)}
                </Text>
              </View>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={text.later}
                onPress={onLater}
                className="min-h-app-touch min-w-app-touch items-center justify-center rounded-full bg-app-raised active:opacity-75"
              >
                <AppIcon name="close" color={palette.secondary} size={20} />
              </Pressable>
            </View>

            <View className="gap-1.5">
              <Text className="text-app-body font-semibold text-app-text">
                {text.availableMessage(version)}
              </Text>
              <Text className="text-sm leading-5 text-app-secondary">
                {text.reminderMessage}
              </Text>
            </View>

            <View className="gap-2.5 pt-1">
              <AppButton label={text.updateNow} onPress={onUpdateNow} />
              <AppButton label={text.later} variant="secondary" onPress={onLater} />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
