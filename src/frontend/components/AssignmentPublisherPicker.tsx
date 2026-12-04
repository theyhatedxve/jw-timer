import { useState } from 'react';
import { KeyboardAvoidingView, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { assignmentService } from '../../backend/services/assignmentService';
import {
  SLOT_ALLOWED_STANDINGS,
  publisherStandingLabel,
  type TaskSlot,
} from '../../backend/domain/assignments/assignments';
import { assignmentsEn as text } from '../../constants/strings/assignmentsEn';
import { homeTheme } from '../../constants/homeTheme';
import { spacing } from '../../constants/theme';
import { useAppTheme } from '../context/AppearanceContext';
import AppButton from './common/AppButton';
import AppInput from './common/AppInput';
import AppIcon from './common/AppIcon';

export default function AssignmentPublisherPicker({
  slot,
  label,
  meetingType,
  meetingDate,
  draft,
  select,
  close,
}: {
  readonly slot: TaskSlot;
  readonly label: string;
  readonly meetingType: 'midweek' | 'weekend';
  readonly meetingDate: string;
  readonly draft: Record<TaskSlot, string | null>;
  readonly select: (id: string | null) => void;
  readonly close: () => void;
}) {
  const { palette, resolved } = useAppTheme();
  const heroColors = homeTheme[resolved];
  const [query, setQuery] = useState('');

  let error: string | null = null;
  let candidates: ReturnType<typeof assignmentService.getCandidates> = [];
  try {
    candidates = assignmentService.getCandidates(meetingType, meetingDate, slot);
  } catch (failure) {
    error = failure instanceof Error ? failure.message : text.error;
  }

  const alreadySelected = (id: string) =>
    Object.entries(draft).some(([key, value]) => key !== slot && value === id);

  const ordered = candidates
    .filter(person =>
      person.displayName.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
    )
    .sort((a, b) => {
      const rank = (person: typeof a) =>
        !person.eligible || alreadySelected(person.id) ? 2 : person.recommended ? 0 : 1;
      return rank(a) - rank(b) || a.displayName.localeCompare(b.displayName);
    });

  const allowedRoles = SLOT_ALLOWED_STANDINGS[slot];

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      supportedOrientations={['portrait', 'landscape']}
      onRequestClose={close}
    >
      <SafeAreaView className="flex-1 bg-black/60">
        <KeyboardAvoidingView behavior="height" style={{ flex: 1 }}>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={{ flexGrow: 1, justifyContent: 'center', padding: spacing.large }}
          >
            <View
              accessibilityViewIsModal
              className="w-full max-w-app-content self-center overflow-hidden rounded-app-card border border-app-border bg-app-surface"
            >
              <View
                className="gap-app-small px-app-large py-app-medium"
                style={{ backgroundColor: heroColors.hero, borderBottomWidth: 1, borderBottomColor: heroColors.badge }}
              >
                <View className="flex-row items-center gap-app-small">
                  <View
                    className="h-10 w-10 items-center justify-center rounded-app-button"
                    style={{ backgroundColor: heroColors.badge }}
                  >
                    <AppIcon name="assignments" color={heroColors.accent} size={20} />
                  </View>
                  <View className="flex-1 gap-0.5">
                    <Text className="text-xs font-semibold" style={{ color: heroColors.detail }}>
                      {text.selectPublisher}
                    </Text>
                    <Text accessibilityRole="header" className="text-xl font-extrabold" style={{ color: heroColors.heroText }}>
                      {label}
                    </Text>
                  </View>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={text.cancel}
                    onPress={close}
                    className="min-h-app-touch min-w-app-touch items-center justify-center rounded-app-button active:opacity-75"
                  >
                    <AppIcon name="close" color={heroColors.detail} size={20} />
                  </Pressable>
                </View>

                <View className="flex-row flex-wrap gap-1.5">
                  {allowedRoles.map(role => (
                    <View
                      key={role}
                      className="rounded-full px-2.5 py-0.5"
                      style={{ backgroundColor: heroColors.badge }}
                    >
                      <Text className="text-xs font-bold" style={{ color: heroColors.accent }}>
                        {publisherStandingLabel(role)}
                      </Text>
                    </View>
                  ))}
                </View>
              </View>

              <View className="gap-app-medium p-app-large">
                <AppInput
                  accessibilityLabel={text.search}
                  placeholder={text.search}
                  value={query}
                  onChangeText={setQuery}
                  autoCorrect={false}
                />

                {error ? (
                  <Text accessibilityRole="alert" className="text-sm font-semibold text-app-danger">
                    {error}
                  </Text>
                ) : null}

                <View className="overflow-hidden rounded-app-button border border-app-divider bg-app-canvas">
                  {ordered.map((person, index) => {
                    const duplicate = alreadySelected(person.id);
                    const disabled = !person.eligible || duplicate;
                    const selected = draft[slot] === person.id;
                    const roleLabel = publisherStandingLabel(person.standing);
                    const statusText = duplicate
                      ? text.assignedHere
                      : disabled
                        ? person.reason
                        : person.recommended
                          ? text.recommended
                          : text.available;

                    return (
                      <Pressable
                        key={person.id}
                        accessibilityRole="button"
                        accessibilityState={{ disabled, selected }}
                        disabled={disabled}
                        onPress={() => select(person.id)}
                        className={
                          'min-h-app-touch gap-1 px-app-medium py-3 active:opacity-75 disabled:opacity-50 ' +
                          (index > 0 ? 'border-t border-app-divider ' : '') +
                          (selected ? 'bg-app-selection' : 'bg-app-surface')
                        }
                      >
                        <View className="flex-row items-center gap-app-small">
                          <Text
                            className="flex-1 text-app-body font-bold"
                            style={{ color: selected ? palette.onSelection : palette.text }}
                          >
                            {person.displayName}
                          </Text>
                          {selected ? (
                            <AppIcon name="check" color={palette.onSelection} size={20} />
                          ) : roleLabel ? (
                            <View
                              className="rounded-full px-2.5 py-0.5"
                              style={{ backgroundColor: disabled ? palette.raised : palette.selection }}
                            >
                              <Text
                                className="text-xs font-bold"
                                style={{ color: disabled ? palette.secondary : palette.onSelection }}
                              >
                                {roleLabel}
                              </Text>
                            </View>
                          ) : null}
                        </View>

                        <Text className="text-xs text-app-secondary">
                          {selected ? `${text.selected} · ${statusText}` : statusText}
                        </Text>

                        {disabled && person.nextEligibleDate && !duplicate ? (
                          <Text className="text-xs font-medium tabular-nums text-app-secondary">
                            {text.nextEligible(person.nextEligibleDate)}
                          </Text>
                        ) : null}
                      </Pressable>
                    );
                  })}

                  {!error && ordered.length === 0 ? (
                    <Text className="p-app-medium text-sm text-app-secondary">
                      {candidates.length ? text.noMatches : text.noPublishers}
                    </Text>
                  ) : null}
                </View>

                <View className="flex-row flex-wrap gap-app-small">
                  <View className="min-w-app-stat flex-1">
                    <AppButton
                      label={text.clear}
                      variant="secondary"
                      onPress={() => select(null)}
                      disabled={draft[slot] === null}
                    />
                  </View>
                  <View className="min-w-app-stat flex-1">
                    <AppButton label={text.cancel} variant="secondary" onPress={close} />
                  </View>
                </View>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal>
  );
}
