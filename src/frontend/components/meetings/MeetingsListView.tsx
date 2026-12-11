import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { workbookImportEn as importText } from '../../../constants/strings/workbookImportEn';
import { buildCoVisitProgram } from '../../../backend/domain/meetings/coVisitProgram';
import { meetingProgramsEn as text } from '../../../constants/strings/meetingProgramsEn';
import { spacing } from '../../../constants/theme';
import type { useMeetings } from '../../hooks/useMeetings';
import { useAppTheme } from '../../context/AppearanceContext';
import AppButton from '../common/AppButton';
import AppCard from '../common/AppCard';
import AppIcon from '../common/AppIcon';
import AppScreen from '../common/AppScreen';
import MeetingWeekPicker from './MeetingWeekPicker';
import MeetingAgenda from './MeetingAgenda';
import MeetingActionsDialog from './MeetingActionsDialog';
import CoVisitControls from './CoVisitControls';
import TutorialTarget from '../onboarding/TutorialTarget';

type Props = ReturnType<typeof useMeetings>;
const types = ['midweek', 'weekend'] as const;

export default function MeetingsListView(model: Props) {
  const { palette } = useAppTheme();
  const [actionsOpen, setActionsOpen] = useState(false);
  const saved = model.state.status === 'ready' ? model.state.meeting : null;
  const matches = model.state.status === 'ready' ? model.state.matches : [];
  const meetingKey = saved ? saved.id + ':' + saved.revision : null;
  const [visit, setVisit] = useState({ meetingKey, enabled: false, songNumber: '' });
  if (visit.meetingKey !== meetingKey) setVisit({ meetingKey, enabled: false, songNumber: '' });

  const visitEnabled = visit.meetingKey === meetingKey && visit.enabled;
  const songNumber = visit.songNumber.trim();
  const closingSongNumber = /^\d{1,3}$/.test(songNumber) ? Number(songNumber) : NaN;
  const visitOptions = songNumber ? { closingSongNumber } : {};
  const preview = saved && visitEnabled ? buildCoVisitProgram(saved.draft, visitOptions) : null;
  const sections = preview?.ok ? preview.value.draft.sections : saved?.draft.sections ?? [];
  const parts = sections.flatMap(section => section.parts);
  const timedParts = parts.filter(part => part.isTimed);
  const seconds = timedParts.reduce((total, part) => total + part.durationSeconds, 0);
  const canOpenTimer = preview?.ok !== false && timedParts.length > 0;
  const timerLabel = visitEnabled ? text.visitTimer : text.timer;
  const sources = { pdf: 0, wol: 0, local: 0 };
  const choices = matches.map(meeting => {
    const source = meeting.importSource
      ? meeting.importSource.parser === 'wol-v1' ? 'wol' : 'pdf'
      : 'local';
    sources[source] += 1;
    const label = text.programSources[source] + (sources[source] > 1 ? ' ' + sources[source] : '');
    return { meeting, label };
  });
  const selectedSource = choices.find(choice => choice.meeting.id === saved?.id)?.label;

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-app-canvas">
      <AppScreen>
        <View className="flex-row items-center gap-app-medium">
          <TutorialTarget id="meetings-overview" grow>
          <View className="gap-app-small">
            <Text accessibilityRole="header" className="text-app-title font-bold text-app-text">{text.screenTitle}</Text>
            <Text className="text-sm text-app-secondary">{text.subtitle}</Text>
          </View>
          </TutorialTarget>
          <TutorialTarget id="meeting-import">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={text.addOrImport}
            accessibilityState={{ disabled: model.online.busy }}
            disabled={model.online.busy}
            onPress={() => setActionsOpen(true)}
            className="min-h-app-touch min-w-app-touch items-center justify-center rounded-app-button border border-app-divider bg-app-surface active:opacity-75 disabled:opacity-50"
          >
            <AppIcon name="plus" color={palette.brand} size={spacing.large} />
          </Pressable>
          </TutorialTarget>
        </View>

        <TutorialTarget id="meeting-types">
        <View accessibilityRole="tablist" className="flex-row gap-app-small">
          {types.map(type => {
            const selected = model.meetingType === type;
            return (
              <Pressable
                key={type}
                accessibilityRole="tab"
                accessibilityState={{ selected }}
                onPress={() => model.selectType(type)}
                className={'min-h-app-touch flex-1 gap-app-small rounded-app-card border p-app-medium active:opacity-75 ' + (selected ? 'border-app-focus bg-app-selection' : 'border-app-divider bg-app-surface')}
              >
                <View className="flex-row items-center justify-between gap-app-small">
                  <AppIcon name={type === 'midweek' ? 'book' : 'microphone'} color={selected ? palette.onSelection : palette.secondary} size={22} />
                  {selected ? <AppIcon name="check" color={palette.onSelection} size={18} /> : null}
                </View>
                <View className="gap-1">
                  <Text className={'text-app-body font-bold ' + (selected ? 'text-app-onSelection' : 'text-app-text')}>{text.types[type]}</Text>
                  <Text className="text-xs text-app-secondary">{text.typeDescriptions[type]}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>

        </TutorialTarget>

        <TutorialTarget id="meeting-week">
        <MeetingWeekPicker
          week={model.week} canPrevious={model.canPrevious} canNext={model.canNext}
          previousWeek={model.previousWeek} nextWeek={model.nextWeek}
          selectDate={model.selectDate}
        />
        </TutorialTarget>

        {model.online.busy ? <AppButton label={importText.cancelDownload} onPress={model.online.cancel} /> : null}
        {model.online.message ? <Text accessibilityLiveRegion="polite" className="text-sm text-app-secondary">{model.online.message}</Text> : null}
        {model.online.error ? <Text accessibilityRole="alert" className="text-app-body text-app-danger">{model.online.error}</Text> : null}

        {model.state.status === 'loading' ? (
          <View className="gap-app-small">
            <ActivityIndicator color={palette.brand} />
            <Text accessibilityLiveRegion="polite" className="text-app-body text-app-secondary">{text.loading}</Text>
          </View>
        ) : model.state.status === 'error' ? (
          <AppCard>
            <Text accessibilityRole="alert" className="text-app-body text-app-danger">{model.state.message}</Text>
            <AppButton label={text.retry} onPress={model.reload} />
          </AppCard>
        ) : !saved ? (
          <TutorialTarget id="meeting-local">
              <View className="gap-app-medium rounded-app-card border border-app-divider bg-app-surface p-app-medium">
                <View className="flex-row flex-wrap items-center justify-between gap-app-small">
                  <Text accessibilityRole="header" className="text-sm font-semibold text-app-text">{text.storedLocally}</Text>
                  <Text className="text-xs font-bold text-app-onSelection">{text.tutorialPreview}</Text>
                </View>
                <Text accessibilityLiveRegion="polite" className="text-sm text-app-secondary">{text.empty}</Text>
                <Text className="text-sm text-app-secondary">{text.tutorialPreviewHint}</Text>
                <View accessible={false} importantForAccessibility="no-hide-descendants" pointerEvents="none" className="gap-app-medium">
                  <View className="gap-app-small rounded-app-button bg-app-selection p-app-medium">
                    <View className="h-3 w-20 rounded-full bg-app-border" />
                    <View className="h-4 w-3/4 rounded-full bg-app-border" />
                    <View className="h-3 w-1/2 rounded-full bg-app-divider" />
                  </View>
                  {[1, 2, 3].map(index => (
                    <View key={index} className="flex-row items-center gap-app-small py-app-small">
                      <View className="h-8 w-8 rounded-app-button bg-app-selection" />
                      <View className="flex-1 gap-app-small">
                        <View className="h-3 w-3/4 rounded-full bg-app-divider" />
                        <View className="h-2 w-1/3 rounded-full bg-app-divider" />
                      </View>
                    </View>
                  ))}
                </View>
                <AppButton label={importText.importProgram} disabled={model.online.busy} onPress={() => setActionsOpen(true)} />
              </View>

          </TutorialTarget>
        ) : (
          <>
            <View className="gap-app-small">
              <TutorialTarget id="meeting-local">
              <View className="flex-row flex-wrap items-center justify-between gap-app-small">
                <Text className="flex-shrink text-sm text-app-secondary">{text.storedLocally}</Text>
                <View className="rounded-full px-app-medium py-app-small" style={{ backgroundColor: palette.selection }}>
                  <Text className="text-xs font-semibold text-app-onSelection">{text.programsCount(matches.length)}</Text>
                </View>
              </View>
              </TutorialTarget>
              {choices.length > 1 ? <View className="flex-row flex-wrap gap-app-small">
                {choices.map(({ meeting, label }) => {
                  const selected = meeting.id === saved.id;
                  return (
                    <Pressable
                      key={meeting.id}
                      accessibilityRole="button"
                      accessibilityLabel={label + '. ' + text.date(meeting.meetingDate) + '. ' + meeting.title}
                      accessibilityState={{ selected }}
                      onPress={() => model.selectMeeting(meeting.id)}
                      className={'min-h-app-touch items-center justify-center rounded-app-card border border-app-border px-app-medium py-app-small active:opacity-75 ' + (selected ? 'bg-app-brand' : 'bg-app-surface')}
                      style={{ flexBasis: '28%', flexGrow: 1 }}
                    >
                      <Text className={'text-center text-app-body font-bold ' + (selected ? 'text-app-onBrand' : 'text-app-secondary')}>{label}</Text>
                    </Pressable>
                  );
                })}
              </View> : null}
            </View>
            <View className="gap-app-small rounded-app-card bg-app-selection p-app-medium">
              <Text accessibilityRole="header" className="text-xl font-bold text-app-text">{saved.draft.title}</Text>
              <Text className="text-sm text-app-onSelection">{selectedSource}</Text>
              {preview?.ok !== false ? (
                <Text className="text-sm tabular-nums text-app-secondary">{text.timedSummary(timedParts.length, seconds)}</Text>
              ) : null}
            </View>
            <CoVisitControls
              enabled={visitEnabled}
              toggle={() => setVisit(current => ({ ...current, enabled: !current.enabled }))}
              songNumber={visit.songNumber}
              onSongNumberChange={value => setVisit(current => ({ ...current, songNumber: value }))}
              error={preview?.ok === false ? preview.error.message : undefined}
            />
            {preview?.ok !== false ? (
              <MeetingAgenda
                key={meetingKey + ':' + visitEnabled}
                sections={sections}
                editingActions={visitEnabled ? undefined : {
                  save: (section, part, value) => model.changePart(saved, section, part, value),
                  remove: (section, part) => model.changePart(saved, section, part, null),
                }}
                visitPartId={preview?.value.visitPartId}
              />
            ) : null}
            {!visitEnabled && !canOpenTimer ? <Text className="text-sm text-app-secondary">{text.noTimedParts}</Text> : null}
          </>
        )}
      </AppScreen>

      {saved ? (
        <View className="w-full max-w-app-content self-center px-app-large py-app-small">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={timerLabel}
            accessibilityState={{ disabled: !canOpenTimer }}
            disabled={!canOpenTimer}
            onPress={() => preview?.ok
              ? model.openTimer(saved.id, { coVisit: visitOptions, previewRevision: saved.revision })
              : model.openTimer(saved.id)}
            className="min-h-app-touch flex-row items-center justify-center gap-app-small rounded-app-button bg-app-brand px-app-medium py-app-small active:opacity-75 disabled:opacity-50"
          >
            <AppIcon name="play" color={palette.onBrand} size={spacing.medium} />
            <Text className="flex-shrink text-center text-app-body font-bold text-app-onBrand">{timerLabel}</Text>
          </Pressable>
        </View>
      ) : null}
      {actionsOpen ? (
        <MeetingActionsDialog key={saved?.id ?? model.meetingType} model={model} meeting={saved} close={() => setActionsOpen(false)} />
      ) : null}
    </SafeAreaView>
  );
}
