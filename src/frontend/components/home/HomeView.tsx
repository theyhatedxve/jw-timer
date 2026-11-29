import { ActivityIndicator, Image, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { meetingWeek } from '../../../backend/domain/meetings/meetingWeek';
import type { LocalProfile } from '../../../backend/domain/profile/profile';
import { homeEn as text } from '../../../constants/strings/homeEn';
import { homeTheme } from '../../../constants/homeTheme';
import { spacing } from '../../../constants/theme';
import { useAppTheme } from '../../context/AppearanceContext';
import type { HomeState } from '../../hooks/useHomeDashboard';

import AppButton from '../common/AppButton';
import AppCard from '../common/AppCard';
import AppIcon from '../common/AppIcon';
import AppScreen from '../common/AppScreen';
import TutorialTarget from '../onboarding/TutorialTarget';

const heroAssets = {
  light: require('../../assets/illustrations/light/hero-card-background.png'),
  dark: require('../../assets/illustrations/dark/hero-card-background.png'),
} as const;

interface Props {
  readonly state: HomeState;
  readonly profile: LocalProfile | null;
  readonly reload: () => void;
  readonly openProgram: (id: string) => void;
  readonly openMeetings: () => void;
  readonly openTimer: () => void;
  readonly openProfile: () => void;
}

export default function HomeView({
  state, profile, reload, openProgram, openMeetings, openTimer, openProfile,
}: Props) {
  const { palette, resolved } = useAppTheme();
  const { width, fontScale } = useWindowDimensions();
  const stackQuickActions = width < 340 || fontScale > 1.4;
  const colors = homeTheme[resolved];
  const next = state.status === 'ready' ? state.snapshot.next : null;
  const recent = state.status === 'ready' ? state.snapshot.recent : null;
  const quickActions = [
    { icon: 'meetings', label: text.programs, hint: text.meetingsDescription, onPress: openMeetings },
    { icon: 'timer', label: text.timer, hint: text.timerDescription, onPress: openTimer },
  ] as const;
  const meeting = next?.meeting.draft;
  const meetingDay = meeting ? new Intl.DateTimeFormat('en', {
    weekday: 'long', timeZone: 'UTC',
  }).format(new Date(meeting.meetingDate + 'T12:00:00Z')) : '';
  const schedule = meeting
    ? meetingDay + (meeting.startLocalTime ? ' | ' + meeting.startLocalTime : '') : '';

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-app-canvas">
      <AppScreen>
        <View className="flex-row items-center gap-app-medium">
          <TutorialTarget id="home-overview" grow><Text accessibilityRole="header" className="text-app-title font-bold text-app-text">{text.overview}</Text></TutorialTarget>
          <TutorialTarget id="home-profile">
          <Pressable accessibilityRole="button" accessibilityLabel={text.profile} onPress={openProfile}
            className="min-h-app-touch min-w-app-touch items-center justify-center rounded-app-button border border-app-divider bg-app-surface active:opacity-75">
            <AppIcon name="profile" color={palette.text} size={22} />
          </Pressable>
          </TutorialTarget>
        </View>

        <View className="flex-row flex-wrap items-center justify-between gap-app-small rounded-app-button border border-app-divider bg-app-surface px-app-medium py-app-small">
          <View className="flex-row items-center gap-app-small">
            <AppIcon name="shield" color={palette.onSelection} size={16} />
            <Text className="text-sm text-app-secondary">{text.offline}</Text>
          </View>
          <Text className="text-sm text-app-secondary">{text.storedLocally}</Text>
        </View>

        {state.status === 'loading' ? (
          <AppCard>
            <ActivityIndicator color={palette.brand} />
            <Text accessibilityLiveRegion="polite" className="text-app-body text-app-secondary">{text.loading}</Text>
          </AppCard>
        ) : state.status === 'error' ? (
          <AppCard>
            <Text accessibilityRole="alert" className="text-app-body text-app-danger">{text.error}</Text>
            <AppButton label={text.retry} onPress={reload} />
          </AppCard>
        ) : next && meeting ? (
          <View className="overflow-hidden gap-app-medium p-app-large"
            style={{ backgroundColor: colors.hero, borderRadius: homeTheme.heroRadius }}>
            <View pointerEvents="none" accessible={false} importantForAccessibility="no-hide-descendants"
              className="absolute inset-0 overflow-hidden"
              style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 }}>
              <Image source={heroAssets[resolved]} accessible={false} resizeMode="stretch"
                className="h-full w-full" style={{ width: '100%', height: '100%' }} />
            </View>
            <View className="self-start rounded-full px-app-small py-1" style={{ backgroundColor: colors.badge }}>
              <Text className="text-xs font-bold" style={{ color: colors.accent }}>{text.upNext}</Text>
            </View>
            <View className="gap-app-small">
              <Text accessibilityRole="header" className="text-2xl font-bold" style={{ color: colors.heroText }}>
                {meeting.meetingType === 'midweek' ? text.midweek : text.weekend}
              </Text>
              <Text className="text-app-body font-semibold" style={{ color: colors.heroText }}>{schedule}</Text>
              <Text className="text-sm" style={{ color: colors.detail }}>{text.week(meetingWeek(meeting.meetingDate))}</Text>
              <Text className="text-sm" style={{ color: colors.detail }}>
                {text.partsCount(next.partCount)}{' | '}{text.time(next.durationSeconds)}
              </Text>
            </View>
            <Pressable accessibilityRole="button" accessibilityLabel={text.openProgram}
              onPress={() => openProgram(next.meeting.id)}
              className="min-h-app-touch flex-row items-center justify-center gap-app-small rounded-app-button p-app-small active:opacity-75"
              style={{ backgroundColor: palette.brand }}>
              <Text className="flex-shrink text-center text-app-body font-bold" style={{ color: palette.onBrand }}>{text.openProgram}</Text>
              <AppIcon name="arrowRight" color={palette.onBrand} size={20} />
            </Pressable>
          </View>
        ) : (
          <AppCard>
            <Text className="text-app-body text-app-secondary">{text.empty}</Text>
            <AppButton label={text.programs} onPress={openMeetings} />
          </AppCard>
        )}

        <Text accessibilityRole="header" className="text-xl font-bold text-app-text">{text.quickActions}</Text>
        <View style={{ flexDirection: stackQuickActions ? 'column' : 'row', gap: spacing.small }}>
          {quickActions.map(action => (
            <TutorialTarget key={action.icon} id={action.icon === 'meetings' ? 'home-programs' : 'home-timer'} grow={!stackQuickActions}>
            <Pressable accessibilityRole="button" accessibilityLabel={action.label}
              accessibilityHint={action.hint} onPress={action.onPress}
              className="min-h-app-touch items-start gap-app-small rounded-app-card border border-app-divider bg-app-surface p-app-medium active:opacity-75">
              <View className="rounded-app-button p-app-small" style={{ backgroundColor: palette.selection }}>
                <AppIcon name={action.icon} color={palette.onSelection} size={22} />
              </View>
              <Text className="text-app-body font-bold text-app-text">{action.label}</Text>
              <Text className="text-sm text-app-secondary">{action.hint}</Text>
            </Pressable>
            </TutorialTarget>
          ))}
        </View>

        {state.status === 'ready' ? (
          <View className="gap-app-small">
            <Text accessibilityRole="header" className="text-xl font-bold text-app-text">{text.recentSession}</Text>
            {recent ? (
              <Pressable accessibilityRole="button"
                accessibilityLabel={recent.partTitle + '. ' + text.sessionState(recent.status, recent.digits)}
                accessibilityHint={text.timerDescription} onPress={openTimer}
                className="min-h-app-touch flex-row items-center gap-app-medium rounded-app-card border border-app-divider bg-app-surface p-app-medium active:opacity-75">
                <View className="rounded-app-button bg-app-selection p-app-small">
                  <AppIcon name={recent.status === 'completed' ? 'check' : recent.status === 'ready' ? 'play' : recent.status === 'running' ? 'timer' : 'pause'} color={palette.onSelection} size={22} />
                </View>
                <View className="flex-1 gap-1">
                  <Text className="text-app-body font-semibold text-app-text">{recent.partTitle}</Text>
                  <Text className="text-sm text-app-secondary">{text.sessionState(recent.status, recent.digits)}</Text>
                </View>
                <AppIcon name="chevronRight" color={palette.secondary} size={20} />
              </Pressable>
            ) : <AppCard><Text className="text-sm text-app-secondary">{text.noRecentSession}</Text></AppCard>}
          </View>
        ) : null}

        <Text accessibilityRole="header" className="text-xl font-bold text-app-text">{text.yourSetup}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={text.profile} onPress={openProfile}
          className="min-h-app-touch flex-row items-center gap-app-medium rounded-app-card border border-app-divider bg-app-surface p-app-medium active:opacity-75">
          <View className="flex-1 gap-1">
            <Text className="text-app-body font-semibold text-app-text">{profile?.name ?? text.profile}</Text>
            {profile ? <Text className="text-sm text-app-secondary">{text.profileSummary(profile.programLanguage, profile.timezone)}</Text> : null}
          </View>
          <AppIcon name="edit" color={palette.onSelection} size={20} />
        </Pressable>
      </AppScreen>
    </SafeAreaView>
  );
}
