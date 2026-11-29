import { useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import { meetingProgramsEn as text } from '../../../constants/strings/meetingProgramsEn';
import MeetingDateDialog from './MeetingDateDialog';
import AppIcon from '../common/AppIcon';
import { useAppTheme } from '../../context/AppearanceContext';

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
      <View className="gap-app-small rounded-app-card border border-app-divider bg-app-surface p-app-medium">
        <Text className="text-sm font-semibold text-app-secondary">{text.meetingWeekTitle}</Text>
        <Pressable accessibilityRole="button" accessibilityLabel={text.chooseDate}
          accessibilityHint={model.week ? text.calendarWeek(model.week) : undefined}
          onPress={() => setDateDialog(true)}
          className="min-h-app-touch flex-row items-center gap-app-small rounded-app-button active:opacity-75">
          <AppIcon name="meetings" color={palette.onSelection} size={24} />
          <Text accessibilityLiveRegion="polite" className="flex-1 text-app-body font-bold text-app-text">
            {model.week ? text.calendarWeek(model.week) : text.chooseDate}
          </Text>
          <AppIcon name="chevronDown" color={palette.secondary} size={20} />
        </Pressable>
        <View className="flex-row flex-wrap gap-app-small">
          <Pressable accessibilityRole="button" accessibilityLabel={text.previous}
            accessibilityState={{ disabled: !model.canPrevious }} disabled={!model.canPrevious}
            onPress={model.previousWeek}
            className="min-h-app-touch min-w-app-stat flex-1 flex-row items-center justify-center gap-app-small rounded-app-button bg-app-raised px-app-small py-app-small active:opacity-75 disabled:opacity-50">
            <AppIcon name="chevronLeft" color={palette.secondary} size={18} />
            <Text className="flex-shrink text-center text-sm font-semibold text-app-text">{text.previousWeekShort}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" accessibilityLabel={text.next}
            accessibilityState={{ disabled: !model.canNext }} disabled={!model.canNext}
            onPress={model.nextWeek}
            className="min-h-app-touch min-w-app-stat flex-1 flex-row items-center justify-center gap-app-small rounded-app-button bg-app-raised px-app-small py-app-small active:opacity-75 disabled:opacity-50">
            <Text className="flex-shrink text-center text-sm font-semibold text-app-text">{text.nextWeekShort}</Text>
            <AppIcon name="chevronRight" color={palette.secondary} size={18} />
          </Pressable>
        </View>
      </View>
      {dateDialog ? (
        <MeetingDateDialog initialDate={model.week ?? ''} selectDate={model.selectDate} close={() => setDateDialog(false)} />
      ) : null}
    </>
  );
}
