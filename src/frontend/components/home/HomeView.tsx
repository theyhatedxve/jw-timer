import { ActivityIndicator, Image, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TASK_SLOTS } from '../../../backend/domain/assignments/assignments';
import type { MeetingType } from '../../../backend/domain/meetings/meeting.types';
import { meetingWeek } from '../../../backend/domain/meetings/meetingWeek';
import type { LocalProfile } from '../../../backend/domain/profile/profile';
import { assignmentsEn } from '../../../constants/strings/assignmentsEn';
import { homeEn as text } from '../../../constants/strings/homeEn';
import { homeTheme } from '../../../constants/homeTheme';
import { spacing } from '../../../constants/theme';
import { useAppTheme } from '../../context/AppearanceContext';
import type { HomeState } from '../../hooks/useHomeDashboard';
import type { MeetingAssignmentsSnapshot } from '../../screens/MeetingAssignmentsViewScreen';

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
  readonly meetingAssignments: MeetingAssignmentsSnapshot | null;
  readonly reload: () => void;
  readonly openMeetingAssignments: (meetingType: MeetingType, meetingDate: string) => void;
  readonly openProgram: (id: string) => void;
  readonly openMeetings: () => void;
  readonly openTimer: () => void;
  readonly openProfile: () => void;
}

export default function HomeView({
  state, profile, meetingAssignments, reload, openMeetingAssignments, openProgram, openMeetings, openTimer, openProfile,
}: Props) {
  const { palette, resolved } = useAppTheme();
  const { width, fontScale } = useWindowDimensions();
  const stackQuickActions = width < 340 || fontScale > 1.4;
  const colors = homeTheme[resolved];
  const next = state.status === 'ready' ? state.snapshot.next : null;
  const recent = state.status === 'ready' ? state.snapshot.recent : null;
  const meeting = next?.meeting.draft;
  const meetingDay = meeting
    ? new Intl.DateTimeFormat('en', { weekday: 'long', timeZone: 'UTC' })
      .format(new Date(meeting.meetingDate + 'T12:00:00Z'))
    : '';
  const meetingShortDate = meeting
    ? new Intl.DateTimeFormat('en', { month: 'short', day: 'numeric', timeZone: 'UTC' })
      .format(new Date(meeting.meetingDate + 'T12:00:00Z'))
    : '';
  const assignedSlots = meetingAssignments
    ? TASK_SLOTS.filter(slot => meetingAssignments.assignments[slot.key] !== null)
    : [];
  const quickActions = [
    { id: 'home-programs', icon: 'meetings', label: text.programs, hint: text.meetingsDescription, onPress: openMeetings },
    { id: 'home-timer', icon: 'timer', label: text.timer, hint: text.timerDescription, onPress: openTimer },
  ] as const;

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-app-canvas">
      <AppScreen>
        <View className="flex-row items-center gap-app-medium">
          <TutorialTarget id="home-overview" grow>
            <View className="gap-0.5">
              <Text accessibilityRole="header" className="text-app-title font-bold text-app-text">
                {text.overview}
              </Text>
              <View className="flex-row flex-wrap items-center gap-1.5">
                <AppIcon name="shield" color={palette.brand} size={14} />
                <Text className="text-xs font-medium text-app-secondary">
                  {profile ? `${profile.name} · ${text.offline}` : text.offline}
                </Text>
              </View>
            </View>
          </TutorialTarget>
          <TutorialTarget id="home-profile">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={text.profile}
              onPress={openProfile}
              className="min-h-app-touch min-w-app-touch items-center justify-center rounded-app-button border border-app-divider bg-app-surface active:opacity-75"
            >
              <AppIcon name="profile" color={palette.text} size={22} />
            </Pressable>
          </TutorialTarget>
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
          <View
            className="gap-app-medium overflow-hidden p-app-large"
            style={{ backgroundColor: colors.hero, borderRadius: homeTheme.heroRadius }}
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
                resizeMode="stretch"
                style={{ width: '100%', height: '100%' }}
              />
            </View>

            <View className="flex-row flex-wrap items-center justify-between gap-app-small">
              <View className="rounded-full px-2.5 py-1" style={{ backgroundColor: colors.badge }}>
                <Text className="text-xs font-bold tracking-wide" style={{ color: colors.accent }}>
                  {text.upNext}
                </Text>
              </View>
              <Text className="text-xs font-semibold" style={{ color: colors.detail }}>
                {text.week(meetingWeek(meeting.meetingDate))}
              </Text>
            </View>

            <View className="gap-0.5">
              <Text accessibilityRole="header" className="text-2xl font-extrabold" style={{ color: colors.heroText }}>
                {meeting.meetingType === 'midweek' ? text.midweek : text.weekend}
              </Text>
              <Text className="text-sm font-semibold tabular-nums" style={{ color: colors.detail }}>
                {meetingDay}{meeting.startLocalTime ? ` · ${meeting.startLocalTime}` : ''}
              </Text>
            </View>

            <View className="flex-row flex-wrap gap-app-small">
              <View
                className="min-w-app-stat flex-1 gap-0.5 rounded-app-button px-3 py-2.5"
                style={{ backgroundColor: colors.badge }}
              >
                <Text className="text-xs font-semibold" style={{ color: colors.detail }}>
                  {text.duration}
                </Text>
                <Text className="text-xl font-extrabold tabular-nums" style={{ color: colors.heroText }}>
                  {text.time(next.durationSeconds)}
                </Text>
              </View>
              <View
                className="min-w-app-stat flex-1 gap-0.5 rounded-app-button px-3 py-2.5"
                style={{ backgroundColor: colors.badge }}
              >
                <Text className="text-xs font-semibold" style={{ color: colors.detail }}>
                  {text.parts}
                </Text>
                <Text className="text-xl font-extrabold tabular-nums" style={{ color: colors.heroText }}>
                  {next.partCount}
                </Text>
              </View>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={text.openProgram}
              onPress={() => openProgram(next.meeting.id)}
              className="min-h-app-touch flex-row items-center justify-center gap-app-small rounded-app-button px-app-medium py-3 active:opacity-75"
              style={{ backgroundColor: palette.brand }}
            >
              <Text className="flex-shrink text-center text-app-body font-bold" style={{ color: palette.onBrand }}>
                {text.openProgram}
              </Text>
              <AppIcon name="arrowRight" color={palette.onBrand} size={20} />
            </Pressable>
          </View>
        ) : (
          <AppCard>
            <Text className="text-app-body text-app-secondary">{text.empty}</Text>
            <AppButton label={text.programs} onPress={openMeetings} />
          </AppCard>
        )}

        {state.status === 'ready' && meeting && meetingAssignments ? (
          <View className="gap-app-small">
            <Text
              accessibilityRole="header"
              className="px-1 text-xs font-bold uppercase tracking-wide text-app-secondary"
            >
              {text.assignedPublishers}
            </Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${text.assignedPublishers}, ${assignmentsEn[meeting.meetingType]}, ${assignmentsEn.assignedCount(meetingAssignments.assignedCount)}`}
              onPress={() => openMeetingAssignments(meeting.meetingType, meeting.meetingDate)}
              className="min-h-app-touch overflow-hidden rounded-app-card border border-app-divider bg-app-surface active:opacity-75"
            >
              <View className="flex-row items-center gap-app-medium px-app-medium py-3">
                <View className="h-9 w-9 items-center justify-center rounded-app-button bg-app-selection">
                  <AppIcon name="assignments" color={palette.onSelection} size={18} />
                </View>
                <View className="flex-1 gap-0.5">
                  <Text className="text-app-body font-bold text-app-text">
                    {assignmentsEn[meeting.meetingType]} · {meetingShortDate}
                  </Text>
                  <Text className="text-xs text-app-secondary">
                    {text.viewOnly}
                  </Text>
                </View>
                <View className="rounded-full px-2.5 py-1" style={{ backgroundColor: colors.badge }}>
                  <Text className="text-xs font-bold tabular-nums" style={{ color: colors.accent }}>
                    {text.assignedRatio(meetingAssignments.assignedCount)}
                  </Text>
                </View>
                <AppIcon name="chevronRight" color={palette.secondary} size={18} />
              </View>

              <View className="border-t border-app-divider px-app-medium py-3">
                {assignedSlots.length > 0 ? (
                  <View className="flex-row flex-wrap gap-y-2.5">
                    {assignedSlots.map(slot => (
                      <View key={slot.key} style={{ width: stackQuickActions ? '100%' : '50%' }} className="pr-2">
                        <Text numberOfLines={1} className="text-xs text-app-secondary">
                          {slot.label}
                        </Text>
                        <Text numberOfLines={1} className="text-sm font-bold text-app-text">
                          {meetingAssignments.assignments[slot.key]}
                        </Text>
                      </View>
                    ))}
                  </View>
                ) : (
                  <Text className="text-sm text-app-secondary">{text.noAssignmentsYet}</Text>
                )}
              </View>
            </Pressable>
          </View>
        ) : null}

        {state.status === 'ready' ? (
          <View className="gap-app-small">
            <Text
              accessibilityRole="header"
              className="px-1 text-xs font-bold uppercase tracking-wide text-app-secondary"
            >
              {text.recentSession}
            </Text>
            {recent ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={recent.partTitle + '. ' + text.sessionState(recent.status, recent.digits)}
                accessibilityHint={text.timerDescription}
                onPress={openTimer}
                className="min-h-app-touch flex-row items-center gap-app-medium rounded-app-card border border-app-divider bg-app-surface p-app-medium active:opacity-75"
              >
                <View className="h-10 w-10 items-center justify-center rounded-app-button bg-app-selection">
                  <AppIcon
                    name={recent.status === 'completed' ? 'check' : recent.status === 'ready' ? 'play' : recent.status === 'running' ? 'timer' : 'pause'}
                    color={palette.onSelection}
                    size={20}
                  />
                </View>
                <View className="flex-1 gap-0.5">
                  <Text numberOfLines={1} className="text-app-body font-bold text-app-text">
                    {recent.partTitle}
                  </Text>
                  <Text className="text-xs text-app-secondary">
                    {text.sessionState(recent.status, recent.digits)}
                  </Text>
                </View>
                {recent.status !== 'completed' ? (
                  <Text className="text-lg font-extrabold tabular-nums text-app-brand">
                    {recent.digits}
                  </Text>
                ) : null}
                <AppIcon name="chevronRight" color={palette.secondary} size={18} />
              </Pressable>
            ) : (
              <View className="rounded-app-card border border-app-divider bg-app-surface px-app-medium py-3.5">
                <Text className="text-sm text-app-secondary">{text.noRecentSession}</Text>
              </View>
            )}
          </View>
        ) : null}

        <View className="gap-app-small">
          <Text
            accessibilityRole="header"
            className="px-1 text-xs font-bold uppercase tracking-wide text-app-secondary"
          >
            {text.quickActions}
          </Text>
          <View style={{ flexDirection: stackQuickActions ? 'column' : 'row', gap: spacing.small }}>
            {quickActions.map(action => (
              <TutorialTarget key={action.id} id={action.id} grow={!stackQuickActions}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={action.label}
                  accessibilityHint={action.hint}
                  onPress={action.onPress}
                  className="min-h-app-touch flex-row items-center gap-app-medium rounded-app-card border border-app-divider bg-app-surface p-app-medium active:opacity-75"
                >
                  <View className="h-10 w-10 items-center justify-center rounded-app-button bg-app-selection">
                    <AppIcon name={action.icon} color={palette.onSelection} size={20} />
                  </View>
                  <View className="flex-1 gap-0.5">
                    <Text className="text-app-body font-bold text-app-text">{action.label}</Text>
                    <Text className="text-xs text-app-secondary">{action.hint}</Text>
                  </View>
                </Pressable>
              </TutorialTarget>
            ))}
          </View>
        </View>

        <View className="gap-app-small">
          <Text
            accessibilityRole="header"
            className="px-1 text-xs font-bold uppercase tracking-wide text-app-secondary"
          >
            {text.yourSetup}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={text.profile}
            onPress={openProfile}
            className="min-h-app-touch flex-row items-center gap-app-medium rounded-app-card border border-app-divider bg-app-surface p-app-medium active:opacity-75"
          >
            <View className="flex-1 gap-0.5">
              <Text className="text-app-body font-bold text-app-text">{profile?.name ?? text.profile}</Text>
              {profile ? (
                <Text className="text-xs text-app-secondary">
                  {text.profileSummary(profile.programLanguage, profile.timezone)} · {text.storedLocally}
                </Text>
              ) : null}
            </View>
            <AppIcon name="edit" color={palette.brand} size={19} />
          </Pressable>
        </View>
      </AppScreen>
    </SafeAreaView>
  );
}
