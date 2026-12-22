import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { meetingProgramsEn as text } from '../../../constants/strings/meetingProgramsEn';
import { useAppTheme } from '../../context/AppearanceContext';
import AppIcon from '../common/AppIcon';
import MeetingDateDialog from './MeetingDateDialog';

interface Props {
  readonly week: string | null;
  readonly canPrevious: boolean;
  readonly canNext: boolean;
  readonly previousWeek: () => void;
  readonly nextWeek: () => void;
  readonly selectDate: (date: string) => boolean;
}

export default function MeetingWeekPicker(model: Props) {
  const [dateDialog, setDateDialog] = useState(false);
  const { palette } = useAppTheme();

  return (
    <>
      <View className="flex-row items-center rounded-app-card border border-app-divider bg-app-surface p-1">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={text.previous}
          accessibilityState={{ disabled: !model.canPrevious }}
          disabled={!model.canPrevious}
          onPress={model.previousWeek}
          className="min-h-app-touch min-w-app-touch items-center justify-center rounded-app-button active:bg-app-raised disabled:opacity-40"
        >
          <AppIcon name="chevronLeft" color={palette.text} size={20} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={text.chooseDate}
          accessibilityHint={model.week ? text.calendarWeek(model.week) : undefined}
          onPress={() => setDateDialog(true)}
          className="min-h-app-touch flex-1 flex-row items-center justify-center gap-2 rounded-app-button px-2 active:bg-app-raised"
        >
          <AppIcon name="meetings" color={palette.onSelection} size={18} />
          <Text
            numberOfLines={1}
            accessibilityLiveRegion="polite"
            className="flex-shrink text-app-body font-semibold tabular-nums text-app-text"
          >
            {model.week ? text.calendarWeek(model.week) : text.chooseDate}
          </Text>
          <AppIcon name="chevronDown" color={palette.secondary} size={16} />
        </Pressable>

        <Pressable
          accessibilityRole="button"
          accessibilityLabel={text.next}
          accessibilityState={{ disabled: !model.canNext }}
          disabled={!model.canNext}
          onPress={model.nextWeek}
          className="min-h-app-touch min-w-app-touch items-center justify-center rounded-app-button active:bg-app-raised disabled:opacity-40"
        >
          <AppIcon name="chevronRight" color={palette.text} size={20} />
        </Pressable>
      </View>

      {dateDialog ? (
        <MeetingDateDialog
          initialDate={model.week ?? ''}
          selectDate={model.selectDate}
          close={() => setDateDialog(false)}
        />
      ) : null}
    </>
  );
}
