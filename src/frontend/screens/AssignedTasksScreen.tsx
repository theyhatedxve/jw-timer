import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { assignmentService } from '../../backend/services/assignmentService';
import { TASK_SLOTS, type TaskSlot } from '../../backend/domain/assignments/assignments';
import { assignmentsEn as text } from '../../constants/strings/assignmentsEn';
import { homeTheme } from '../../constants/homeTheme';
import AppScreen from '../components/common/AppScreen';
import AppButton from '../components/common/AppButton';
import AppIcon, { type AppIconName } from '../components/common/AppIcon';
import MeetingDateDialog from '../components/meetings/MeetingDateDialog';
import AssignmentPublisherPicker from '../components/AssignmentPublisherPicker';
import { useAppTheme } from '../context/AppearanceContext';
import { useAssignments } from '../hooks/useAssignments';

const icons: Record<TaskSlot, AppIconName> = {
  'mic-server-1': 'microphone',
  'mic-server-2': 'microphone',
  timer: 'timer',
  'microphone-adjuster': 'microphoneAdjuster',
  'laptop-operator': 'laptop',
  'sound-operator': 'speaker',
};

export default function AssignedTasksScreen() {
  const navigation = useNavigation();
  const model = useAssignments();
  const { palette, resolved } = useAppTheme();
  const heroColors = homeTheme[resolved];
  const [dateOpen, setDateOpen] = useState(false);
  const [slot, setSlot] = useState<TaskSlot | null>(null);

  let publisherError: string | null = null;
  let publishers: ReturnType<typeof assignmentService.listPublishers> = [];
  try {
    publishers = assignmentService.listPublishers();
  } catch (failure) {
    publisherError = failure instanceof Error ? failure.message : text.error;
  }

  const names = new Map(publishers.map(person => [person.id, person.displayName]));
  const hasActivePublishers = publishers.some(person => person.isActive);
  const count = TASK_SLOTS.filter(task => model.draft[task.key] !== null).length;
  const meetingInstant = new Date(model.meetingDate + 'T12:00:00Z');
  const monthShort = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' }).format(meetingInstant).toUpperCase();
  const dayNumber = new Intl.DateTimeFormat('en', { day: 'numeric', timeZone: 'UTC' }).format(meetingInstant);
  const weekdayLabel = new Intl.DateTimeFormat('en', { weekday: 'long', timeZone: 'UTC' }).format(meetingInstant);
  const monthYearLabel = new Intl.DateTimeFormat('en', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(meetingInstant);
  const dateLabel = `${weekdayLabel}, ${monthShort} ${dayNumber}, ${meetingInstant.getUTCFullYear()}`;
  const selectedTask = TASK_SLOTS.find(task => task.key === slot);

  if (!model.profile) {
    return (
      <AppScreen>
        <View className="gap-app-medium rounded-app-card border border-app-divider bg-app-surface p-app-large">
          <Text className="text-app-body text-app-secondary">{text.profileRequired}</Text>
          <AppButton label={text.profileAction} onPress={() => navigation.navigate('EditProfile')} />
        </View>
      </AppScreen>
    );
  }

  return (
    <>
      <AppScreen>
        <View
          className="gap-app-medium p-app-medium"
          style={{
            backgroundColor: heroColors.hero,
            borderColor: heroColors.badge,
            borderWidth: 1,
            borderRadius: homeTheme.heroRadius,
          }}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${text.date}: ${dateLabel}`}
            accessibilityState={{ expanded: dateOpen }}
            onPress={() => setDateOpen(true)}
            className="min-h-app-touch flex-row items-center gap-app-medium active:opacity-75"
          >
            <View
              className="h-14 w-14 items-center justify-center rounded-app-button"
              style={{ backgroundColor: heroColors.badge }}
            >
              <Text className="text-xs font-bold tracking-wider" style={{ color: heroColors.accent }}>
                {monthShort}
              </Text>
              <Text className="text-xl font-extrabold leading-6 tabular-nums" style={{ color: heroColors.heroText }}>
                {dayNumber}
              </Text>
            </View>
            <View className="flex-1 gap-0.5">
              <Text className="text-xl font-extrabold" style={{ color: heroColors.heroText }}>
                {weekdayLabel}
              </Text>
              <Text className="text-sm font-medium" style={{ color: heroColors.detail }}>
                {monthYearLabel}
              </Text>
            </View>
            <AppIcon name="chevronDown" color={heroColors.detail} size={20} />
          </Pressable>

          <View
            accessibilityRole="radiogroup"
            accessibilityLabel={text.meetingType}
            className="flex-row gap-1 rounded-full p-1"
            style={{ backgroundColor: heroColors.badge }}
          >
            {(['midweek', 'weekend'] as const).map(type => {
              const checked = model.meetingType === type;
              return (
                <Pressable
                  key={type}
                  accessibilityRole="radio"
                  accessibilityState={{ checked }}
                  onPress={() => model.changeMeeting(type, model.meetingDate)}
                  className="min-h-app-touch flex-1 items-center justify-center rounded-full px-3 active:opacity-75"
                  style={{ backgroundColor: checked ? palette.brand : 'transparent' }}
                >
                  <Text
                    className="text-sm font-bold"
                    style={{ color: checked ? palette.onBrand : heroColors.heroText }}
                  >
                    {text[type]}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <View
            className="flex-row items-center justify-between gap-app-small pt-2"
            style={{ borderTopWidth: 1, borderTopColor: heroColors.badge }}
          >
            <View
              accessible
              accessibilityLiveRegion="polite"
              accessibilityLabel={text.assignedCount(count)}
              className="flex-row items-center gap-2"
            >
              <View className="flex-row items-center gap-1.5">
                {TASK_SLOTS.map(task => (
                  <View
                    key={task.key}
                    className="h-2 w-2 rounded-full"
                    style={{
                      backgroundColor: model.draft[task.key] ? palette.brand : heroColors.badge,
                    }}
                  />
                ))}
              </View>
              <Text className="text-xs font-bold tabular-nums" style={{ color: heroColors.detail }}>
                {count}/{TASK_SLOTS.length}
              </Text>
            </View>

            <Pressable
              accessibilityRole="button"
              accessibilityLabel={text.publishers}
              onPress={() => navigation.navigate('AssignmentPublishers')}
              className="min-h-app-touch flex-row items-center gap-1.5 px-1 active:opacity-75"
            >
              <AppIcon name="profile" color={heroColors.accent} size={15} />
              <Text className="text-xs font-bold" style={{ color: heroColors.accent }}>
                {text.publishers}
              </Text>
              <AppIcon name="chevronRight" color={heroColors.accent} size={14} />
            </Pressable>
          </View>
        </View>

        {model.status === 'loading' ? (
          <Text accessibilityLiveRegion="polite" className="text-app-body text-app-secondary">
            {text.loading}
          </Text>
        ) : null}

        {model.error || publisherError ? (
          <View className="gap-app-small rounded-app-card border border-app-border bg-app-surface p-app-medium">
            <Text accessibilityRole="alert" className="text-app-body font-semibold text-app-danger">
              {model.error ?? publisherError}
            </Text>
            <AppButton label={text.reloadSaved} onPress={model.reloadSaved} variant="secondary" />
          </View>
        ) : null}

        {model.status === 'ready' && !publisherError ? (
          <>
            {!hasActivePublishers ? (
              <View className="gap-app-small rounded-app-card border border-app-divider bg-app-surface p-app-medium">
                <Text className="text-sm text-app-secondary">{text.empty}</Text>
                <AppButton
                  label={text.publishers}
                  variant="secondary"
                  onPress={() => navigation.navigate('AssignmentPublishers')}
                />
              </View>
            ) : null}

            <View className="overflow-hidden rounded-app-card border border-app-divider bg-app-surface">
              {TASK_SLOTS.map((task, index) => {
                const assignedId = model.draft[task.key];
                const resolvedName = assignedId ? names.get(assignedId) : undefined;
                const missing = assignedId !== null && resolvedName === undefined;
                const assigned = assignedId !== null && !missing;
                const displayName = assignedId
                  ? resolvedName ?? text.missingPublisher
                  : text.notAssigned;

                return (
                  <Pressable
                    key={task.key}
                    accessibilityRole="button"
                    accessibilityLabel={text.choose(task.label, displayName)}
                    onPress={() => setSlot(task.key)}
                    className={
                      'min-h-app-touch flex-row items-center gap-app-medium px-app-medium py-3 active:opacity-75 ' +
                      (index > 0 ? 'border-t border-app-divider' : '')
                    }
                  >
                    <AppIcon
                      name={icons[task.key]}
                      color={assigned ? palette.brand : palette.secondary}
                      size={19}
                    />
                    <View className="flex-1 gap-0.5">
                      <Text className="text-xs text-app-secondary">{task.label}</Text>
                      <Text
                        className={
                          missing
                            ? 'text-app-body font-semibold text-app-danger'
                            : assigned
                              ? 'text-app-body font-bold text-app-text'
                              : 'text-sm text-app-secondary'
                        }
                      >
                        {displayName}
                      </Text>
                    </View>
                    <AppIcon name="chevronRight" color={palette.secondary} size={18} />
                  </Pressable>
                );
              })}
            </View>

            {model.notice ? (
              <View className="flex-row items-center gap-app-small rounded-app-button bg-app-selection px-app-medium py-3">
                <AppIcon name="check" color={palette.onSelection} size={18} />
                <Text accessibilityLiveRegion="polite" className="flex-1 text-sm font-semibold text-app-onSelection">
                  {model.notice}
                </Text>
              </View>
            ) : null}

            <View className="flex-row flex-wrap gap-app-small">
              <View className="min-w-app-stat flex-1">
                <AppButton label={text.save} disabled={!model.dirty} onPress={model.save} />
              </View>
              <View className="min-w-app-stat flex-1">
                <AppButton
                  label={model.dirty || !model.hasSavedSchedule ? text.saveAndPreview : text.preview}
                  onPress={model.openPreview}
                  variant="secondary"
                />
              </View>
            </View>
          </>
        ) : null}
      </AppScreen>

      {dateOpen ? (
        <MeetingDateDialog
          initialDate={model.meetingDate}
          selectDate={date => {
            model.changeMeeting(model.meetingType, date);
            return true;
          }}
          close={() => setDateOpen(false)}
        />
      ) : null}

      {slot && selectedTask ? (
        <AssignmentPublisherPicker
          slot={slot}
          label={selectedTask.label}
          meetingType={model.meetingType}
          meetingDate={model.meetingDate}
          draft={model.draft}
          select={id => {
            model.assign(slot, id);
            setSlot(null);
          }}
          close={() => setSlot(null)}
        />
      ) : null}
    </>
  );
}
