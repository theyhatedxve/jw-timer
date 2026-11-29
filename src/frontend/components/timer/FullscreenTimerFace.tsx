import { useMemo, useState } from 'react';
import { Pressable, Text, View, useWindowDimensions, type DimensionValue } from 'react-native';

import type { FullscreenTimerPreferences } from '../../../backend/domain/timer/fullscreenTimer';
import type { TimerStatus } from '../../../backend/domain/timer/timer';
import { fullscreenPresentation as theme, timerPresentation } from '../../../constants/timerTheme';
import { timerEn } from '../../../constants/strings/timerEn';
import AppIcon from '../common/AppIcon';
import { timerPresentationEn as text } from '../../../constants/strings/timerPresentationEn';
import { spacing } from '../../../constants/theme';
import { countdownColor, fullscreenDisplayColors, fullscreenDigitSize, minimumDigitScale } from '../../utils/timerPresentation';
import AnalogTimerFace from './AnalogTimerFace';
import { styles } from '../../styles/timer/timerPresentation.styles';

export function FullscreenTimerStatus({
  stateLabel, status, overtime,
}: {
  readonly stateLabel: string;
  readonly status: TimerStatus;
  readonly overtime: boolean;
}) {
  const paused = status === 'paused';
  const late = overtime && status === 'running';
  return (
    <View
      className="self-start rounded-full px-app-medium py-app-small"
      style={{ backgroundColor: paused ? theme.pausedBackground : theme.panel }}
    >
      <Text className="text-xs font-bold" style={{ color: late ? theme.overtime : paused ? theme.pausedText : theme.muted }}>
        {stateLabel.toUpperCase()}
      </Text>
    </View>
  );
}

