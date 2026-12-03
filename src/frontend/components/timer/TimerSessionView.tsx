import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  Pressable,
  Switch,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useKeepAwake } from 'expo-keep-awake';

import { timerEn as text } from '../../../constants/strings/timerEn';
import { formatCompactMeetingWeek } from '../../../constants/strings/programFormatting';
import { meetingWeek } from '../../../backend/domain/meetings/meetingWeek';
import { timerPresentationEn as presentation } from '../../../constants/strings/timerPresentationEn';

import { useAppTheme } from '../../context/AppearanceContext';
import { useFullscreenTimer } from '../../context/FullscreenTimerContext';
import { fullscreenColors } from '../../utils/timerPresentation';
import FullscreenTimerView from './FullscreenTimerView';
import { useTimerAgenda } from '../../hooks/useTimerAgenda';
import type { useTimerSession } from '../../hooks/useTimerSession';
import { styles } from '../../styles/timer/timerPresentation.styles';

import AppIcon from '../common/AppIcon';
import TimerAgendaCard from './TimerAgendaCard';
import TutorialTarget from '../onboarding/TutorialTarget';
import TutorialScrollView from '../onboarding/TutorialScrollView';
import TimerControls from './TimerControls';
import TimerCountdown from './TimerCountdown';
import TimerSessionMessages from './TimerSessionMessages';
import SessionTimerEditor from './SessionTimerEditor';
import SelectPartDialog from './SelectPartDialog';

type Model = ReturnType<typeof useTimerSession>;

