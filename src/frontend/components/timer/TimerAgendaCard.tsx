import { Pressable, Text, View } from 'react-native';
import { timerEn as text } from '../../../constants/strings/timerEn';
import { useAppTheme } from '../../context/AppearanceContext';
import type { TimerAgendaRow } from '../../hooks/useTimerAgenda';
import AppIcon from '../common/AppIcon';

export default function TimerAgendaCard({ row, disabled, onMenu }: {
  readonly row: TimerAgendaRow;
  readonly disabled: boolean;
  readonly onMenu: (index: number) => void;
}) {
  const { palette } = useAppTheme();
  return (
    <View className="gap-app-small pb-app-small">
      {row.startsSection ? (
        <Text accessibilityRole="header" className="pt-app-medium pb-app-small text-sm font-semibold text-app-secondary">{row.sectionTitle}</Text>
      ) : null}
      <Pressable accessibilityRole="button" accessibilityLabel={text.partMenu + ': ' + row.title + '. ' + text.duration + ': ' + row.durationLabel}
        accessibilityState={{ selected: row.current, disabled }} disabled={disabled} onPress={() => onMenu(row.index)}
        className={'min-h-app-touch flex-row items-start gap-app-small rounded-app-button border p-app-medium active:opacity-75 ' +
          (row.current ? 'border-app-focus bg-app-selection' : 'border-app-divider bg-app-surface')}>
        <View accessible={false} className="min-w-8 items-center justify-center rounded-app-button bg-app-raised p-1">
          {row.current ? <AppIcon name="check" color={palette.onSelection} size={18} /> :
            <Text className="text-xs font-bold text-app-secondary">{String(row.index + 1).padStart(2, '0')}</Text>}
        </View>
        <View className="flex-1 gap-app-small">
          <Text className="text-app-body font-semibold text-app-text">{row.title}</Text>
          <View className="flex-row flex-wrap items-center gap-app-small">
            <Text className="text-sm tabular-nums text-app-secondary">{text.duration}: {row.durationLabel}</Text>
            {row.current ? <Text className="text-xs font-bold text-app-onSelection">{text.selectedPart}</Text> : null}
          </View>
          {row.current ? <Text accessibilityLiveRegion="none" className="text-app-body font-bold tabular-nums text-app-text">{row.timerLabel}</Text> : null}
        </View>
        <AppIcon name="chevronRight" color={disabled ? palette.disabled : palette.onSelection} size={18} />
      </Pressable>
    </View>
  );
}