export default function FullscreenTimerFace({
  preferences, digits, remainingMs, durationMs, stateLabel, durationLabel, partTitle, progress, overtime,
  fontSize, meetingTitle, layout, status, onExitFullscreen, detailsHidden = false, onToggleDetails,
}: {
  readonly preferences: FullscreenTimerPreferences;
  readonly digits: string;
  readonly remainingMs: number;
  readonly durationMs: number;
  readonly stateLabel: string;
  readonly durationLabel: string;
  readonly partTitle: string;
  readonly progress: number;
  readonly overtime: boolean;
  readonly fontSize: number;
  readonly meetingTitle: string;
  readonly layout: 'preview' | 'portrait' | 'landscape';
  readonly status: TimerStatus;
  readonly onExitFullscreen?: () => void;
  readonly detailsHidden?: boolean;
  readonly onToggleDetails?: () => void;
}) {
  const { fontScale, width: screenWidth, height: screenHeight } = useWindowDimensions();
  const [area, setArea] = useState({ width: 0, height: 0 });
  const colors = useMemo(() => fullscreenDisplayColors(preferences), [preferences]);
  const digitColor = countdownColor(remainingMs, durationMs, colors.background);
  const preview = layout === 'preview';
  const landscape = layout === 'landscape';
  const percent = Math.max(0, Math.min(100, progress));
  const width = (percent + '%') as DimensionValue;
  const scale = { small: 0.8, standard: 1, large: 1.25 } as const;
  const hybrid = preferences.displayMode === 'hybrid';
  const showAnalog = preferences.displayMode !== 'digital';
  const sideBySide = hybrid && (landscape || (preview && screenWidth > screenHeight));
  const stackedHybrid = hybrid && !sideBySide;
  const stackedDialSize = Math.min(screenWidth - spacing.large * 2, screenHeight * 0.32, 260);
  const dialSize = preview ? 160 : stackedHybrid ? stackedDialSize : Math.max(64, Math.min(
    sideBySide ? (area.width - spacing.medium) * 0.38 : area.width,
    area.height,
    420,
  ));
  const digitWidth = sideBySide ? Math.max(1, area.width - dialSize - spacing.medium) : area.width;
  const stackedDigitWidth = area.width || screenWidth - spacing.large * 2;
  const fittedDigitSize = stackedHybrid
    ? fullscreenDigitSize(stackedDigitWidth, stackedDigitWidth, digits, fontScale, preferences.textSize)
    : preview || area.width === 0 || area.height === 0
      ? fontSize * scale[preferences.textSize]
      : fullscreenDigitSize(digitWidth, area.height, digits, fontScale, preferences.textSize);
  const digitSize = Math.max(timerPresentation.minimumReadableDigitSize / fontScale, fittedDigitSize);
  const stackedDigitHeight = digitSize * 1.1 * fontScale;

  return (
    <View style={{ flex: preview ? undefined : 1, width: '100%', gap: spacing.small, backgroundColor: colors.background }}>
      <View style={{
        flex: !preview && !landscape ? (preferences.showCurrentPart ? 0.55 : 0.2) : undefined,
        justifyContent: 'center',
        flexDirection: landscape ? 'row' : 'column',
        gap: spacing.small,
      }}>
        <View style={{ flex: landscape ? 1 : undefined, gap: spacing.small }}>
          {!detailsHidden ? <>
          <Text className="text-sm font-semibold" style={{ color: colors.muted, textAlign: landscape ? 'left' : 'center' }}>
            {meetingTitle}
          </Text>
          {preferences.showCurrentPart ? (
            <Text accessibilityRole="header" className="text-app-title font-bold" style={{ color: colors.digits, textAlign: landscape ? 'left' : 'center' }}>
              {partTitle}
            </Text>
          ) : null}
          </> : null}
        </View>
        {landscape || preview ? (
          <View className="flex-row items-center gap-app-small">
            <FullscreenTimerStatus stateLabel={stateLabel} status={status} overtime={overtime} />
            {landscape && onToggleDetails ? (
              <Pressable accessibilityRole="button"
                accessibilityLabel={detailsHidden ? text.showDetails : text.hideDetails}
                accessibilityState={{ expanded: !detailsHidden }} onPress={onToggleDetails}
                className="min-h-app-touch min-w-app-touch items-center justify-center rounded-app-button active:opacity-75"
                style={{ backgroundColor: theme.panel }}>
                <AppIcon name={detailsHidden ? 'showDetails' : 'hideDetails'} color={theme.text} size={20} />
              </Pressable>
            ) : null}
            {landscape && onExitFullscreen ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={timerEn.exitFullscreen}
                onPress={onExitFullscreen}
                className="min-h-app-touch min-w-app-touch items-center justify-center rounded-app-button active:opacity-75"
                style={{ backgroundColor: theme.panel }}
              >
                <AppIcon name="close" color={theme.text} size={20} />
              </Pressable>
            ) : null}
          </View>
        ) : null}
      </View>

      <View
        onLayout={event => {
          const { width: nextWidth, height: nextHeight } = event.nativeEvent.layout;
          setArea(previous => previous.width === nextWidth && previous.height === nextHeight
            ? previous : { width: nextWidth, height: nextHeight });
        }}
        style={{
          flex: preview ? undefined : 1,
          minHeight: stackedHybrid ? stackedDigitHeight + dialSize + spacing.medium : showAnalog ? 192 : preview ? undefined : 80,
          justifyContent: 'center',
          gap: spacing.small,
        }}
      >
        <View style={{
          flex: preview ? undefined : 1,
          flexDirection: sideBySide ? 'row' : 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: spacing.medium,
        }}>
          {preferences.displayMode !== 'analog' ? (
            <View
              style={{
                flex: sideBySide ? 1 : undefined,
                height: stackedHybrid ? stackedDigitHeight : undefined,
                width: sideBySide ? undefined : '100%',
                minHeight: hybrid ? 80 : undefined,
                justifyContent: 'center',
              }}
            >
              <Text
                accessibilityLabel={stateLabel + ': ' + digits}
                accessibilityLiveRegion="none"
                numberOfLines={1}
                adjustsFontSizeToFit
                minimumFontScale={minimumDigitScale(digitSize, fontScale)}
                style={[styles.digits, {
                  color: digitColor,
                  fontSize: digitSize,
                  lineHeight: digitSize * 1.1,
                  includeFontPadding: false,
                }]}
              >
                {digits}
              </Text>
            </View>
          ) : null}
          {showAnalog ? (
            <AnalogTimerFace
              remainingMs={remainingMs}
              durationMs={durationMs}
              remainingColor={digitColor}
              backgroundColor={colors.background}
              size={dialSize}
              color={digitColor}
              mutedColor={colors.muted}
              trackColor={colors.muted}
              overtime={overtime}
              accessibilityLabel={preferences.displayMode === 'analog' ? stateLabel + ': ' + digits : undefined}
            />
          ) : null}
        </View>
        {!showAnalog && !detailsHidden ? (
          <Text className="text-center text-app-body" style={{ color: colors.muted }}>
            {text.allotted(durationLabel)}{' · '}{stateLabel}
          </Text>
        ) : null}
      </View>

      {preferences.showProgress && !detailsHidden ? (
        <View
          accessibilityRole="progressbar"
          accessibilityLabel={text.progress}
          accessibilityValue={{ min: 0, max: 100, now: percent }}
          style={[styles.progressTrack, { backgroundColor: colors.background, borderWidth: 1, borderColor: colors.muted }]}
        >
          <View style={[styles.progressFill, {
            width, minWidth: timerPresentation.progressHeight,
            backgroundColor: digitColor,
          }]} />
        </View>
      ) : null}
    </View>
  );
}
