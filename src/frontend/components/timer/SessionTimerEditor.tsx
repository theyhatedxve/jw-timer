import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Platform, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { TimedPart } from '../../../backend/domain/timer/timerProgram';
import { MAX_TIMER_DURATION_MS } from '../../../backend/domain/timer/timer';
import { MEETING_LIMITS } from '../../../backend/domain/meetings/meetingValidation';
import { timerEn as text } from '../../../constants/strings/timerEn';
import { spacing } from '../../../constants/theme';
import AppButton from '../common/AppButton';
import AppInput from '../common/AppInput';

export default function SessionTimerEditor({ part, onSave, onCancel, durationOnly = false }: {
  readonly part: TimedPart;
  readonly durationOnly?: boolean;
  readonly onSave: (title: string, durationMs: number) => boolean;
  readonly onCancel: () => void;
}) {
  const [title, setTitle] = useState(part.title);
  const [minutes, setMinutes] = useState(String(Math.floor(part.durationMs / 60_000)));
  const [seconds, setSeconds] = useState(String(Math.floor(part.durationMs / 1000) % 60));
  const [error, setError] = useState('');

  function save() {
    const total = (Number(minutes) * 60 + Number(seconds)) * 1000;
    if (!title.trim() || title.trim().length > MEETING_LIMITS.titleLength ||
        !/^\d{1,4}$/.test(minutes) || !/^\d{1,2}$/.test(seconds) ||
        Number(seconds) > 59 || total < 1000 || total > MAX_TIMER_DURATION_MS) {
      setError(text.editInvalid);
      return;
    }
    if (!onSave(title.trim(), total)) setError(text.editFailed);
  }

  return (
    <Modal transparent animationType="fade" onRequestClose={onCancel} supportedOrientations={['portrait', 'landscape']}>
      <SafeAreaView className="flex-1 bg-black/60">
        <KeyboardAvoidingView className="flex-1" behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: spacing.large }}>
            <View accessibilityViewIsModal className="w-full max-w-app-content self-center gap-app-medium rounded-app-card border border-app-border bg-app-surface p-app-large">
              <Text accessibilityRole="header" className="text-app-title font-bold text-app-text">{durationOnly ? text.editDuration : text.editTimer}</Text>
              <Text className="text-sm text-app-secondary">{text.editSessionNote}</Text>
              {durationOnly ? <Text className="text-app-body font-semibold text-app-text">{part.title}</Text> : <View className="gap-app-small">
                <Text className="text-app-body text-app-text">{text.timerTitle}</Text>
                <AppInput accessibilityLabel={text.timerTitle} value={title} onChangeText={setTitle}
                  maxLength={MEETING_LIMITS.titleLength} />
              </View>}
              <View className="flex-row gap-app-small">
                <View className="flex-1 gap-app-small">
                  <Text className="text-app-body text-app-text">{text.minutes}</Text>
                  <AppInput accessibilityLabel={text.minutes} value={minutes} onChangeText={setMinutes}
                    keyboardType="number-pad" maxLength={4} />
                </View>
                <View className="flex-1 gap-app-small">
                  <Text className="text-app-body text-app-text">{text.seconds}</Text>
                  <AppInput accessibilityLabel={text.seconds} value={seconds} onChangeText={setSeconds}
                    keyboardType="number-pad" maxLength={2} />
                </View>
              </View>
              {error ? <Text accessibilityRole="alert" accessibilityLiveRegion="polite" className="text-app-body text-app-danger">{error}</Text> : null}
              <AppButton label={text.saveTimer} onPress={save} />
              <AppButton label={text.cancel} variant="secondary" onPress={onCancel} />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}
