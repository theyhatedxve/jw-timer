import { useState } from 'react';
import { Text, View } from 'react-native';

import { meetingProgramsEn as text } from '../../../constants/strings/meetingProgramsEn';
import AppButton from '../common/AppButton';
import { MeetingField } from './MeetingControls';

export default function AddMeetingTimer({
  save,
  close,
}: {
  readonly save: (title: string, minutes: string) => string | null;
  readonly close: () => void;
}) {
  const [title, setTitle] = useState('');
  const [minutes, setMinutes] = useState('');
  const [error, setError] = useState('');
  const heading = text.addTimer.replace(/^\+\s*/, '');

  return (
    <View className="gap-5">
      <View className="gap-1">
        <Text accessibilityRole="header" className="text-xl font-bold text-app-text">
          {heading}
        </Text>
        <Text className="text-sm text-app-secondary">
          {text.addTimerDescription}
        </Text>
      </View>

      <View className="gap-3.5">
        <MeetingField label={text.timerName} value={title} onChangeText={setTitle} />
        <MeetingField
          label={text.timerMinutes}
          value={minutes}
          onChangeText={setMinutes}
          keyboardType="number-pad"
        />
        {error ? (
          <Text accessibilityRole="alert" className="text-sm font-medium text-app-danger">
            {error}
          </Text>
        ) : null}
      </View>

      <View className="gap-2.5 pt-1">
        <AppButton
          label={text.saveTimer}
          onPress={() => {
            const message = save(title, minutes);
            if (message) setError(message);
            else close();
          }}
        />
        <AppButton label={text.cancel} variant="secondary" onPress={close} />
      </View>
    </View>
  );
}
