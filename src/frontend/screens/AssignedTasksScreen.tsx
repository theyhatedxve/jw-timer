import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { assignmentService } from '../../backend/services/assignmentService';
import { TASK_SLOTS, type TaskSlot } from '../../backend/domain/assignments/assignments';
import { assignmentsEn as text } from '../../constants/strings/assignmentsEn';
import { typography } from '../../constants/theme';
import AppScreen from '../components/common/AppScreen';
import AppButton from '../components/common/AppButton';
import AppIcon, { type AppIconName } from '../components/common/AppIcon';
import MeetingDateDialog from '../components/meetings/MeetingDateDialog';
import AssignmentPublisherPicker from '../components/AssignmentPublisherPicker';
import { useAppTheme } from '../context/AppearanceContext';
import { useAssignments } from '../hooks/useAssignments';

const icons: Record<TaskSlot, AppIconName> = {
  'mic-server-1': 'microphone', 'mic-server-2': 'microphone', timer: 'timer',
  'microphone-adjuster': 'microphoneAdjuster', 'laptop-operator': 'laptop', 'sound-operator': 'speaker',
};

export default function AssignedTasksScreen() {
  const navigation = useNavigation();
  const model = useAssignments();
  const { palette } = useAppTheme();
  const [dateOpen, setDateOpen] = useState(false);
  const [slot, setSlot] = useState<TaskSlot | null>(null);
  let publisherError: string | null = null;
  let publishers: ReturnType<typeof assignmentService.listPublishers> = [];
  try { publishers = assignmentService.listPublishers(); }
  catch (failure) { publisherError = failure instanceof Error ? failure.message : text.error; }
  const names = new Map(publishers.map(person => [person.id, person.displayName]));
  const count = TASK_SLOTS.filter(task => model.draft[task.key] !== null).length;
  const dateLabel = new Intl.DateTimeFormat('en', { dateStyle: 'full', timeZone: 'UTC' }).format(new Date(model.meetingDate + 'T12:00:00Z'));
  const selectedTask = TASK_SLOTS.find(task => task.key === slot);
  if (!model.profile) return <AppScreen>
    <Text className="text-app-body text-app-secondary">{text.profileRequired}</Text>
    <AppButton label={text.profileAction} onPress={() => navigation.navigate('EditProfile')} />
  </AppScreen>;
  return <>
    <AppScreen>
      <View accessibilityRole="radiogroup" accessibilityLabel={text.meetingType} className="flex-row gap-app-small">
        {(['midweek', 'weekend'] as const).map(type => <View key={type} className="flex-1">
          <Pressable accessibilityRole="radio" accessibilityState={{ checked: model.meetingType === type }} onPress={() => model.changeMeeting(type, model.meetingDate)}
            className="min-h-app-touch flex-row items-center justify-center gap-app-small rounded-app-button border p-app-small active:opacity-75"
            style={{ borderColor: model.meetingType === type ? palette.focus : palette.border, backgroundColor: model.meetingType === type ? palette.selection : palette.surface }}>
            {model.meetingType === type ? <AppIcon name="check" color={palette.onSelection} size={20} /> : null}
            <Text className="text-app-body font-bold" style={{ color: model.meetingType === type ? palette.onSelection : palette.text, flexShrink: 1, textAlign: 'center' }}>{text[type]}</Text>
          </Pressable>
        </View>)}
      </View>
      <Pressable accessibilityRole="button" accessibilityLabel={`${text.date}: ${dateLabel}`} accessibilityState={{ expanded: dateOpen }} onPress={() => setDateOpen(true)}
        className="min-h-app-touch flex-row items-center gap-app-small rounded-app-button border border-app-border bg-app-surface p-app-medium active:opacity-75">
        <AppIcon name="meetings" color={palette.brand} size={24} />
        <View className="flex-1 gap-1">
          <Text style={{ fontSize: typography.supporting }} className="text-app-secondary">{text.date}</Text>
          <Text className="text-app-body font-bold text-app-text">{dateLabel}</Text>
        </View>
        <AppIcon name="chevronDown" color={palette.secondary} size={20} />
      </Pressable>
      <View className="gap-app-small">
        <Text accessibilityRole="header" style={{ fontSize: typography.heading }} className="font-bold text-app-text">{text.assignments}</Text>
        <Text accessibilityLiveRegion="polite" style={{ fontSize: typography.supporting }} className="text-app-secondary">{text.assignedCount(count)}</Text>
      </View>
      {model.status === 'loading' ? <Text accessibilityLiveRegion="polite" className="text-app-body text-app-secondary">{text.loading}</Text> : null}
      {model.error || publisherError ? <Text accessibilityRole="alert" className="text-app-body text-app-danger">{model.error ?? publisherError}</Text> : null}
      {model.error || publisherError ? <AppButton label={text.reloadSaved} onPress={model.reloadSaved} variant="secondary" /> : null}
      {model.status === 'ready' && !publisherError ? <>
        {!publishers.some(person => person.isActive) ? <Text className="text-app-body text-app-secondary">{text.empty}</Text> : null}
        <View className="overflow-hidden rounded-app-card border border-app-border bg-app-surface">
          {TASK_SLOTS.map((task, index) => {
            const name = model.draft[task.key] ? names.get(model.draft[task.key]!) ?? text.missingPublisher : text.notAssigned;
            return <Pressable key={task.key} accessibilityRole="button" accessibilityLabel={text.choose(task.label, name)} onPress={() => setSlot(task.key)}
              className={'min-h-app-touch flex-row items-center gap-app-medium p-app-medium active:opacity-75 ' + (index > 0 ? 'border-t border-app-divider' : '')}>
              <AppIcon name={icons[task.key]} color={palette.brand} size={24} />
              <View className="flex-1 gap-1">
                <Text style={{ fontSize: typography.supporting }} className="text-app-secondary">{task.label}</Text>
                <Text className={'text-app-body ' + (model.draft[task.key] ? 'font-bold text-app-text' : 'text-app-secondary')}>{name}</Text>
              </View>
              <AppIcon name="edit" color={palette.secondary} size={20} />
            </Pressable>;
          })}
        </View>
        <Text style={{ fontSize: typography.supporting }} className="text-app-secondary">{text.cooldown}</Text>
        {model.notice ? <Text accessibilityLiveRegion="polite" className="text-app-body text-app-text">{model.notice}</Text> : null}
        <AppButton label={text.save} disabled={!model.dirty} onPress={model.save} />
      </> : null}
      <AppButton label={text.publishers} variant="secondary" onPress={() => navigation.navigate('AssignmentPublishers')} />
    </AppScreen>
    {dateOpen ? <MeetingDateDialog initialDate={model.meetingDate} selectDate={date => { model.changeMeeting(model.meetingType, date); return true; }} close={() => setDateOpen(false)} /> : null}
    {slot && selectedTask ? <AssignmentPublisherPicker slot={slot} label={selectedTask.label} meetingType={model.meetingType} meetingDate={model.meetingDate} draft={model.draft}
      select={id => { model.assign(slot, id); setSlot(null); }} close={() => setSlot(null)} /> : null}
  </>;
}
