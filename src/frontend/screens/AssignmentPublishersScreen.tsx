import { useCallback, useMemo, useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';

import { assignmentService } from '../../backend/services/assignmentService';
import {
  PUBLISHER_STANDINGS,
  publisherStandingLabel,
  type AssignmentPublisher,
  type PublisherStanding,
} from '../../backend/domain/assignments/assignments';
import { assignmentsEn as text } from '../../constants/strings/assignmentsEn';
import { homeTheme } from '../../constants/homeTheme';
import { spacing } from '../../constants/theme';
import { useAppTheme } from '../context/AppearanceContext';
import AppScreen from '../components/common/AppScreen';
import AppButton from '../components/common/AppButton';
import AppIcon from '../components/common/AppIcon';
import AppInput from '../components/common/AppInput';

function initialsFor(displayName: string): string {
  const words = displayName.trim().split(/\s+/).filter(Boolean);
  const first = words[0];
  if (!first) return '?';
  const last = words[words.length - 1];
  if (words.length === 1 || !last) return first.slice(0, 2).toUpperCase();
  return ((first[0] ?? '') + (last[0] ?? '')).toUpperCase() || '?';
}

export default function AssignmentPublishersScreen() {
  const [publishers, setPublishers] = useState<AssignmentPublisher[]>([]);
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<AssignmentPublisher | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [name, setName] = useState('');
  const [standing, setStanding] = useState<PublisherStanding | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editorError, setEditorError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const { palette, resolved } = useAppTheme();
  const heroColors = homeTheme[resolved];

  const load = useCallback(() => {
    try {
      setPublishers(assignmentService.listPublishers());
      setLoaded(true);
      setError(null);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : text.error);
    }
  }, []);
  useFocusEffect(load);

  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    const list = normalized
      ? publishers.filter(person => person.displayName.toLocaleLowerCase().includes(normalized))
      : publishers;
    return {
      active: list.filter(person => person.isActive),
      inactive: list.filter(person => !person.isActive),
    };
  }, [publishers, query]);

  const activeCount = useMemo(
    () => publishers.filter(person => person.isActive).length,
    [publishers],
  );
  const inactiveCount = publishers.length - activeCount;

  function closeEditor() {
    const close = () => {
      setEditorOpen(false);
      setName('');
      setStanding(null);
      setEditing(null);
      setEditorError(null);
    };
    if (name === (editing?.displayName ?? '') && standing === (editing?.standing ?? null)) {
      close();
      return;
    }
    Alert.alert(text.discardPublisherTitle, text.discardPublisherMessage, [
      { text: text.keepEditing, style: 'cancel' },
      { text: text.discard, style: 'destructive', onPress: close },
    ]);
  }

  function openEditor(publisher: AssignmentPublisher | null) {
    setEditing(publisher);
    setName(publisher?.displayName ?? '');
    setStanding(publisher?.standing ?? null);
    setEditorError(null);
    setNotice(null);
    setEditorOpen(true);
  }

  function save() {
    try {
      assignmentService.savePublisher({
        ...(editing ? { id: editing.id, revision: editing.revision } : {}),
        displayName: name,
        isActive: editing?.isActive ?? true,
        standing,
      });
      setEditorOpen(false);
      setEditing(null);
      setName('');
      setStanding(null);
      load();
      setNotice(text.publisherSaved);
    } catch (failure) {
      setEditorError(failure instanceof Error ? failure.message : text.error);
    }
  }

  function reloadPublisher() {
    if (!editing) return;
    Alert.alert(text.discardPublisherTitle, text.discardPublisherMessage, [
      { text: text.keepEditing, style: 'cancel' },
      {
        text: text.reloadPublisher,
        style: 'destructive',
        onPress: () => {
          try {
            const latest = assignmentService.listPublishers().find(publisher => publisher.id === editing.id);
            if (!latest) {
              setEditorError(text.publisherMissing);
              return;
            }
            setEditing(latest);
            setName(latest.displayName);
            setStanding(latest.standing ?? null);
            setEditorError(null);
          } catch (failure) {
            setEditorError(failure instanceof Error ? failure.message : text.error);
          }
        },
      },
    ]);
  }

  function setActive(publisher: AssignmentPublisher) {
    const apply = () => {
      try {
        assignmentService.savePublisher({ ...publisher, isActive: !publisher.isActive });
        load();
        setNotice(text.publisherSaved);
      } catch (failure) {
        setError(failure instanceof Error ? failure.message : text.error);
        setNotice(null);
      }
    };
    if (publisher.isActive) {
      Alert.alert(text.deactivateTitle, text.deactivateMessage, [
        { text: text.cancel, style: 'cancel' },
        { text: text.deactivate, style: 'destructive', onPress: apply },
      ]);
    } else {
      apply();
    }
  }

  function renderPublisherRow(publisher: AssignmentPublisher, index: number) {
    const active = publisher.isActive;
    const roleLabel = publisherStandingLabel(publisher.standing);
    const appointed = publisher.standing === 'elder' || publisher.standing === 'ministerial-servant';
    return (
      <View
        key={publisher.id}
        className={
          'min-h-app-touch flex-row items-center gap-app-medium px-app-medium py-3 ' +
          (index > 0 ? 'border-t border-app-divider' : '')
        }
      >
        <View
          className="h-10 w-10 items-center justify-center rounded-app-button"
          style={{ backgroundColor: active ? palette.selection : palette.raised }}
        >
          <Text
            className="text-xs font-bold"
            style={{ color: active ? palette.onSelection : palette.secondary }}
          >
            {initialsFor(publisher.displayName)}
          </Text>
        </View>

        <View className="flex-1 gap-0.5">
          <Text
            className={
              'text-app-body ' +
              (active ? 'font-bold text-app-text' : 'font-semibold text-app-secondary')
            }
          >
            {publisher.displayName}
          </Text>
          {roleLabel ? (
            <Text
              className="text-xs font-semibold"
              style={{ color: active && appointed ? palette.brand : palette.secondary }}
            >
              {roleLabel}
            </Text>
          ) : null}
          {!active ? (
            <Text className="text-xs text-app-secondary">{text.inactive}</Text>
          ) : null}
        </View>

        <View className="flex-row items-center gap-1">
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${text.rename} ${publisher.displayName}`}
            onPress={() => openEditor(publisher)}
            className="min-h-app-touch min-w-app-touch items-center justify-center rounded-app-button active:opacity-75"
          >
            <AppIcon name="edit" color={palette.brand} size={19} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${active ? text.deactivate : text.reactivate} ${publisher.displayName}`}
            onPress={() => setActive(publisher)}
            className={
              'min-h-app-touch items-center justify-center rounded-app-button px-3 active:opacity-75 ' +
              (active ? 'bg-app-raised border border-app-divider' : 'bg-app-selection')
            }
          >
            <Text
              className="text-xs font-bold"
              style={{ color: active ? palette.secondary : palette.onSelection }}
            >
              {active ? text.deactivate : text.reactivate}
            </Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <>
      <AppScreen>
        <View
          className="gap-app-medium p-app-large"
          style={{
            backgroundColor: heroColors.hero,
            borderColor: heroColors.badge,
            borderWidth: 1,
            borderRadius: homeTheme.heroRadius,
          }}
        >
          <View className="flex-row flex-wrap gap-app-small">
            <View
              className="min-w-app-stat flex-1 gap-0.5 rounded-app-button px-3.5 py-3"
              style={{ backgroundColor: heroColors.badge }}
            >
              <Text className="text-xs font-bold uppercase tracking-wide" style={{ color: heroColors.accent }}>
                {text.available}
              </Text>
              <Text className="text-2xl font-extrabold tabular-nums" style={{ color: heroColors.heroText }}>
                {activeCount}
              </Text>
            </View>
            <View
              className="min-w-app-stat flex-1 gap-0.5 rounded-app-button px-3.5 py-3"
              style={{ backgroundColor: heroColors.badge }}
            >
              <Text className="text-xs font-bold uppercase tracking-wide" style={{ color: heroColors.detail }}>
                {inactiveCount > 0 ? text.inactive.split(' · ')[0] : text.publishers}
              </Text>
              <Text className="text-2xl font-extrabold tabular-nums" style={{ color: heroColors.heroText }}>
                {inactiveCount > 0 ? inactiveCount : publishers.length}
              </Text>
            </View>
          </View>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={text.addPublisher}
            onPress={() => openEditor(null)}
            className="min-h-app-touch flex-row items-center justify-center gap-app-small rounded-app-button px-app-medium py-3 active:opacity-75"
            style={{ backgroundColor: palette.brand }}
          >
            <AppIcon name="plus" color={palette.onBrand} size={20} />
            <Text className="text-app-body font-bold" style={{ color: palette.onBrand }}>
              {text.addPublisher}
            </Text>
          </Pressable>
        </View>

        {error ? (
          <View className="gap-app-small rounded-app-card border border-app-border bg-app-surface p-app-medium">
            <Text accessibilityRole="alert" className="text-app-body font-semibold text-app-danger">
              {error}
            </Text>
            <AppButton label={text.retry} variant="secondary" onPress={load} />
          </View>
        ) : null}

        {notice ? (
          <View className="flex-row items-center gap-app-small rounded-app-button bg-app-selection px-app-medium py-3">
            <AppIcon name="check" color={palette.onSelection} size={18} />
            <Text accessibilityLiveRegion="polite" className="flex-1 text-sm font-semibold text-app-onSelection">
              {notice}
            </Text>
          </View>
        ) : null}

        {publishers.length > 0 ? (
          <AppInput
            accessibilityLabel={text.search}
            placeholder={text.search}
            value={query}
            onChangeText={setQuery}
            autoCorrect={false}
          />
        ) : null}

        {loaded && publishers.length === 0 ? (
          <View className="items-center gap-app-small rounded-app-card border border-app-divider bg-app-surface p-app-large">
            <View className="h-12 w-12 items-center justify-center rounded-app-button bg-app-selection">
              <AppIcon name="profile" color={palette.onSelection} size={22} />
            </View>
            <Text className="text-center text-sm text-app-secondary">{text.noPublisherRecords}</Text>
          </View>
        ) : null}

        {loaded && publishers.length > 0 && filtered.active.length === 0 && filtered.inactive.length === 0 ? (
          <View className="rounded-app-card border border-app-divider bg-app-surface p-app-medium">
            <Text className="text-sm text-app-secondary">{text.noMatches}</Text>
          </View>
        ) : null}

        {filtered.active.length > 0 ? (
          <View className="gap-app-small">
            <Text
              accessibilityRole="header"
              className="px-1 text-xs font-bold uppercase tracking-wide text-app-secondary"
            >
              {`${text.available} · ${filtered.active.length}`}
            </Text>
            <View className="overflow-hidden rounded-app-card border border-app-divider bg-app-surface">
              {filtered.active.map((publisher, index) => renderPublisherRow(publisher, index))}
            </View>
          </View>
        ) : null}

        {filtered.inactive.length > 0 ? (
          <View className="gap-app-small">
            <Text
              accessibilityRole="header"
              className="px-1 text-xs font-bold uppercase tracking-wide text-app-secondary"
            >
              {`${text.inactive.split(' · ')[0]} · ${filtered.inactive.length}`}
            </Text>
            <View className="overflow-hidden rounded-app-card border border-app-divider bg-app-surface">
              {filtered.inactive.map((publisher, index) => renderPublisherRow(publisher, index))}
            </View>
          </View>
        ) : null}
      </AppScreen>

      {editorOpen ? (
        <Modal
          visible
          transparent
          animationType="fade"
          supportedOrientations={['portrait', 'landscape']}
          onRequestClose={closeEditor}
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
                    className="flex-row items-center gap-app-medium px-app-large py-app-medium"
                    style={{ backgroundColor: heroColors.hero, borderBottomWidth: 1, borderBottomColor: heroColors.badge }}
                  >
                    <View
                      className="h-12 w-12 items-center justify-center rounded-app-button"
                      style={{ backgroundColor: heroColors.badge }}
                    >
                      {name.trim() ? (
                        <Text className="text-base font-extrabold" style={{ color: heroColors.accent }}>
                          {initialsFor(name)}
                        </Text>
                      ) : (
                        <AppIcon name="profile" color={heroColors.accent} size={22} />
                      )}
                    </View>
                    <View className="flex-1 gap-0.5">
                      <Text accessibilityRole="header" className="text-xl font-extrabold" style={{ color: heroColors.heroText }}>
                        {editing ? text.editPublisher : text.addPublisher}
                      </Text>
                      <Text numberOfLines={1} className="text-xs font-medium" style={{ color: heroColors.detail }}>
                        {name.trim()
                          ? (publisherStandingLabel(standing) ? `${name.trim()} · ${publisherStandingLabel(standing)}` : name.trim())
                          : text.namePlaceholder}
                      </Text>
                    </View>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={text.cancel}
                      onPress={closeEditor}
                      className="min-h-app-touch min-w-app-touch items-center justify-center rounded-app-button active:opacity-75"
                    >
                      <AppIcon name="close" color={heroColors.detail} size={20} />
                    </Pressable>
                  </View>

                  <View className="gap-app-medium p-app-large">
                    <View className="gap-app-small">
                      <View className="flex-row items-center justify-between gap-app-small">
                        <Text className="text-sm font-bold text-app-text">{text.name}</Text>
                        <Text className="text-xs font-semibold tabular-nums text-app-secondary">
                          {name.trim().length}/100
                        </Text>
                      </View>
                      <AppInput
                        autoFocus
                        accessibilityLabel={text.name}
                        placeholder={text.namePlaceholder}
                        value={name}
                        onChangeText={setName}
                        maxLength={100}
                        autoCapitalize="words"
                        returnKeyType="done"
                        onSubmitEditing={save}
                      />
                    </View>

                    <View className="gap-app-small">
                      <Text className="text-sm font-bold text-app-text">{text.role}</Text>
                      <View
                        accessibilityRole="radiogroup"
                        accessibilityLabel={text.role}
                        className="flex-row flex-wrap gap-app-small"
                      >
                        {PUBLISHER_STANDINGS.map(option => {
                          const selected = standing === option.key;
                          return (
                            <Pressable
                              key={option.key}
                              accessibilityRole="radio"
                              accessibilityLabel={option.label}
                              accessibilityState={{ checked: selected }}
                              onPress={() => setStanding(selected ? null : option.key)}
                              className="min-h-app-touch flex-row items-center justify-center gap-1.5 rounded-app-button border px-3 py-2 active:opacity-75"
                              style={{
                                flexGrow: 1,
                                minWidth: 132,
                                backgroundColor: selected ? palette.selection : palette.canvas,
                                borderColor: selected ? palette.focus : palette.divider,
                              }}
                            >
                              {selected ? <AppIcon name="check" color={palette.onSelection} size={15} /> : null}
                              <Text
                                className="text-xs font-bold"
                                style={{ color: selected ? palette.onSelection : palette.text }}
                              >
                                {option.label}
                              </Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>

                    {editorError ? (
                      <Text accessibilityRole="alert" className="text-sm font-semibold text-app-danger">
                        {editorError}
                      </Text>
                    ) : null}

                    {editing && editorError ? (
                      <AppButton label={text.reloadPublisher} variant="secondary" onPress={reloadPublisher} />
                    ) : null}

                    <View className="flex-row flex-wrap gap-app-small pt-1">
                      <View className="min-w-app-stat flex-1">
                        <AppButton label={text.cancel} variant="secondary" onPress={closeEditor} />
                      </View>
                      <View className="min-w-app-stat flex-1">
                        <AppButton
                          label={editing ? text.savePublisher : text.addPublisher}
                          disabled={!name.trim()}
                          onPress={save}
                        />
                      </View>
                    </View>
                  </View>
                </View>
              </ScrollView>
            </KeyboardAvoidingView>
          </SafeAreaView>
        </Modal>
      ) : null}
    </>
  );
}
