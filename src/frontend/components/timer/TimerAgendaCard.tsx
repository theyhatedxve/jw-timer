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
    <View className="gap-2 pb-1.5">
      {row.startsSection ? (
        <Text
          accessibilityRole="header"
          className="px-1 pt-4 text-sm font-bold text-app-text"
        >
          {row.sectionTitle}
        </Text>
      ) : null}

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${text.partMenu}: ${row.title}. ${text.duration}: ${row.durationLabel}`}
        accessibilityState={{ selected: row.current, disabled }}
        disabled={disabled}
        onPress={() => onMenu(row.index)}
        className={
          'min-h-app-touch flex-row items-center gap-3 rounded-app-card border px-app-medium py-3.5 active:opacity-75 ' +
          (row.current
            ? 'border-app-focus bg-app-selection'
            : 'border-app-divider bg-app-surface')
        }
      >
        <View className="flex-1 gap-0.5">
          <Text
            className={
              'text-app-body font-semibold ' +
              (row.current ? 'text-app-onSelection' : 'text-app-text')
            }
          >
            {row.title}
          </Text>
          {row.current ? (
            <Text accessibilityLiveRegion="none" className="text-xs font-semibold tabular-nums text-app-onSelection">
              {text.selectedPart} · {row.timerLabel}
            </Text>
          ) : null}
        </View>

        <Text
          className={
            'text-sm font-semibold tabular-nums ' +
            (row.current ? 'text-app-onSelection' : 'text-app-secondary')
          }
        >
          {row.durationLabel}
        </Text>

        {row.current ? (
          <AppIcon name="check" color={palette.onSelection} size={18} />
        ) : (
          <AppIcon name="chevronRight" color={disabled ? palette.disabled : palette.secondary} size={18} />
        )}
      </Pressable>
    </View>
  );
}
