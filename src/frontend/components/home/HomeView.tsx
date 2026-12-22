import { ActivityIndicator, Pressable, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { TASK_SLOTS } from '../../../backend/domain/assignments/assignments';
import type { MeetingType } from '../../../backend/domain/meetings/meeting.types';
import type { LocalProfile } from '../../../backend/domain/profile/profile';
import { assignmentsEn } from '../../../constants/strings/assignmentsEn';
import { en } from '../../../constants/strings/en';
import { homeEn as text } from '../../../constants/strings/homeEn';
import { spacing } from '../../../constants/theme';
import { useAppTheme } from '../../context/AppearanceContext';
import type { HomeState } from '../../hooks/useHomeDashboard';
import type { MeetingAssignmentsSnapshot } from '../../screens/MeetingAssignmentsViewScreen';

import AppButton from '../common/AppButton';
import AppCard from '../common/AppCard';
import AppIcon from '../common/AppIcon';
import AppScreen from '../common/AppScreen';
import TutorialTarget from '../onboarding/TutorialTarget';
import HomeHeroCard from './HomeHeroCard';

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
  const { palette } = useAppTheme();
  const { width, fontScale } = useWindowDimensions();
  const stackDetails = width < 360 || fontScale > 1.2;
  const next = state.status === 'ready' ? state.snapshot.next : null;
  const recent = state.status === 'ready' ? state.snapshot.recent : null;
  const meeting = next?.meeting.draft;
  const showProgramPrompt = state.status === 'ready' && !next;
  const meetingDate = meeting
    ? new Intl.DateTimeFormat('en', { weekday: 'long', month: 'short', day: 'numeric', timeZone: 'UTC' })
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
        <View className="flex-row items-center gap-app-medium pb-1">
          <TutorialTarget id="home-overview" grow>
            <View className="gap-1">
              <Text accessibilityRole="header" className="text-app-title font-bold leading-9 text-app-text">
                {en.sections.home.title}
              </Text>
              <View className="flex-row items-center gap-1.5">
                <AppIcon name="shield" color={palette.brand} size={13} />
                <Text numberOfLines={1} className="flex-1 text-sm font-medium text-app-secondary">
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
              className="min-h-app-touch min-w-app-touch items-center justify-center rounded-full bg-app-selection active:opacity-75"
            >
              <AppIcon name="profile" color={palette.onSelection} size={22} />
            </Pressable>
          </TutorialTarget>
        </View>

        <View className="gap-6">
          <View className="gap-3">
            {state.status === 'loading' ? (
              <AppCard>
                <ActivityIndicator color={palette.brand} />
                <Text accessibilityLiveRegion="polite" className="text-app-body text-app-secondary">
                  {text.loading}
                </Text>
              </AppCard>
            ) : state.status === 'error' ? (
              <AppCard>
                <Text accessibilityRole="alert" className="text-app-body text-app-danger">
                  {text.error}
                </Text>
                <AppButton label={text.retry} onPress={reload} />
              </AppCard>
            ) : next && meeting ? (
              <HomeHeroCard
                next={next}
                meetingDate={meetingDate}
                onOpenProgram={openProgram}
              />
            ) : (
              <AppCard>
                <Text className="text-app-body text-app-secondary">{text.empty}</Text>
                <TutorialTarget id="home-programs">
                  <AppButton label={text.programs} onPress={openMeetings} />
                </TutorialTarget>
              </AppCard>
            )}

            <View style={{ flexDirection: stackDetails ? 'column' : 'row', gap: spacing.small }}>
              {quickActions.map(action => showProgramPrompt && action.id === 'home-programs' ? null : (
                <TutorialTarget key={action.id} id={action.id} grow={!stackDetails}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={action.label}
                    accessibilityHint={action.hint}
                    onPress={action.onPress}
                    className="min-h-app-touch flex-row items-center gap-3 rounded-app-card border border-app-divider bg-app-surface px-3.5 py-3 active:opacity-75"
                  >
                    <View className="h-9 w-9 items-center justify-center rounded-app-button bg-app-selection">
                      <AppIcon name={action.icon} color={palette.onSelection} size={18} />
                    </View>
                    <View className="flex-1">
                      <Text numberOfLines={1} className="text-app-body font-semibold text-app-text">
                        {action.label}
                      </Text>
                      <Text numberOfLines={1} className="text-xs text-app-secondary">
                        {action.hint}
                      </Text>
                    </View>
                  </Pressable>
                </TutorialTarget>
              ))}
            </View>
          </View>

          {meeting && meetingAssignments ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={`${text.assignedPublishers}, ${assignmentsEn[meeting.meetingType]}, ${assignmentsEn.assignedCount(meetingAssignments.assignedCount)}, ${text.viewOnly}`}
              onPress={() => openMeetingAssignments(meeting.meetingType, meeting.meetingDate)}
              className="min-h-app-touch gap-3.5 rounded-app-card border border-app-divider bg-app-surface p-app-medium active:opacity-75"
            >
              <View className="flex-row items-center gap-3">
                <View className="h-9 w-9 items-center justify-center rounded-app-button bg-app-selection">
                  <AppIcon name="assignments" color={palette.onSelection} size={18} />
                </View>
                <View className="flex-1">
                  <Text className="text-app-body font-bold text-app-text">
                    {text.assignedPublishers}
                  </Text>
                  <Text className="text-xs text-app-secondary">{text.viewOnly}</Text>
                </View>
                <View className="rounded-full bg-app-selection px-2.5 py-1">
                  <Text className="text-xs font-bold tabular-nums text-app-onSelection">
                    {text.assignedRatio(meetingAssignments.assignedCount)}
                  </Text>
                </View>
                <AppIcon name="chevronRight" color={palette.secondary} size={18} />
              </View>

              {assignedSlots.length > 0 ? (
                <View className="flex-row flex-wrap gap-y-3 border-t border-app-divider pt-3">
                  {assignedSlots.map(slot => (
                    <View key={slot.key} style={{ width: stackDetails ? '100%' : '50%' }} className="pr-3">
                      <Text numberOfLines={1} className="text-xs text-app-secondary">
                        {slot.label}
                      </Text>
                      <Text numberOfLines={1} className="text-sm font-semibold text-app-text">
                        {meetingAssignments.assignments[slot.key]}
                      </Text>
                    </View>
                  ))}
                </View>
              ) : (
                <Text className="border-t border-app-divider pt-3 text-sm text-app-secondary">
                  {text.noAssignmentsYet}
                </Text>
              )}
            </Pressable>
          ) : null}

          {state.status === 'ready' ? (
            <View className="gap-2">
              <Text accessibilityRole="header" className="px-1 text-sm font-bold text-app-text">
                {text.recentSession}
              </Text>
              {recent ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityHint={text.timerDescription}
                  onPress={openTimer}
                  className="min-h-app-touch flex-row items-center gap-3 rounded-app-card border border-app-divider bg-app-surface px-app-medium py-3.5 active:opacity-75"
                >
                  <View className="h-10 w-10 items-center justify-center rounded-full bg-app-selection">
                    <AppIcon
                      name={recent.status === 'completed' ? 'check' : recent.status === 'ready' ? 'play' : recent.status === 'running' ? 'timer' : 'pause'}
                      color={palette.onSelection}
                      size={18}
                    />
                  </View>
                  <View className="flex-1 gap-0.5">
                    <Text numberOfLines={1} className="text-app-body font-semibold text-app-text">
                      {recent.partTitle}
                    </Text>
                    <Text numberOfLines={1} className="text-xs tabular-nums text-app-secondary">
                      {recent.status === 'completed'
                        ? text.sessionState(recent.status, recent.digits)
                        : text.sessionState(recent.status, '').trim()}
                    </Text>
                  </View>
                  {recent.status !== 'completed' ? (
                    <Text className="text-lg font-bold tabular-nums text-app-brand">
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

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={text.profile}
            onPress={openProfile}
            className="min-h-app-touch flex-row items-center gap-app-medium border-t border-app-divider px-1 pt-4 active:opacity-75"
          >
            <View className="flex-1 gap-0.5">
              <Text className="text-sm font-semibold text-app-text">{text.yourSetup}</Text>
              {profile ? (
                <Text numberOfLines={1} className="text-xs text-app-secondary">
                  {text.profileSummary(profile.programLanguage, profile.timezone)} · {text.storedLocally}
                </Text>
              ) : null}
            </View>
            <AppIcon name="edit" color={palette.secondary} size={18} />
          </Pressable>
        </View>
      </AppScreen>
    </SafeAreaView>
  );
}
