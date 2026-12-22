import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useKeepAwake } from 'expo-keep-awake';

import { meetingWeek } from '../../../backend/domain/meetings/meetingWeek';
import { formatCompactMeetingWeek } from '../../../constants/strings/programFormatting';
import { timerEn as text } from '../../../constants/strings/timerEn';
import { timerPresentationEn as presentation } from '../../../constants/strings/timerPresentationEn';
import { useAppTheme } from '../../context/AppearanceContext';
import { useFullscreenTimer } from '../../context/FullscreenTimerContext';
import { useTimerAgenda } from '../../hooks/useTimerAgenda';
import type { useTimerSession } from '../../hooks/useTimerSession';
import { styles } from '../../styles/timer/timerPresentation.styles';
import { fullscreenColors } from '../../utils/timerPresentation';

import AppIcon from '../common/AppIcon';
import TutorialScrollView from '../onboarding/TutorialScrollView';
import TutorialTarget from '../onboarding/TutorialTarget';
import FullscreenTimerView from './FullscreenTimerView';
import SelectPartDialog from './SelectPartDialog';
import SessionTimerEditor from './SessionTimerEditor';
import TimerAgendaCard from './TimerAgendaCard';
import TimerControls from './TimerControls';
import TimerCountdown from './TimerCountdown';
import TimerInfoPanel from './TimerInfoPanel';
import TimerSessionMessages from './TimerSessionMessages';

type Model = ReturnType<typeof useTimerSession>;

function AwakeWhilePresented() {
  useKeepAwake('jw-timer-presentation', { suppressDeactivateWarnings: true });
  return null;
}

