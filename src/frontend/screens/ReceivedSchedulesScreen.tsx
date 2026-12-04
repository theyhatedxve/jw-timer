import { Pressable, Text, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';

import { receivedSchedulesEn as text } from '../../constants/strings/receivedSchedulesEn';
import { assignmentsEn } from '../../constants/strings/assignmentsEn';
import { homeTheme } from '../../constants/homeTheme';
import AppScreen from '../components/common/AppScreen';
import AppButton from '../components/common/AppButton';
import AppIcon from '../components/common/AppIcon';
import ReceivedScheduleContent, { receivedScheduleDate } from '../components/ReceivedScheduleContent';
import { useReceivedSchedules } from '../hooks/useReceivedSchedules';
import { useAppTheme } from '../context/AppearanceContext';

export default function ReceivedSchedulesScreen() {
  const model = useReceivedSchedules();
  const navigation = useNavigation();
  const { palette, resolved } = useAppTheme();
  const heroColors = homeTheme[resolved];

  return (
    <AppScreen>
      {model.preview ? (
        <>
          <Text accessibilityRole="header" className="text-xl font-extrabold text-app-text">
            {model.preview.kind === 'replace' ? text.reviewReplace : text.reviewNew}
          </Text>

          {model.preview.kind === 'replace' && model.preview.current ? (
            <View className="gap-app-small">
              <Text accessibilityRole="header" className="px-1 text-xs font-bold uppercase tracking-wide text-app-secondary">
                {text.current}
              </Text>
              <ReceivedScheduleContent schedule={model.preview.current.schedule} />
            </View>
          ) : null}

          <View className="gap-app-small">
            <Text accessibilityRole="header" className="px-1 text-xs font-bold uppercase tracking-wide text-app-secondary">
              {text.incoming}
            </Text>
            <ReceivedScheduleContent schedule={model.preview.incoming} />
          </View>

          <Text className="px-1 text-xs text-app-secondary">{text.sourceNote}</Text>

          {model.error ? (
            <View className="gap-1 rounded-app-card border border-app-border bg-app-surface p-app-medium">
              <Text accessibilityRole="alert" className="text-sm font-semibold text-app-danger">
                {model.error}
              </Text>
              <Text className="text-xs text-app-secondary">{text.reviewFailureHint}</Text>
            </View>
          ) : null}

          <View className="flex-row flex-wrap gap-app-small">
            <View className="min-w-app-stat flex-1">
              <AppButton label={text.cancel} disabled={model.busy} variant="secondary" onPress={model.cancel} />
            </View>
            <View className="min-w-app-stat flex-1">
              <AppButton
                label={model.preview.kind === 'replace' ? text.replace : text.import}
                disabled={model.busy}
                onPress={model.confirm}
              />
            </View>
          </View>
        </>
      ) : (
        <>
          <View
            className="gap-app-medium p-app-large"
            style={{
              backgroundColor: heroColors.hero,
              borderColor: heroColors.badge,
              borderWidth: 1,
              borderRadius: homeTheme.heroRadius,
            }}
          >
            <View className="flex-row flex-wrap items-center justify-between gap-app-small">
              <View
                className="h-11 w-11 items-center justify-center rounded-app-button"
                style={{ backgroundColor: heroColors.badge }}
              >
                <AppIcon name="document" color={heroColors.accent} size={22} />
              </View>
              <View className="rounded-full px-3 py-1" style={{ backgroundColor: heroColors.badge }}>
                <Text className="text-xs font-bold tabular-nums" style={{ color: heroColors.accent }}>
                  {model.schedules.length} · {text.viewOnly}
                </Text>
              </View>
            </View>

            <View className="gap-1">
              <Text accessibilityRole="header" className="text-2xl font-extrabold" style={{ color: heroColors.heroText }}>
                {text.title}
              </Text>
              <Text className="text-sm font-medium" style={{ color: heroColors.detail }}>
                {text.description}
              </Text>
            </View>

            <AppButton
              label={model.busy ? text.importing : text.importFile}
              onPress={model.importFile}
              disabled={model.busy}
            />
          </View>

          {model.notice ? (
            <View className="flex-row items-center gap-app-small rounded-app-button bg-app-selection px-app-medium py-3">
              <AppIcon name="check" color={palette.onSelection} size={18} />
              <Text accessibilityLiveRegion="polite" className="flex-1 text-sm font-semibold text-app-onSelection">
                {model.notice}
              </Text>
            </View>
          ) : null}

          {model.error ? (
            <View className="gap-app-small rounded-app-card border border-app-border bg-app-surface p-app-medium">
              <Text accessibilityRole="alert" className="text-sm font-semibold text-app-danger">
                {model.error}
              </Text>
              <AppButton label={text.retry} onPress={model.load} disabled={model.busy} variant="secondary" />
            </View>
          ) : null}

          {!model.loaded && !model.error ? (
            <Text accessibilityLiveRegion="polite" className="text-sm text-app-secondary">
              {text.loading}
            </Text>
          ) : null}

          {model.loaded && model.schedules.length === 0 ? (
            <View className="items-center gap-app-small rounded-app-card border border-app-divider bg-app-surface p-app-large">
              <View className="h-12 w-12 items-center justify-center rounded-app-button bg-app-selection">
                <AppIcon name="meetings" color={palette.onSelection} size={22} />
              </View>
              <Text className="text-center text-sm text-app-secondary">{text.empty}</Text>
            </View>
          ) : null}

          {model.schedules.length > 0 ? (
            <View className="overflow-hidden rounded-app-card border border-app-divider bg-app-surface">
              {model.schedules.map((record, index) => {
                const instant = new Date(record.schedule.meetingDate + 'T12:00:00Z');
                const monthShort = new Intl.DateTimeFormat('en', { month: 'short', timeZone: 'UTC' }).format(instant).toUpperCase();
                const dayNumber = new Intl.DateTimeFormat('en', { day: 'numeric', timeZone: 'UTC' }).format(instant);
                return (
                  <Pressable
                    key={record.schedule.scheduleId}
                    accessibilityRole="button"
                    disabled={model.busy}
                    accessibilityState={{ disabled: model.busy }}
                    onPress={() => navigation.navigate('ReceivedScheduleDetail', { scheduleId: record.schedule.scheduleId })}
                    className={
                      'min-h-app-touch flex-row items-center gap-app-medium px-app-medium py-3.5 active:opacity-75 disabled:opacity-50 ' +
                      (index > 0 ? 'border-t border-app-divider' : '')
                    }
                  >
                    <View className="h-12 w-12 items-center justify-center rounded-app-button bg-app-selection">
                      <Text className="text-xs font-bold tracking-wider text-app-onSelection">{monthShort}</Text>
                      <Text className="text-base font-extrabold leading-5 tabular-nums text-app-text">{dayNumber}</Text>
                    </View>
                    <View className="flex-1 gap-0.5">
                      <Text className="text-app-body font-bold text-app-text">
                        {record.schedule.congregationName}
                      </Text>
                      <Text className="text-xs font-semibold text-app-brand">
                        {assignmentsEn[record.schedule.meetingType]} · {receivedScheduleDate(record.schedule.meetingDate)}
                      </Text>
                      <Text className="text-xs text-app-secondary">
                        {text.revision(record.schedule.revision)} · {text.viewOnly}
                      </Text>
                    </View>
                    <AppIcon name="chevronRight" size={18} color={palette.secondary} />
                  </Pressable>
                );
              })}
            </View>
          ) : null}
        </>
      )}
    </AppScreen>
  );
}
