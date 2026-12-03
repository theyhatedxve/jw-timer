import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { TimedPart } from '../../../backend/domain/timer/timerProgram';
import { timerEn as text } from '../../../constants/strings/timerEn';
import { timerPresentationEn as presentation } from '../../../constants/strings/timerPresentationEn';
import { spacing } from '../../../constants/theme';
import { useAppTheme } from '../../context/AppearanceContext';
import { formatTimerDuration } from '../../utils/timerPartPresentation';
import AppButton from '../common/AppButton';
import AppIcon from '../common/AppIcon';

interface Props {
  readonly part: TimedPart;
  readonly index: number;
  readonly totalParts: number;
  readonly savedElapsedMs: number;
  readonly onConfirm: () => void;
  readonly onCancel: () => void;
}

export default function SelectPartDialog({
  part,
  index,
  totalParts,
  savedElapsedMs,
  onConfirm,
  onCancel,
}: Props) {
  const { palette } = useAppTheme();
  const context = text.chooserContext(index + 1, totalParts, part.sectionTitle);
  const durationLabel = formatTimerDuration(part.durationMs);
  const hasSavedTime = savedElapsedMs > 0;
  const elapsedLabel = formatTimerDuration(Math.floor(savedElapsedMs / 1000) * 1000);

  return (
    <Modal
      transparent
      animationType="fade"
      onRequestClose={onCancel}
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
                <AppIcon name="nextPart" color={palette.onSelection} size={20} />
              </View>
              <Text
                accessibilityRole="header"
                className="flex-1 text-xl font-bold text-app-text"
              >
                {text.selectTitle}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={text.keepCurrent}
                onPress={onCancel}
                className="min-h-app-touch min-w-app-touch items-center justify-center rounded-app-button active:opacity-75"
              >
                <AppIcon name="close" color={palette.secondary} size={20} />
              </Pressable>
            </View>

            <View className="gap-app-small rounded-app-card bg-app-selection p-app-medium">
              <View className="flex-row flex-wrap items-center justify-between gap-app-small">
                <Text className="flex-1 text-xs font-semibold text-app-onSelection">
                  {context}
                </Text>
                <View className="rounded-full bg-app-surface px-2.5 py-0.5">
                  <Text className="text-xs font-bold tabular-nums text-app-text">
                    {durationLabel}
                  </Text>
                </View>
              </View>

              <Text className="text-app-body font-bold text-app-text">
                {part.title}
              </Text>

              <View className="flex-row items-center gap-app-small pt-1">
                <AppIcon name="clock" color={palette.onSelection} size={14} />
                <Text className="text-xs font-medium tabular-nums text-app-secondary">
                  {hasSavedTime
                    ? `${presentation.savedPart} · ${elapsedLabel}`
                    : presentation.nextReady}
                </Text>
              </View>
            </View>

            <Text className="text-sm text-app-secondary">
              {text.selectMessage}
            </Text>

            <View className="gap-app-small">
              <AppButton label={text.selectPart} onPress={onConfirm} />
              <AppButton label={text.keepCurrent} variant="secondary" onPress={onCancel} />
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
