import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { assignmentService } from '../../backend/services/assignmentService';
import type { TaskSlot } from '../../backend/domain/assignments/assignments';
import { assignmentsEn as text } from '../../constants/strings/assignmentsEn';
import { typography } from '../../constants/theme';
import { useAppTheme } from '../context/AppearanceContext';
import AppButton from './common/AppButton';
import AppInput from './common/AppInput';
import AppIcon from './common/AppIcon';

export default function AssignmentPublisherPicker({ slot, label, meetingType, meetingDate, draft, select, close }: {
  readonly slot: TaskSlot;
  readonly label: string;
  readonly meetingType: 'midweek' | 'weekend';
  readonly meetingDate: string;
  readonly draft: Record<TaskSlot, string | null>;
  readonly select: (id: string | null) => void;
  readonly close: () => void;
}) {
  const { palette } = useAppTheme();
  const [query, setQuery] = useState('');
  let error: string | null = null;
  let candidates: ReturnType<typeof assignmentService.getCandidates> = [];
  try { candidates = assignmentService.getCandidates(meetingType, meetingDate, slot); }
  catch (failure) { error = failure instanceof Error ? failure.message : text.error; }
  const alreadySelected = (id: string) => Object.entries(draft).some(([key, value]) => key !== slot && value === id);
  const ordered = candidates.filter(person => person.displayName.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase())).sort((a, b) => {
    const rank = (person: typeof a) => !person.eligible || alreadySelected(person.id) ? 2 : person.recommended ? 0 : 1;
    return rank(a) - rank(b) || a.displayName.localeCompare(b.displayName);
  });
  return (
    <Modal visible transparent animationType="fade" supportedOrientations={['portrait', 'landscape']} onRequestClose={close}>
      <SafeAreaView className="flex-1 justify-center p-app-medium" style={{ backgroundColor: palette.canvas + 'EE' }}>
        <KeyboardAvoidingView behavior="height" style={{ flex: 1, justifyContent: 'center', width: '100%' }}>
        <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
        <View accessibilityViewIsModal className="w-full max-w-app-content self-center gap-app-medium rounded-app-card border border-app-border bg-app-surface p-app-medium">
          <Text accessibilityRole="header" style={{ fontSize: typography.heading }} className="font-bold text-app-text">{label}</Text>
          <AppInput accessibilityLabel={text.search} placeholder={text.search} value={query} onChangeText={setQuery} autoCorrect={false} />
          {error ? <Text accessibilityRole="alert" className="text-app-body text-app-danger">{error}</Text> : null}
          <View>
            {ordered.map(person => {
              const duplicate = alreadySelected(person.id);
              const disabled = !person.eligible || duplicate;
              return <Pressable key={person.id} accessibilityRole="button" accessibilityState={{ disabled, selected: draft[slot] === person.id }}
                disabled={disabled} onPress={() => select(person.id)} className="min-h-app-touch gap-1 border-b border-app-divider py-app-medium active:opacity-75">
                <View className="flex-row items-center gap-app-small">
                  <Text className="flex-1 text-app-body font-bold text-app-text">{person.displayName}</Text>
                  {draft[slot] === person.id ? <AppIcon name="check" color={palette.brand} size={24} /> : null}
                </View>
                {draft[slot] === person.id ? <Text style={{ fontSize: typography.supporting }} className="text-app-secondary">{text.selected}</Text> : null}
                <Text style={{ fontSize: typography.supporting }} className="text-app-secondary">{duplicate ? text.assignedHere : disabled ? person.reason : person.recommended ? text.recommended : text.available}</Text>
                {disabled && person.nextEligibleDate && !duplicate ? <Text style={{ fontSize: typography.supporting }} className="text-app-secondary">{text.nextEligible(person.nextEligibleDate)}</Text> : null}
              </Pressable>;
            })}
            {!error && ordered.length === 0 ? <Text className="py-app-medium text-app-body text-app-secondary">{candidates.length ? text.noMatches : text.noPublishers}</Text> : null}
          </View>
          <AppButton label={text.clear} variant="secondary" onPress={() => select(null)} disabled={draft[slot] === null} />
          <AppButton label={text.cancel} variant="secondary" onPress={close} />
        </View>
        </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}
