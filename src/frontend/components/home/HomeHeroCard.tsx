import { Image, Text, View } from 'react-native';

import { meetingWeek } from '../../../backend/domain/meetings/meetingWeek';
import type { HomeMeeting } from '../../../backend/services/homeService';
import { homeTheme } from '../../../constants/homeTheme';
import { homeEn as text } from '../../../constants/strings/homeEn';
import { formatPickerMeetingWeek } from '../../../constants/strings/programFormatting';
import { useAppTheme } from '../../context/AppearanceContext';

import AppButton from '../common/AppButton';
import AppIcon from '../common/AppIcon';

const heroAssets = {
  light: require('../../assets/illustrations/light/hero-card-background.png'),
  dark: require('../../assets/illustrations/dark/hero-card-background.png'),
} as const;

interface Props {
  readonly next: HomeMeeting;
  readonly meetingDate: string;
  readonly onOpenProgram: (id: string) => void;
}

export default function HomeHeroCard({
  next,
  meetingDate,
  onOpenProgram,
}: Props) {
  const { resolved } = useAppTheme();
  const colors = homeTheme[resolved];
  const meeting = next.meeting.draft;
  const title = meeting.meetingType === 'midweek' ? text.midweek : text.weekend;
  const schedule = meeting.startLocalTime
    ? `${meetingDate} · ${meeting.startLocalTime}`
    : meetingDate;

  return (
    <View
      className="gap-5 overflow-hidden p-5"
      style={{
        backgroundColor: colors.hero,
        borderRadius: homeTheme.heroRadius,
      }}
    >
      <View
        pointerEvents="none"
        accessible={false}
        importantForAccessibility="no-hide-descendants"
        style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}
      >
        <Image
          source={heroAssets[resolved]}
          accessible={false}
          resizeMode="cover"
          style={{ width: '100%', height: '100%' }}
        />
      </View>

      <View className="gap-2.5">
        <View className="flex-row items-start justify-between gap-app-small">
          <Text
            accessibilityRole="header"
            className="flex-1 text-2xl font-bold leading-8"
            style={{ color: colors.heroText }}
          >
            {title}
          </Text>
          <View
            className="mt-1 rounded-full px-2.5 py-1"
            style={{ backgroundColor: colors.badge }}
          >
            <Text
              className="text-xs font-semibold tabular-nums"
              style={{ color: colors.accent }}
            >
              {formatPickerMeetingWeek(meetingWeek(meeting.meetingDate))}
            </Text>
          </View>
        </View>

        <Text
          className="text-app-body font-semibold tabular-nums"
          style={{ color: colors.heroText }}
        >
          {schedule}
        </Text>

        <View className="flex-row flex-wrap items-center gap-x-4 gap-y-1">
          <View className="flex-row items-center gap-1.5">
            <AppIcon name="clock" color={colors.detail} size={15} />
            <Text className="text-sm font-medium tabular-nums" style={{ color: colors.detail }}>
              {text.time(next.durationSeconds)}
            </Text>
          </View>
          <View className="flex-row items-center gap-1.5">
            <AppIcon name="list" color={colors.detail} size={15} />
            <Text className="text-sm font-medium tabular-nums" style={{ color: colors.detail }}>
              {text.partsCount(next.partCount)}
            </Text>
          </View>
        </View>
      </View>

      <AppButton
        label={text.openProgram}
        onPress={() => onOpenProgram(next.meeting.id)}
      />
    </View>
  );
}
