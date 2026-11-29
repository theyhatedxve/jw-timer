import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, View, useWindowDimensions } from 'react-native';

import { fullscreenPresentation as theme } from '../../../constants/timerTheme';
import { timerEn as text } from '../../../constants/strings/timerEn';
import { timerPresentationEn as presentation } from '../../../constants/strings/timerPresentationEn';
import { spacing } from '../../../constants/theme';
import { elapsed } from '../../../backend/domain/timer/timer';
import type { useTimerSession } from '../../hooks/useTimerSession';
import { useFullscreenTimer } from '../../context/FullscreenTimerContext';
import { fullscreenDisplayColors, timerProgressPercent } from '../../utils/timerPresentation';
import AppIcon from '../common/AppIcon';
import FullscreenTimerFace, { FullscreenTimerStatus } from './FullscreenTimerFace';
import TimerControls from './TimerControls';
import TimerSessionMessages from './TimerSessionMessages';

type Model = ReturnType<typeof useTimerSession>;

export default function FullscreenTimerView({
  model, durationLabel,
}: {
  readonly model: Model;
  readonly durationLabel: string;
}) {
  const { width, height } = useWindowDimensions();
  const { preferences } = useFullscreenTimer();
  const colors = useMemo(() => fullscreenDisplayColors(preferences), [preferences]);
  const landscape = width > height;
  const [detailsHidden, setDetailsHidden] = useState(false);
  const hideDetails = landscape && detailsHidden;
  useEffect(() => { if (!landscape) setDetailsHidden(false); }, [landscape]);
  const meetingTitle = model.program.meetingType
    ? presentation.fullscreenMeetingTypes[model.program.meetingType]
    : model.program.title;

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <ScrollView
        contentContainerStyle={{
          flexGrow: 1, minHeight: landscape ? theme.landscapeMinHeight : theme.portraitMinHeight,
          paddingVertical: spacing.medium, paddingHorizontal: spacing.large, gap: spacing.medium,
        }}
      >
        {!landscape ? (
          <View className="flex-row flex-wrap items-center justify-between gap-app-small">
            <FullscreenTimerStatus stateLabel={model.stateLabel} status={model.timer.status} overtime={model.overtime} />
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={text.exitFullscreen}
              onPress={model.toggleFullscreen}
              className="min-h-app-touch min-w-app-touch items-center justify-center rounded-app-button active:opacity-75"
              style={{ backgroundColor: theme.panel }}
            >
              <AppIcon name="close" color={theme.text} size={20} />
            </Pressable>
          </View>
        ) : null}

        <TimerSessionMessages model={model} />
        {!model.ready && !model.error ? <ActivityIndicator color={colors.muted} /> : null}
        {model.ready && !model.pendingRecovery ? (
          <FullscreenTimerFace
            preferences={preferences}
            digits={model.digits}
            remainingMs={model.timer.durationMs - elapsed(model.timer, model.nowMs)}
            durationMs={model.timer.durationMs}
            stateLabel={model.stateLabel}
            durationLabel={durationLabel}
            partTitle={model.partTitle}
            progress={timerProgressPercent(model.timer, model.nowMs)}
            overtime={model.overtime}
            fontSize={model.displaySize}
            meetingTitle={meetingTitle}
            status={model.timer.status}
            layout={landscape ? 'landscape' : 'portrait'}
            onExitFullscreen={model.toggleFullscreen}
            detailsHidden={hideDetails}
            onToggleDetails={landscape ? () => setDetailsHidden(value => !value) : undefined}
          />
        ) : <View style={{ flex: 1 }} />}
        {!hideDetails ? <TimerControls model={model} /> : null}
        {!landscape && (model.timer.status === 'paused' || model.timer.status === 'ready') ? (
          <Text className="text-center text-xs" style={{ color: colors.muted }}>
            {model.timer.status === 'paused' ? presentation.fullscreenPausedHint : presentation.fullscreenReadyHint}
          </Text>
        ) : null}
      </ScrollView>
    </View>
  );
}
