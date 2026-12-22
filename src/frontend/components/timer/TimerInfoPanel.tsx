import { Pressable, Switch, Text, View } from 'react-native';

import { timerEn as text } from '../../../constants/strings/timerEn';
import { timerPresentationEn as presentation } from '../../../constants/strings/timerPresentationEn';
import { useAppTheme } from '../../context/AppearanceContext';
import type { useTimerAgenda } from '../../hooks/useTimerAgenda';
import type { useTimerSession } from '../../hooks/useTimerSession';
import AppIcon from '../common/AppIcon';
import TutorialTarget from '../onboarding/TutorialTarget';

type Model = ReturnType<typeof useTimerSession>;
type Agenda = ReturnType<typeof useTimerAgenda>;

export default function TimerInfoPanel({
  model,
  agenda,
  showSessionDetails,
  toggleSessionDetails,
}: {
  readonly model: Model;
  readonly agenda: Agenda;
  readonly showSessionDetails: boolean;
  readonly toggleSessionDetails: () => void;
}) {
  const { palette } = useAppTheme();

  return (
    <View className="gap-6 pt-1">
      <View className="gap-3.5 rounded-app-card border border-app-divider bg-app-surface p-app-medium">
        <View className="flex-row items-center justify-between gap-2">
          <View className="flex-row items-center gap-2">
            <AppIcon name="clock" color={palette.brand} size={16} />
            <Text className="text-sm font-semibold text-app-text">{text.fixedFinish}</Text>
          </View>
          <Text className="text-xs text-app-secondary">{agenda.timezone}</Text>
        </View>

        <Text accessibilityLiveRegion="none" className="text-2xl font-bold tabular-nums text-app-text">
          {agenda.fixedFinish}
        </Text>

        <View className="flex-row flex-wrap gap-app-medium border-t border-app-divider pt-3">
          <View className="min-w-app-stat flex-1 gap-0.5">
            <Text className="text-xs text-app-secondary">{text.estimatedFinish}</Text>
            <Text accessibilityLiveRegion="none" className="text-app-body font-bold tabular-nums text-app-text">
              {agenda.estimatedFinish}
            </Text>
          </View>
          <View className="min-w-app-stat flex-1 gap-0.5">
            <Text className="text-xs text-app-secondary">{text.currentTime}</Text>
            <Text accessibilityLiveRegion="none" className="text-app-body font-bold tabular-nums text-app-text">
              {agenda.clock}
            </Text>
          </View>
        </View>

        <Text className="text-xs text-app-secondary">{agenda.estimateNote}</Text>
      </View>

      <View className="gap-2">
        <Text accessibilityRole="header" className="px-1 text-sm font-bold text-app-text">
          {presentation.displayHeading}
        </Text>

        <View className="overflow-hidden rounded-app-card border border-app-divider bg-app-surface">
          <TutorialTarget id="timer-fullscreen">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={presentation.enterFullscreen}
              accessibilityState={{ disabled: model.locked }}
              disabled={model.locked}
              onPress={model.toggleFullscreen}
              className="min-h-app-touch flex-row items-center gap-3.5 px-app-medium py-3.5 active:bg-app-raised disabled:opacity-50"
            >
              <View className="h-9 w-9 items-center justify-center rounded-app-button bg-app-selection">
                <AppIcon name="fullscreen" color={palette.onSelection} size={18} />
              </View>
              <View className="flex-1 gap-0.5">
                <Text className="text-app-body font-semibold text-app-text">
                  {presentation.enterFullscreen}
                </Text>
                <Text className="text-xs text-app-secondary">
                  {presentation.fullscreenDescription}
                </Text>
              </View>
              <AppIcon name="chevronRight" color={palette.secondary} size={18} />
            </Pressable>
          </TutorialTarget>

          <View className="flex-row flex-wrap items-center gap-3.5 border-t border-app-divider px-app-medium py-3.5">
            <View className="min-w-app-stat flex-1 gap-0.5">
              <Text className="text-app-body font-semibold text-app-text">{text.keepAwake}</Text>
              <Text className="text-xs text-app-secondary">{presentation.awakeDescription}</Text>
            </View>
            <Switch
              accessibilityLabel={text.keepAwake}
              value={model.keepAwake}
              onValueChange={model.setKeepAwake}
              trackColor={{ false: palette.border, true: palette.brand }}
              thumbColor={palette.surface}
            />
          </View>
        </View>
      </View>

      <View className="gap-1 border-t border-app-divider pt-1">
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: showSessionDetails }}
          onPress={toggleSessionDetails}
          className="min-h-app-touch flex-row items-center gap-2 px-1 py-2 active:opacity-75"
        >
          <AppIcon name="shield" color={palette.secondary} size={15} />
          <Text className="flex-1 text-xs font-semibold text-app-secondary">
            {presentation.sessionDetails}
          </Text>
          <AppIcon name={showSessionDetails ? 'chevronUp' : 'chevronDown'} color={palette.secondary} size={16} />
        </Pressable>

        {showSessionDetails ? (
          <View className="gap-1 px-1 pb-3">
            <Text className="text-xs text-app-secondary">{text.snapshotNote}</Text>
            {model.program.meetingId && !model.program.meetingDate ? (
              <Text className="text-xs text-app-secondary">{text.legacyMetadata}</Text>
            ) : null}
          </View>
        ) : null}
      </View>
    </View>
  );
}
