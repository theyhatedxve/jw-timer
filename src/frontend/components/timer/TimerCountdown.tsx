import { Text, View, useWindowDimensions } from 'react-native';
import { elapsed } from '../../../backend/domain/timer/timer';

import { timerPresentationEn as text } from '../../../constants/strings/timerPresentationEn';
import { timerPresentation } from '../../../constants/timerTheme';
import type { useTimerSession } from '../../hooks/useTimerSession';
import { styles } from '../../styles/timer/timerPresentation.styles';
import { countdownColor, minimumDigitScale, timerProgressPercent } from '../../utils/timerPresentation';

type Model = ReturnType<typeof useTimerSession>;

export default function TimerCountdown({
  model,
  durationLabel,
}: {
  readonly model: Model;
  readonly durationLabel: string;
}) {
  const { fontScale } = useWindowDimensions();
  const digitSize = Math.max(model.displaySize, timerPresentation.minimumReadableDigitSize / fontScale);
  const percent = timerProgressPercent(model.timer, model.nowMs);
  const progressWidth: `${number}%` = `${percent}%`;
  const digitColor = countdownColor(
    model.timer.durationMs - elapsed(model.timer, model.nowMs),
    model.timer.durationMs,
    timerPresentation.sessionBackground,
  );

  return (
    <View
      className="gap-5 p-5"
      style={{
        backgroundColor: timerPresentation.sessionBackground,
        borderRadius: timerPresentation.sessionRadius,
      }}
    >
      <View className="flex-row items-center justify-between gap-2">
        <Text className="text-xs font-semibold tabular-nums" style={{ color: timerPresentation.sessionMuted }}>
          {text.partPosition(model.timer.partIndex + 1, model.program.parts.length)}
        </Text>
        <Text className="text-xs font-semibold tabular-nums" style={{ color: timerPresentation.sessionMuted }}>
          {text.allotted(durationLabel)}
        </Text>
      </View>

      <Text
        accessibilityLabel={`${model.stateLabel}: ${model.digits}`}
        accessibilityLiveRegion="none"
        numberOfLines={1}
        adjustsFontSizeToFit
        minimumFontScale={minimumDigitScale(digitSize, fontScale)}
        style={[styles.digits, { fontSize: digitSize, color: digitColor }]}
      >
        {model.digits}
      </Text>

      <Text
        accessibilityRole="header"
        className="text-center text-lg font-bold leading-6"
        style={{ color: timerPresentation.sessionText }}
      >
        {model.partTitle}
      </Text>

      <View className="gap-2">
        <View
          accessibilityRole="progressbar"
          accessibilityLabel={text.progress}
          accessibilityLiveRegion="none"
          accessibilityValue={{ min: 0, max: 100, now: percent }}
          style={[styles.progressTrack, { backgroundColor: timerPresentation.sessionTrack }]}
        >
          <View
            style={[
              styles.progressFill,
              {
                width: progressWidth,
                minWidth: timerPresentation.progressHeight,
                backgroundColor: digitColor,
              },
            ]}
          />
        </View>
        <Text className="text-center text-xs font-medium" style={{ color: timerPresentation.sessionMuted }}>
          {model.overtime ? text.overtime : text.remaining}
        </Text>
      </View>
    </View>
  );
}
