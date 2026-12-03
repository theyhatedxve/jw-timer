import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { assignmentService } from '../../backend/services/assignmentService';
import { TASK_SLOTS, type TaskSlot } from '../../backend/domain/assignments/assignments';
import { assignmentsEn as text } from '../../constants/strings/assignmentsEn';
import { receivedSchedulesEn } from '../../constants/strings/receivedSchedulesEn';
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
  const { palette } = useAppTheme();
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
  const progressPercent: `${number}%` = `${Math.round((count / TASK_SLOTS.length) * 100)}%`;
  const dateLabel = new Intl.DateTimeFormat('en', {
    dateStyle: 'full',
    timeZone: 'UTC',
  }).format(new Date(model.meetingDate + 'T12:00:00Z'));
  const selectedTask = TASK_SLOTS.find(task => task.key === slot);

  if (!model.profile) {
    return (
      <AppScreen>
        <View className="gap-app-medium rounded-app-card border border-app-divider bg-app-surface p-app-large">
          <View className="h-10 w-10 items-center justify-center rounded-app-button bg-app-selection">
            <AppIcon name="profile" color={palette.onSelection} size={20} />
          </View>
          <Text className="text-app-body text-app-secondary">{text.profileRequired}</Text>
          <AppButton label={text.profileAction} onPress={() => navigation.navigate('EditProfile')} />
          <AppButton label={receivedSchedulesEn.title} onPress={() => navigation.navigate('ReceivedSchedules')} variant="secondary" />
        </View>
      </AppScreen>
    );
  }

  return (
    <>
      <AppScreen>
        <View className="gap-app-medium rounded-app-card bg-app-selection p-app-medium">
          <View
            accessibilityRole="radiogroup"
            accessibilityLabel={text.meetingType}
            className="flex-row gap-1 rounded-app-button bg-app-surface p-1"
          >
            {(['midweek', 'weekend'] as const).map(type => {
              const checked = model.meetingType === type;
              return (
                <Pressable
                  key={type}
                  accessibilityRole="radio"
                  accessibilityState={{ checked, disabled: model.sharingFile }}
                  disabled={model.sharingFile}
                  onPress={() => model.changeMeeting(type, model.meetingDate)}
                  className="min-h-app-touch flex-1 flex-row items-center justify-center gap-app-small rounded-app-button px-app-small active:opacity-75 disabled:opacity-50"
                  style={{ backgroundColor: checked ? palette.brand : 'transparent' }}
                >
                  {checked ? <AppIcon name="check" color={palette.onBrand} size={18} /> : null}
                  <Text
                    className="text-sm font-bold"
                    style={{
                      color: checked ? palette.onBrand : palette.text,
                      flexShrink: 1,
                      textAlign: 'center',
                    }}
                  >
                    {text[type]}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${text.date}: ${dateLabel}`}
            accessibilityState={{ expanded: dateOpen, disabled: model.sharingFile }}
            disabled={model.sharingFile}
            onPress={() => setDateOpen(true)}
            className="min-h-app-touch flex-row items-center gap-app-medium rounded-app-button border border-app-divider bg-app-surface px-app-medium py-3 active:opacity-75 disabled:opacity-50"
          >
            <View className="h-9 w-9 items-center justify-center rounded-app-button bg-app-selection">
              <AppIcon name="meetings" color={palette.onSelection} size={18} />
            </View>
            <View className="flex-1 gap-0.5">
              <Text className="text-xs font-semibold text-app-secondary">{text.date}</Text>
              <Text className="text-app-body font-bold text-app-text">{dateLabel}</Text>
            </View>
            <AppIcon name="chevronDown" color={palette.secondary} size={20} />
          </Pressable>

          <View className="gap-2 pt-1">
            <View className="flex-row items-center justify-between gap-app-small">
              <Text accessibilityLiveRegion="polite" className="text-xs font-bold tabular-nums text-app-onSelection">
                {text.assignedCount(count)}
              </Text>
              <Text className="text-xs font-semibold tabular-nums text-app-secondary">
                {progressPercent}
              </Text>
            </View>
            <View
              accessibilityRole="progressbar"
              accessibilityValue={{ min: 0, max: TASK_SLOTS.length, now: count }}
              className="h-1.5 overflow-hidden rounded-full bg-app-surface"
            >
              <View className="h-full rounded-full bg-app-brand" style={{ width: progressPercent }} />
            </View>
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
            <AppButton label={text.reloadSaved} onPress={model.reloadSaved} disabled={model.sharingFile} variant="secondary" />
          </View>
        ) : null}

        {model.status === 'ready' && !publisherError ? (
          <View className="gap-app-small">
            <View className="flex-row items-center justify-between gap-app-small px-1">
              <Text
                accessibilityRole="header"
                className="text-xs font-bold uppercase tracking-wide text-app-secondary"
              >
                {text.assignments}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={text.publishers}
                accessibilityState={{ disabled: model.sharingFile }}
                disabled={model.sharingFile}
                onPress={() => navigation.navigate('AssignmentPublishers')}
                className="min-h-app-touch flex-row items-center gap-1.5 rounded-full bg-app-selection px-3 active:opacity-75 disabled:opacity-50"
              >
                <AppIcon name="profile" color={palette.onSelection} size={15} />
                <Text className="text-xs font-bold text-app-onSelection">{text.publishers}</Text>
                <AppIcon name="chevronRight" color={palette.onSelection} size={14} />
              </Pressable>
            </View>

            {!hasActivePublishers ? (
              <View className="gap-app-small rounded-app-card border border-app-divider bg-app-surface p-app-medium">
                <Text className="text-sm text-app-secondary">{text.empty}</Text>
                <AppButton
                  label={text.publishers}
                  disabled={model.sharingFile}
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
                const displayName = assignedId
                  ? resolvedName ?? text.missingPublisher
                  : text.notAssigned;

                return (
                  <Pressable
                    key={task.key}
                    accessibilityRole="button"
                    accessibilityLabel={text.choose(task.label, displayName)}
                    accessibilityState={{ disabled: model.sharingFile }}
                    disabled={model.sharingFile}
                    onPress={() => setSlot(task.key)}
                    className={
                      'min-h-app-touch flex-row items-center gap-app-medium px-app-medium py-3.5 active:opacity-75 disabled:opacity-50 ' +
                      (index > 0 ? 'border-t border-app-divider' : '')
                    }
                  >
                    <View
                      className="h-10 w-10 items-center justify-center rounded-app-button"
                      style={{
                        backgroundColor: assignedId && !missing ? palette.selection : palette.raised,
                      }}
                    >
                      <AppIcon
                        name={icons[task.key]}
                        color={assignedId && !missing ? palette.onSelection : palette.secondary}
                        size={19}
                      />
                    </View>
                    <View className="flex-1 gap-0.5">
                      <Text className="text-xs font-semibold text-app-secondary">{task.label}</Text>
                      <Text
                        className={
                          'text-app-body ' +
                          (missing
                            ? 'font-semibold text-app-danger'
                            : assignedId
                              ? 'font-bold text-app-text'
                              : 'text-app-secondary')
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

            <View className="flex-row items-start gap-app-small px-1 pt-1">
              <AppIcon name="clock" color={palette.secondary} size={14} />
              <Text className="flex-1 text-xs text-app-secondary">{text.cooldown}</Text>
            </View>

            {model.notice ? (
              <View className="flex-row items-center gap-app-small rounded-app-button bg-app-selection px-app-medium py-3">
                <AppIcon name="check" color={palette.onSelection} size={18} />
                <Text accessibilityLiveRegion="polite" className="flex-1 text-sm font-semibold text-app-onSelection">
                  {model.notice}
                </Text>
              </View>
            ) : null}

            <View className="gap-app-small pt-app-small">
              <AppButton label={text.save} disabled={!model.dirty || model.sharingFile} onPress={model.save} />
              <AppButton
                label={model.dirty || !model.hasSavedSchedule ? text.saveAndPreview : text.preview}
                onPress={model.openPreview}
                disabled={model.sharingFile}
                variant="secondary"
              />
              <AppButton
                label={model.sharingFile ? text.sharingScheduleFile
                  : model.dirty || !model.hasSavedSchedule ? text.saveAndShareScheduleFile : text.shareScheduleFile}
                onPress={model.shareScheduleFile}
                disabled={model.sharingFile}
                variant="secondary"
              />
            </View>
          </View>
        ) : null}
        <AppButton label={receivedSchedulesEn.title} onPress={() => navigation.navigate('ReceivedSchedules')} disabled={model.sharingFile} variant="secondary" />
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