export default function TimerSessionView(model: Model) {
  const { palette, resolved } = useAppTheme();
  const { preferences } = useFullscreenTimer();
  const fullscreenPalette = fullscreenColors(preferences);
  const [showAgenda, setShowAgenda] = useState(false);
  const [showSessionDetails, setShowSessionDetails] = useState(false);
  const agenda = useTimerAgenda(model);
  const [agendaEdit, setAgendaEdit] = useState<{ readonly index: number; readonly program: Model['program'] } | null>(null);
  const agendaEditPart = agendaEdit?.program.parts[agendaEdit.index];
  const durationLocked = model.locked || model.timer.status === 'running' || model.timer.status === 'completed';

  useEffect(() => {
    if (!showAgenda || !model.active || model.fullscreen || durationLocked) setAgendaEdit(null);
  }, [showAgenda, model.active, model.fullscreen, durationLocked]);

  const presenting = model.fullscreen && model.active;
  const showCountdown = model.ready && !model.pendingRecovery;

  useEffect(() => {
    if (!model.active || model.fullscreen || model.pendingPartSelection) setShowAgenda(false);
  }, [model.active, model.fullscreen, model.pendingPartSelection]);

  const statusBackground = model.timer.status === 'paused'
    ? palette.warningBackground
    : model.overtime && model.timer.status === 'running' ? `${palette.danger}22` : palette.selection;
  const statusColor = model.timer.status === 'paused'
    ? palette.warning
    : model.overtime && model.timer.status === 'running' ? palette.danger : palette.onSelection;
  const caption = model.program.meetingType && model.program.meetingDate
    ? `${presentation.meetingTypes[model.program.meetingType]} · ${formatCompactMeetingWeek(meetingWeek(model.program.meetingDate))}`
    : model.program.title;

  const current = agenda.rows[model.timer.partIndex];
  const next = model.timer.status === 'completed'
    ? undefined
    : agenda.rows[model.timer.partIndex + 1];

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: model.fullscreen ? fullscreenPalette.background : palette.canvas }]}
    >
      {model.active ? (
        <StatusBar
          style={resolved === 'dark' ? 'light' : 'dark'}
          hidden={presenting}
        />
      ) : null}

      {presenting && model.keepAwake ? <AwakeWhilePresented /> : null}

      {model.fullscreen ? (
        <FullscreenTimerView model={model} durationLabel={current?.durationLabel ?? presentation.durationMissing} />
      ) : (
        <TutorialScrollView
          key="session"
          className="flex-1"
          contentContainerStyle={[styles.content, styles.sessionContent]}
        >
          <View className="gap-5 pb-app-medium">
            <View className="flex-row items-center gap-3 pb-1">
              <View className="flex-1 gap-0.5">
                <Text accessibilityRole="header" className="text-app-title font-bold leading-9 text-app-text">
                  {presentation.screenTitle}
                </Text>
                <Text numberOfLines={1} className="text-sm text-app-secondary">
                  {caption}
                </Text>
              </View>

              <View className="rounded-full px-3 py-1" style={{ backgroundColor: statusBackground }}>
                <Text className="text-xs font-bold" style={{ color: statusColor }}>
                  {model.stateLabel}
                </Text>
              </View>

              <TutorialTarget id="timer-agenda">
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={presentation.showAgenda}
                  accessibilityState={{ disabled: !showCountdown }}
                  disabled={!showCountdown}
                  onPress={() => setShowAgenda(true)}
                  className="min-h-app-touch min-w-app-touch items-center justify-center rounded-full bg-app-selection active:opacity-75 disabled:opacity-50"
                >
                  <AppIcon name="list" color={palette.onSelection} size={20} />
                </Pressable>
              </TutorialTarget>
            </View>

            <TimerSessionMessages model={model} />

            {!model.ready && !model.error ? (
              <View className="gap-2">
                <ActivityIndicator color={palette.brand} />
                <Text accessibilityLiveRegion="polite" className="text-app-body text-app-secondary">
                  {presentation.loading}
                </Text>
              </View>
            ) : null}

            <View className="gap-3.5">
              {showCountdown ? (
                <TimerCountdown
                  model={model}
                  durationLabel={current?.durationLabel ?? presentation.durationMissing}
                />
              ) : null}

              <TimerControls model={model} />
            </View>

            {showCountdown && next ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`${text.chooseTimer}. ${next.title}`}
                accessibilityState={{ disabled: model.locked || model.timer.status === 'running' }}
                disabled={model.locked || model.timer.status === 'running'}
                onPress={() => model.selectPart(model.timer.partIndex + 1)}
                className="min-h-app-touch flex-row items-center gap-3 rounded-app-card border border-app-divider bg-app-surface px-app-medium py-3.5 active:bg-app-raised disabled:opacity-50"
              >
                <View className="flex-1 gap-0.5">
                  <Text numberOfLines={1} className="text-app-body font-semibold text-app-text">
                    {next.title}
                  </Text>
                  <Text className="text-xs text-app-secondary">
                    {presentation.next} · {(model.timer.partElapsedMs?.[model.timer.partIndex + 1] ?? 0) > 0
                      ? presentation.savedPart
                      : presentation.nextReady}
                  </Text>
                </View>

                <View className="rounded-full bg-app-raised px-2.5 py-1">
                  <Text className="text-xs font-semibold tabular-nums text-app-text">
                    {next.durationLabel}
                  </Text>
                </View>
                <AppIcon name="chevronRight" color={palette.secondary} size={18} />
              </Pressable>
            ) : null}

            <TimerInfoPanel
              model={model}
              agenda={agenda}
              showSessionDetails={showSessionDetails}
              toggleSessionDetails={() => setShowSessionDetails(value => !value)}
            />
          </View>
        </TutorialScrollView>
      )}

      <Modal
        visible={showAgenda && model.active && !model.fullscreen && showCountdown}
        animationType="slide"
        presentationStyle="pageSheet"
        supportedOrientations={['portrait', 'landscape']}
        onRequestClose={() => setShowAgenda(false)}
      >
        <SafeAreaView
          accessibilityViewIsModal
          style={[styles.safe, { backgroundColor: palette.canvas }]}
        >
          <View className="gap-1.5 border-b border-app-divider px-app-medium pb-4 pt-2">
            <View className="flex-row items-center gap-2">
              <Text accessibilityRole="header" className="flex-1 text-app-title font-bold text-app-text">
                {presentation.agendaTitle}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={presentation.closeAgenda}
                onPress={() => setShowAgenda(false)}
                className="min-h-app-touch min-w-app-touch items-center justify-center rounded-full bg-app-raised active:opacity-75"
              >
                <AppIcon name="close" color={palette.text} size={20} />
              </Pressable>
            </View>
            <Text className="text-sm text-app-secondary">{model.program.title}</Text>
            <Text accessibilityLiveRegion="polite" className="text-xs font-semibold text-app-onSelection">
              {model.timer.status === 'running' ? text.pauseToChoose : presentation.agendaHint}
            </Text>
          </View>

          <FlatList
            data={agenda.rows}
            keyExtractor={row => row.id}
            extraData={model.locked || model.timer.status === 'running'}
            contentContainerStyle={styles.content}
            ListFooterComponent={
              <View className="gap-2 pb-app-medium pt-6">
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={text.resetAll}
                  accessibilityState={{ disabled: model.locked || model.timer.status === 'running' }}
                  disabled={model.locked || model.timer.status === 'running'}
                  onPress={model.confirmResetAll}
                  className="min-h-app-touch flex-row items-center justify-center gap-2 rounded-app-button border border-app-divider bg-app-surface px-app-medium py-app-small active:opacity-75 disabled:opacity-50"
                >
                  <AppIcon name="restart" color={palette.secondary} size={18} />
                  <Text className="flex-shrink text-center text-sm font-semibold text-app-text">
                    {text.resetAll}
                  </Text>
                </Pressable>
                <Text className="text-center text-xs text-app-secondary">
                  {presentation.agendaResetHint}
                </Text>
              </View>
            }
            renderItem={({ item }) => (
              <TimerAgendaCard
                row={item}
                disabled={model.locked || model.timer.status === 'running'}
                onMenu={index => {
                  const expectedProgram = model.program;
                  model.openPartMenu(index, () => setAgendaEdit({ index, program: expectedProgram }));
                }}
              />
            )}
          />

          {agendaEdit && agendaEditPart && agendaEdit.program === model.program && !durationLocked && showAgenda && model.active ? (
            <SessionTimerEditor
              key={agendaEditPart.id}
              part={agendaEditPart}
              durationOnly
              onCancel={() => setAgendaEdit(null)}
              onSave={(_, durationMs) => {
                const saved = model.editPart(agendaEdit.index, agendaEditPart.title, durationMs, agendaEdit.program);
                if (saved) setAgendaEdit(null);
                return saved;
              }}
            />
          ) : null}
        </SafeAreaView>
      </Modal>

      {model.pendingPartSelection &&
        model.pendingPartSelection.program === model.program &&
        model.active ? (() => {
        const targetPart = model.program.parts[model.pendingPartSelection.index];
        if (!targetPart) return null;
        return (
          <SelectPartDialog
            part={targetPart}
            index={model.pendingPartSelection.index}
            totalParts={model.program.parts.length}
            savedElapsedMs={model.timer.partElapsedMs?.[model.pendingPartSelection.index] ?? 0}
            onConfirm={model.confirmSelectPart}
            onCancel={model.cancelSelectPart}
          />
        );
      })() : null}
    </SafeAreaView>
  );
}
