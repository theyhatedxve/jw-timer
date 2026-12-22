import { Pressable, Text, View } from 'react-native';

import { meetingProgramsEn as text } from '../../../constants/strings/meetingProgramsEn';
import AppInput from '../common/AppInput';

interface Props {
  readonly enabled: boolean;
  readonly toggle: () => void;
  readonly songNumber: string;
  readonly onSongNumberChange: (value: string) => void;
  readonly error?: string;
}

export default function CoVisitControls({ enabled, toggle, songNumber, onSongNumberChange, error }: Props) {
  return (
    <View className="overflow-hidden rounded-app-card border border-app-divider bg-app-surface">
      <Pressable
        accessibilityRole="switch"
        accessibilityLabel={text.coVisit}
        accessibilityState={{ checked: enabled }}
        onPress={toggle}
        className="min-h-app-touch flex-row items-center gap-app-medium px-app-medium py-3 active:bg-app-raised"
      >
        <View className="flex-1 gap-0.5">
          <Text className="text-app-body font-semibold text-app-text">{text.coVisit}</Text>
          <Text className="text-xs text-app-secondary">
            {enabled ? text.coVisitOnHint : text.coVisitOffHint}
          </Text>
        </View>
        <View
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          className={
            'h-7 w-12 flex-row items-center rounded-full border px-1 ' +
            (enabled ? 'justify-end border-app-brand bg-app-brand' : 'border-app-secondary bg-app-canvas')
          }
        >
          <View className={'h-4 w-4 rounded-full ' + (enabled ? 'bg-app-onBrand' : 'bg-app-secondary')} />
        </View>
      </Pressable>

      {enabled ? (
        <View className="gap-app-small border-t border-app-divider px-app-medium py-3.5">
          <Text className="text-sm font-semibold text-app-text">{text.coVisitSong}</Text>
          <AppInput
            accessibilityLabel={text.coVisitSong}
            placeholder={text.coVisitOriginalSong}
            value={songNumber}
            onChangeText={onSongNumberChange}
            keyboardType="number-pad"
            autoCorrect={false}
          />
          {error ? (
            <Text accessibilityRole="alert" accessibilityLiveRegion="polite" className="text-sm text-app-danger">
              {error}
            </Text>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}
