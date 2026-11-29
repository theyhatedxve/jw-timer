import { Pressable, Text, View } from 'react-native';

import { timerEn as text } from '../../../constants/strings/timerEn';

import { useAppTheme } from '../../context/AppearanceContext';
import type { TimerAgendaRow } from '../../hooks/useTimerAgenda';
import AppIcon from '../common/AppIcon';

export default function TimerAgendaCard({
  row,
  disabled,
  onMenu,
}: {
  readonly row: TimerAgendaRow;
  readonly disabled: boolean;
  readonly onMenu: (index: number) => void;
}) {
  const { palette } = useAppTheme();

  return (
    <View className="gap-app-small pb-app-medium">
      {row.startsSection ? (
        <Text accessibilityRole="header" className="text-sm font-semibold text-app-secondary">
          {row.sectionTitle}
        </Text>
      ) : null}

      <View
        className="gap-app-small rounded-app-card border p-app-medium"
        style={{
          backgroundColor: row.current
            ? palette.selection
            : palette.surface,
          borderColor: row.current ? palette.brand : palette.divider,
        }}
      >
        <View className="flex-row items-start gap-app-small">
          <View accessible={false} className="min-w-8 items-center rounded-app-button bg-app-selection p-1">
            <Text className="text-xs font-bold text-app-onSelection">{String(row.index + 1).padStart(2, '0')}</Text>
          </View>
          <Text className="flex-1 text-app-body font-semibold text-app-text">{row.title}</Text>
        </View>

        {row.current ? (
          <Text className="text-sm font-semibold text-app-onSelection">
            {text.selectedPart}
          </Text>
        ) : null}

        <View className="flex-row flex-wrap items-center gap-app-small">
          <View className="min-w-app-stat flex-1">
            <Text className="text-app-body text-app-secondary">
              {text.duration}
            </Text>
            <Text className="text-app-body text-app-text">
              {row.durationLabel}
            </Text>
          </View>

          <View className="min-w-app-stat flex-1">
            <Text className="text-app-body text-app-secondary">
              {text.timer}
            </Text>
            <Text
              accessibilityLiveRegion="none"
              className="text-app-body text-app-text"
            >
              {row.timerLabel}
            </Text>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${text.partMenu}: ${row.title}`}
            accessibilityState={{ disabled }}
            disabled={disabled}
            onPress={() => onMenu(row.index)}
            className="min-h-app-touch min-w-app-touch items-center justify-center rounded-app-button active:opacity-75 disabled:opacity-50"
          >
            <AppIcon name="list" color={palette.onSelection} size={20} />
          </Pressable>
        </View>
      </View>
    </View>
  );
}
