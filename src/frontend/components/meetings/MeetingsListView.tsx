import { useState } from 'react';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { buildCoVisitProgram } from '../../../backend/domain/meetings/coVisitProgram';
import { meetingProgramsEn as text } from '../../../constants/strings/meetingProgramsEn';
import { workbookImportEn as importText } from '../../../constants/strings/workbookImportEn';
import { spacing } from '../../../constants/theme';
import { useAppTheme } from '../../context/AppearanceContext';
import type { useMeetings } from '../../hooks/useMeetings';
import AppButton from '../common/AppButton';
import AppCard from '../common/AppCard';
import AppIcon from '../common/AppIcon';
import AppScreen from '../common/AppScreen';
import TutorialTarget from '../onboarding/TutorialTarget';
import CoVisitControls from './CoVisitControls';
import MeetingActionsDialog from './MeetingActionsDialog';
import MeetingAgenda from './MeetingAgenda';
import MeetingWeekPicker from './MeetingWeekPicker';

type Props = ReturnType<typeof useMeetings>;
const types = ['midweek', 'weekend'] as const;

export default function MeetingsListView(model: Props) {
  const { palette } = useAppTheme();
  const [actionsOpen, setActionsOpen] = useState(false);
  const saved = model.state.status === 'ready' ? model.state.meeting : null;
  const matches = model.state.status === 'ready' ? model.state.matches : [];
  const meetingKey = saved ? `${saved.id}:${saved.revision}` : null;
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
    const label = text.programSources[source] + (sources[source] > 1 ? ` ${sources[source]}` : '');
    return { meeting, label };
  });
  const selectedSource = choices.find(choice => choice.meeting.id === saved?.id)?.label;

  return (
    <SafeAreaView edges={['top']} className="flex-1 bg-app-canvas">
      <AppScreen>
        <View className="flex-row items-center gap-app-medium pb-1">
          <TutorialTarget id="meetings-overview" grow>
            <View className="gap-0.5">
              <Text accessibilityRole="header" className="text-app-title font-bold leading-9 text-app-text">
                {text.screenTitle}
              </Text>
              <Text numberOfLines={1} className="text-sm text-app-secondary">
                {text.subtitle}
              </Text>
            </View>
          </TutorialTarget>
          <TutorialTarget id="meeting-import">
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={text.addOrImport}
              accessibilityState={{ disabled: model.online.busy }}
              disabled={model.online.busy}
              onPress={() => setActionsOpen(true)}
              className="min-h-app-touch min-w-app-touch items-center justify-center rounded-full bg-app-selection active:opacity-75 disabled:opacity-50"
            >
              <AppIcon name="plus" color={palette.onSelection} size={22} />
            </Pressable>
          </TutorialTarget>
        </View>

        <View className="gap-3">
          <TutorialTarget id="meeting-types">
            <View
              accessibilityRole="tablist"
              className="flex-row rounded-app-card border border-app-divider bg-app-raised p-1"
            >
              {types.map(type => {
                const selected = model.meetingType === type;
                return (
                  <Pressable
                    key={type}
                    accessibilityRole="tab"
                    accessibilityState={{ selected }}
                    onPress={() => model.selectType(type)}
                    className={
                      'min-h-app-touch flex-1 flex-row items-center justify-center gap-2 rounded-app-button px-3 py-2 active:opacity-75 ' +
                      (selected ? 'border border-app-divider bg-app-surface' : '')
                    }
                  >
                    <AppIcon
                      name={type === 'midweek' ? 'book' : 'microphone'}
                      color={selected ? palette.onSelection : palette.secondary}
                      size={18}
                    />
                    <Text
                      numberOfLines={1}
                      className={
                        'text-app-body font-semibold ' +
                        (selected ? 'text-app-onSelection' : 'text-app-secondary')
                      }
                    >
                      {text.types[type]}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </TutorialTarget>

          <TutorialTarget id="meeting-week">
            <MeetingWeekPicker
              week={model.week}
              canPrevious={model.canPrevious}
              canNext={model.canNext}
              previousWeek={model.previousWeek}
              nextWeek={model.nextWeek}
              selectDate={model.selectDate}
            />
          </TutorialTarget>
        </View>

        {model.online.busy ? <AppButton label={importText.cancelDownload} onPress={model.online.cancel} /> : null}
        {model.online.message ? <Text accessibilityLiveRegion="polite" className="text-sm text-app-secondary">{model.online.message}</Text> : null}
        {model.online.error ? <Text accessibilityRole="alert" className="text-app-body text-app-danger">{model.online.error}</Text> : null}

        {model.state.status === 'loading' ? (
          <AppCard>
            <ActivityIndicator color={palette.brand} />
            <Text accessibilityLiveRegion="polite" className="text-app-body text-app-secondary">{text.loading}</Text>
          </AppCard>
        ) : model.state.status === 'error' ? (
          <AppCard>
            <Text accessibilityRole="alert" className="text-app-body text-app-danger">{model.state.message}</Text>
            <AppButton label={text.retry} onPress={model.reload} />
          </AppCard>
        ) : !saved ? (
          <TutorialTarget id="meeting-local">
            <View className="gap-app-medium rounded-app-card border border-app-divider bg-app-surface p-app-medium">
              <View className="gap-1">
                <Text accessibilityRole="header" className="text-app-body font-bold text-app-text">
                  {text.empty}
                </Text>
                <Text className="text-sm text-app-secondary">{text.tutorialPreviewHint}</Text>
              </View>
              <AppButton
                label={importText.importProgram}
                disabled={model.online.busy}
                onPress={() => setActionsOpen(true)}
              />
            </View>
          </TutorialTarget>
        ) : (
          <View className="gap-6">
            <View className="gap-3">
              <TutorialTarget id="meeting-local">
                <View className="gap-2.5 rounded-app-card bg-app-selection p-app-medium">
                  <Text accessibilityRole="header" className="text-xl font-bold leading-7 text-app-text">
                    {saved.draft.title}
                  </Text>
                  <View className="flex-row flex-wrap items-center gap-x-3 gap-y-1.5">
                    {selectedSource ? (
                      <View className="rounded-full bg-app-surface px-2.5 py-0.5">
                        <Text className="text-xs font-bold text-app-onSelection">{selectedSource}</Text>
                      </View>
                    ) : null}
                    {preview?.ok !== false ? (
                      <View className="flex-row items-center gap-1.5">
                        <AppIcon name="clock" color={palette.onSelection} size={14} />
                        <Text className="text-sm font-medium tabular-nums text-app-onSelection">
                          {text.timedSummary(timedParts.length, seconds)}
                        </Text>
                      </View>
                    ) : null}
                  </View>
                </View>
              </TutorialTarget>

              {choices.length > 1 ? (
                <View className="flex-row flex-wrap gap-2">
                  {choices.map(({ meeting, label }) => {
                    const selected = meeting.id === saved.id;
                    return (
                      <Pressable
                        key={meeting.id}
                        accessibilityRole="button"
                        accessibilityLabel={`${label}. ${text.date(meeting.meetingDate)}. ${meeting.title}`}
                        accessibilityState={{ selected }}
                        onPress={() => model.selectMeeting(meeting.id)}
                        className={
                          'min-h-app-touch flex-1 items-center justify-center rounded-app-button border px-3 py-2 active:opacity-75 ' +
                          (selected ? 'border-app-brand bg-app-brand' : 'border-app-divider bg-app-surface')
                        }
                        style={{ flexBasis: '28%' }}
                      >
                        <Text className={'text-center text-sm font-bold ' + (selected ? 'text-app-onBrand' : 'text-app-secondary')}>
                          {label}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              ) : null}

              <CoVisitControls
                enabled={visitEnabled}
                toggle={() => setVisit(current => ({ ...current, enabled: !current.enabled }))}
                songNumber={visit.songNumber}
                onSongNumberChange={value => setVisit(current => ({ ...current, songNumber: value }))}
                error={preview?.ok === false ? preview.error.message : undefined}
              />
            </View>

            {preview?.ok !== false ? (
              <MeetingAgenda
                key={`${meetingKey}:${visitEnabled}`}
                sections={sections}
                editingActions={visitEnabled ? undefined : {
                  save: (section, part, value) => model.changePart(saved, section, part, value),
                  remove: (section, part) => model.changePart(saved, section, part, null),
                }}
                visitPartId={preview?.value.visitPartId}
              />
            ) : null}

            {!visitEnabled && !canOpenTimer ? (
              <Text className="text-sm text-app-secondary">{text.noTimedParts}</Text>
            ) : null}
          </View>
        )}
      </AppScreen>

      {saved ? (
        <View className="border-t border-app-divider bg-app-canvas">
          <View className="w-full max-w-app-content self-center px-app-large py-3">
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
              <Text className="flex-shrink text-center text-app-body font-bold text-app-onBrand">
                {timerLabel}
              </Text>
            </Pressable>
          </View>
        </View>
      ) : null}

      {actionsOpen ? (
        <MeetingActionsDialog
          key={saved?.id ?? model.meetingType}
          model={model}
          meeting={saved}
          close={() => setActionsOpen(false)}
        />
      ) : null}
    </SafeAreaView>
  );
}