function AwakeWhilePresented() {
  useKeepAwake('jw-timer-presentation', {
    suppressDeactivateWarnings: true,
  });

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
    : model.overtime && model.timer.status === 'running' ? palette.danger + '22' : palette.selection;
  const statusColor = model.timer.status === 'paused'
    ? palette.warning
    : model.overtime && model.timer.status === 'running' ? palette.danger : palette.brand;
  const caption = model.program.meetingType && model.program.meetingDate
    ? presentation.meetingTypes[model.program.meetingType] + ' · ' +
      formatCompactMeetingWeek(meetingWeek(model.program.meetingDate))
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
        key={model.fullscreen ? 'fullscreen' : 'session'}
        className="flex-1"
        contentContainerStyle={[
          styles.content,
          model.fullscreen ? styles.fullscreenContent : styles.sessionContent,
        ]}
      >
          <View className="gap-app-medium pb-app-medium">
            {!model.fullscreen ? (
              <View className="gap-app-small">
                <View className="flex-row flex-wrap items-center gap-app-small">
                  <Text accessibilityRole="header" className="flex-1 text-app-title font-bold text-app-text">{presentation.screenTitle}</Text>
                  <View className="rounded-full px-app-medium py-app-small" style={{ backgroundColor: statusBackground }}>
                    <Text className="text-xs font-bold" style={{ color: statusColor }}>{model.stateLabel.toUpperCase()}</Text>
                  </View>
                  <TutorialTarget id="timer-agenda">
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={presentation.showAgenda}
                    accessibilityState={{ disabled: !showCountdown }}
                    disabled={!showCountdown}
                    onPress={() => setShowAgenda(true)}
                    className="min-h-app-touch min-w-app-touch items-center justify-center rounded-app-button border border-app-divider bg-app-surface active:opacity-75 disabled:opacity-50"
                  >
                    <AppIcon name="list" color={palette.brand} size={20} />
                  </Pressable>
                  </TutorialTarget>
                </View>
                <Text className="text-app-body text-app-secondary">{caption}</Text>
              </View>
            ) : null}

            <TimerSessionMessages model={model} />

            {!model.ready && !model.error ? (
              <View className="gap-app-small">
                <ActivityIndicator color={palette.brand} />
                <Text accessibilityLiveRegion="polite" className="text-app-body text-app-secondary">
                  {presentation.loading}
                </Text>
              </View>
            ) : null}

            {showCountdown ? (
              <TimerCountdown
                model={model}
                durationLabel={
                  current?.durationLabel ?? presentation.durationMissing
                }
              />
            ) : null}

            <TimerControls model={model} />

            {!model.fullscreen && showCountdown && next ? (
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={text.chooseTimer + '. ' + next.title}
                accessibilityState={{ disabled: model.locked || model.timer.status === 'running' }}
                disabled={model.locked || model.timer.status === 'running'}
                onPress={() => model.selectPart(model.timer.partIndex + 1)}
                className="min-h-app-touch flex-row items-center gap-app-medium rounded-app-card border border-app-divider bg-app-surface p-app-medium active:opacity-75 disabled:opacity-50"
              >
                <View className="flex-1 gap-1">
                  <View className="flex-row flex-wrap items-center justify-between gap-app-small">
                    <Text className="text-xs font-semibold uppercase tracking-wide text-app-secondary">
                      {presentation.next}
                    </Text>
                    <View className="rounded-full bg-app-raised px-2.5 py-0.5">
                      <Text className="text-xs font-semibold tabular-nums text-app-text">
                        {next.durationLabel}
                      </Text>
                    </View>
                  </View>
                  <Text className="text-app-body font-bold text-app-text">{next.title}</Text>
                  <Text className="text-xs text-app-secondary">
                    {(model.timer.partElapsedMs?.[model.timer.partIndex + 1] ?? 0) > 0
                      ? presentation.savedPart : presentation.nextReady}
                  </Text>
                </View>
                <AppIcon name="chevronRight" color={palette.secondary} size={20} />
              </Pressable>
            ) : null}

            {!model.fullscreen ? (
              <View className="gap-app-large pt-app-small">
                <View className="gap-app-medium rounded-app-card bg-app-selection p-app-large">
                  <View className="gap-1">
                    <View className="flex-row flex-wrap items-center justify-between gap-app-small">
                      <View className="flex-row items-center gap-app-small">
                        <AppIcon name="clock" color={palette.onSelection} size={18} />
                        <Text className="text-sm font-semibold text-app-onSelection">{text.fixedFinish}</Text>
                      </View>
                      <Text className="text-xs text-app-secondary">{agenda.timezone}</Text>
                    </View>
                    <Text accessibilityLiveRegion="none" className="text-app-title font-bold tabular-nums text-app-text">
                      {agenda.fixedFinish}
                    </Text>
                  </View>

                  <View className="flex-row flex-wrap gap-app-medium border-t border-app-divider pt-app-medium">
                    <View className="min-w-app-stat flex-1 gap-1">
                      <Text className="text-xs font-medium text-app-secondary">{text.estimatedFinish}</Text>
                      <Text accessibilityLiveRegion="none" className="text-app-body font-bold tabular-nums text-app-text">
                        {agenda.estimatedFinish}
                      </Text>
                    </View>
                    <View className="min-w-app-stat flex-1 gap-1">
                      <Text className="text-xs font-medium text-app-secondary">{text.currentTime}</Text>
                      <Text accessibilityLiveRegion="none" className="text-app-body font-bold tabular-nums text-app-text">
                        {agenda.clock}
                      </Text>
                    </View>
                  </View>

                  <Text className="text-xs text-app-secondary">{agenda.estimateNote}</Text>
                </View>

                <View className="gap-app-small">
                  <Text
                    accessibilityRole="header"
                    className="px-1 text-xs font-semibold uppercase tracking-wide text-app-secondary"
                  >
                    {presentation.displayHeading}
                  </Text>
                  <View className="overflow-hidden rounded-app-card border border-app-divider bg-app-surface">
                    <TutorialTarget id="timer-fullscreen">
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={presentation.enterFullscreen}
                      accessibilityState={{ disabled: model.locked }}
                      disabled={model.locked}
                      onPress={model.toggleFullscreen}
                      className="min-h-app-touch flex-row items-center gap-app-medium p-app-medium active:opacity-75 disabled:opacity-50"
                    >
                      <View className="rounded-app-button bg-app-selection p-app-small">
                        <AppIcon name="fullscreen" color={palette.onSelection} size={20} />
                      </View>
                      <View className="flex-1 gap-0.5">
                        <Text className="text-app-body font-semibold text-app-text">{presentation.enterFullscreen}</Text>
                        <Text className="text-xs text-app-secondary">{presentation.fullscreenDescription}</Text>
                      </View>
                      <AppIcon name="chevronRight" color={palette.secondary} size={20} />
                    </Pressable>
                    </TutorialTarget>
                    <View className="flex-row flex-wrap items-center gap-app-medium border-t border-app-divider p-app-medium">
                      <View className="min-w-app-stat flex-1 gap-0.5">
                        <Text className="text-app-body font-semibold text-app-text">{text.keepAwake}</Text>
                        <Text className="text-xs text-app-secondary">{presentation.awakeDescription}</Text>
                      </View>
                      <Switch
                        accessibilityLabel={text.keepAwake}
                        value={model.keepAwake}
                        onValueChange={model.setKeepAwake}
                        trackColor={{ false: palette.border, true: palette.brand }}
                        thumbColor={palette.surface}
                      />
                    </View>
                  </View>
                </View>

                <View className="gap-app-small border-t border-app-divider pt-app-small">
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ expanded: showSessionDetails }}
                    onPress={() => setShowSessionDetails(value => !value)}
                    className="min-h-app-touch flex-row items-center gap-app-small py-app-small active:opacity-75"
                  >
                    <AppIcon name="shield" color={palette.secondary} size={16} />
                    <Text className="flex-1 text-xs font-semibold text-app-secondary">{presentation.sessionDetails}</Text>
                    <AppIcon name={showSessionDetails ? 'chevronUp' : 'chevronDown'} color={palette.secondary} size={16} />
                  </Pressable>
                  {showSessionDetails ? (
                    <View className="gap-app-small pb-app-medium">
                      <Text className="text-xs text-app-secondary">{text.snapshotNote}</Text>
                      {model.program.meetingId && !model.program.meetingDate ? (
                        <Text className="text-xs text-app-secondary">{text.legacyMetadata}</Text>
                      ) : null}
                    </View>
                  ) : null}
                </View>
              </View>
            ) : null}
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
          <View className="gap-app-small border-b border-app-divider px-app-medium pb-app-medium">
            <View className="flex-row items-center gap-app-small">
              <Text accessibilityRole="header" className="flex-1 text-app-title font-bold text-app-text">{presentation.agendaTitle}</Text>
              <Pressable accessibilityRole="button" accessibilityLabel={presentation.closeAgenda}
                onPress={() => setShowAgenda(false)}
                className="min-h-app-touch min-w-app-touch items-center justify-center rounded-app-button bg-app-raised active:opacity-75">
                <AppIcon name="close" color={palette.text} size={20} />
              </Pressable>
            </View>
            <Text className="text-sm text-app-secondary">{model.program.title}</Text>
            <Text accessibilityLiveRegion="polite" className="text-sm font-semibold text-app-onSelection">
              {model.timer.status === 'running' ? text.pauseToChoose : presentation.agendaHint}
            </Text>
          </View>
          <FlatList
            data={agenda.rows}
            keyExtractor={row => row.id}
            extraData={model.locked || model.timer.status === 'running'}
            contentContainerStyle={styles.content}
            ListFooterComponent={
              <View className="gap-app-small pt-app-large pb-app-medium">
                <Pressable accessibilityRole="button" accessibilityLabel={text.resetAll}
                  accessibilityState={{ disabled: model.locked || model.timer.status === 'running' }}
                  disabled={model.locked || model.timer.status === 'running'} onPress={model.confirmResetAll}
                  className="min-h-app-touch flex-row items-center justify-center gap-app-small rounded-app-button bg-app-raised px-app-medium py-app-small active:opacity-75 disabled:opacity-50">
                  <AppIcon name="restart" color={palette.secondary} size={18} />
                  <Text className="flex-shrink text-center text-sm font-semibold text-app-text">{text.resetAll}</Text>
                </Pressable>
                <Text className="text-center text-xs text-app-secondary">{presentation.agendaResetHint}</Text>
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
            <SessionTimerEditor key={agendaEditPart.id} part={agendaEditPart} durationOnly
              onCancel={() => setAgendaEdit(null)}
              onSave={(_, durationMs) => {
                const saved = model.editPart(agendaEdit.index, agendaEditPart.title, durationMs, agendaEdit.program);
                if (saved) setAgendaEdit(null);
                return saved;
              }} />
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
