import { useMemo } from 'react';
import { View } from 'react-native';
import Svg, { Circle, G, Line, Path, Text as SvgText } from 'react-native-svg';

import { fullscreenTimerEn as text } from '../../../constants/strings/fullscreenTimerEn';
import { countdownDialFraction, countdownDialHands } from '../../utils/timerPresentation';
import { dialSectorOpacity } from '../../utils/timerContrast';

interface Props {
  readonly remainingMs: number;
  readonly durationMs: number;
  readonly remainingColor: string;
  readonly backgroundColor: string;
  readonly size: number;
  readonly color: string;
  readonly mutedColor: string;
  readonly trackColor: string;
  readonly overtime: boolean;
  readonly accessibilityLabel?: string;
}

/** A narrow local underlay keeps letters readable on both sides of the sector edge. */
function DialText({ x, y, color, outline, fontSize, children }: {
  readonly x: number;
  readonly y: number;
  readonly color: string;
  readonly outline: string;
  readonly fontSize: number;
  readonly children: string | number;
}) {
  return (
    <G>
      <SvgText x={x} y={y} fill={outline} stroke={outline} strokeWidth={3}
        strokeLinejoin="round" fontSize={fontSize} fontWeight="700" textAnchor="middle">
        {children}
      </SvgText>
      <SvgText x={x} y={y} fill={color} fontSize={fontSize} fontWeight="700" textAnchor="middle">
        {children}
      </SvgText>
    </G>
  );
}

export default function AnalogTimerFace({
  remainingMs, durationMs, remainingColor, backgroundColor, size, color, mutedColor, trackColor, overtime, accessibilityLabel,
}: Props) {
  const hands = countdownDialHands(remainingMs);
  const fraction = countdownDialFraction(remainingMs, durationMs);
  const sectorOpacity = useMemo(
    () => dialSectorOpacity(remainingColor, backgroundColor),
    [remainingColor, backgroundColor],
  );
  const angle = fraction * 2 * Math.PI;
  const sectorX = 100 + 91 * Math.sin(angle);
  const sectorY = 100 - 91 * Math.cos(angle);
  const sector = 'M100 100 L100 9 A91 91 0 ' +
    (fraction > 0.5 ? '1' : '0') + ' 1 ' + sectorX + ' ' + sectorY + ' Z';

  return (
    <View
      accessible={accessibilityLabel !== undefined}
      accessibilityRole="image"
      accessibilityLabel={accessibilityLabel}
      accessibilityLiveRegion="none"
      importantForAccessibility={accessibilityLabel ? 'yes' : 'no-hide-descendants'}
      style={{ width: size, height: size }}
    >
      <Svg width="100%" height="100%" viewBox="0 0 200 200" accessible={false}>
        {fraction >= 1 ? (
          <Circle cx={100} cy={100} r={91} fill={remainingColor} fillOpacity={sectorOpacity} />
        ) : fraction > 0 ? (
          <Path d={sector} fill={remainingColor} fillOpacity={sectorOpacity} />
        ) : null}
        <Circle cx={100} cy={100} r={94} fill="none" stroke={trackColor} strokeWidth={2} />
        {Array.from({ length: 60 }, (_, index) => {
          const end = index % 5 === 0 ? 23 : 17;
          const width = index % 5 === 0 ? 2 : 1;
          return (
            <G key={index} rotation={index * 6} origin="100, 100">
              <Line x1={100} y1={10} x2={100} y2={end}
                stroke={backgroundColor} strokeWidth={width + 2} />
              <Line x1={100} y1={10} x2={100} y2={end}
                stroke={mutedColor} strokeWidth={width} />
            </G>
          );
        })}
        {Array.from({ length: 12 }, (_, index) => {
          const number = index + 1;
          const radians = number * Math.PI / 6;
          return (
            <DialText key={number}
              x={100 + 69 * Math.sin(radians)} y={105 - 69 * Math.cos(radians)}
              color={mutedColor} outline={backgroundColor} fontSize={13}>
              {number}
            </DialText>
          );
        })}
        <DialText x={100} y={76} color={mutedColor} outline={backgroundColor} fontSize={10}>
          {overtime ? text.dialOvertime : text.dialRemaining}
        </DialText>
        {hands.hours > 0 ? (
          <DialText x={100} y={138} color={mutedColor} outline={backgroundColor} fontSize={14}>
            {text.dialHours(hands.hours)}
          </DialText>
        ) : null}
        <G rotation={hands.minuteAngle} origin="100, 100">
          <Line x1={100} y1={108} x2={100} y2={46} stroke={backgroundColor} strokeWidth={8} strokeLinecap="round" />
          <Line x1={100} y1={108} x2={100} y2={46} stroke={color} strokeWidth={5} strokeLinecap="round" />
        </G>
        <G rotation={hands.secondAngle} origin="100, 100">
          <Line x1={100} y1={113} x2={100} y2={28} stroke={backgroundColor} strokeWidth={5} strokeLinecap="round" />
          <Line x1={100} y1={113} x2={100} y2={28} stroke={color} strokeWidth={2} strokeLinecap="round" />
        </G>
        <Circle cx={100} cy={100} r={7} fill={backgroundColor} />
        <Circle cx={100} cy={100} r={5} fill={color} />
      </Svg>
    </View>
  );
}
