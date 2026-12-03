import { useCallback, useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { assignmentService } from '../../backend/services/assignmentService';
import type { AssignmentPublisher } from '../../backend/domain/assignments/assignments';
import { assignmentsEn as text } from '../../constants/strings/assignmentsEn';
import { typography } from '../../constants/theme';
import { useAppTheme } from '../context/AppearanceContext';
import AppScreen from '../components/common/AppScreen';
import AppButton from '../components/common/AppButton';
import AppInput from '../components/common/AppInput';

export default function AssignmentPublishersScreen() {
  const [publishers, setPublishers] = useState<AssignmentPublisher[]>([]);
  const [editing, setEditing] = useState<AssignmentPublisher | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [editorError, setEditorError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);
  const { palette } = useAppTheme();

  const load = useCallback(() => {
    try { setPublishers(assignmentService.listPublishers()); setLoaded(true); setError(null); }
    catch (failure) { setError(failure instanceof Error ? failure.message : text.error); }
  }, []);
  useFocusEffect(load);

  function closeEditor() {
    const close = () => { setEditorOpen(false); setName(''); setEditing(null); setEditorError(null); };
    if (name === (editing?.displayName ?? '')) { close(); return; }
    Alert.alert(text.discardPublisherTitle, text.discardPublisherMessage, [
      { text: text.keepEditing, style: 'cancel' },
      { text: text.discard, style: 'destructive', onPress: close },
    ]);
  }

  function openEditor(publisher: AssignmentPublisher | null) {
    setEditing(publisher);
    setName(publisher?.displayName ?? '');
    setEditorError(null);
    setNotice(null);
    setEditorOpen(true);
  }

  function save() {
    try {
      assignmentService.savePublisher({ ...(editing ? { id: editing.id, revision: editing.revision } : {}), displayName: name, isActive: editing?.isActive ?? true });
      setEditorOpen(false);
      setEditing(null);
      setName('');
      load();
      setNotice(text.publisherSaved);
    } catch (failure) { setEditorError(failure instanceof Error ? failure.message : text.error); }
  }

  function reloadPublisher() {
    if (!editing) return;
    Alert.alert(text.discardPublisherTitle, text.discardPublisherMessage, [
      { text: text.keepEditing, style: 'cancel' },
      { text: text.reloadPublisher, style: 'destructive', onPress: () => {
        try {
          const latest = assignmentService.listPublishers().find(publisher => publisher.id === editing.id);
          if (!latest) { setEditorError(text.publisherMissing); return; }
          setEditing(latest);
          setName(latest.displayName);
          setEditorError(null);
        } catch (failure) { setEditorError(failure instanceof Error ? failure.message : text.error); }
      } },
    ]);
  }

  function setActive(publisher: AssignmentPublisher) {
    const apply = () => {
      try {
        assignmentService.savePublisher({ ...publisher, isActive: !publisher.isActive });
        load();
        setNotice(text.publisherSaved);
      } catch (failure) { setError(failure instanceof Error ? failure.message : text.error); setNotice(null); }
    };
    if (publisher.isActive) Alert.alert(text.deactivateTitle, text.deactivateMessage, [
      { text: text.cancel, style: 'cancel' }, { text: text.deactivate, style: 'destructive', onPress: apply },
    ]);
    else apply();
  }

  return <>
    <AppScreen>
      <Text className="text-app-body text-app-secondary">{text.publisherHint}</Text>
      <AppButton label={text.addPublisher} onPress={() => openEditor(null)} />
      {error ? <><Text accessibilityRole="alert" className="text-app-body text-app-danger">{error}</Text><AppButton label={text.retry} variant="secondary" onPress={load} /></> : null}
      {notice ? <Text accessibilityLiveRegion="polite" className="text-app-body text-app-text">{notice}</Text> : null}
      {loaded && publishers.length === 0 ? <Text className="text-app-body text-app-secondary">{text.noPublisherRecords}</Text> : null}
      {publishers.map(publisher => <View key={publisher.id} className="gap-app-small border-t border-app-divider pt-app-medium">
        <Text className="text-app-body font-bold text-app-text">{publisher.displayName}</Text>
        {!publisher.isActive ? <Text style={{ fontSize: typography.supporting }} className="text-app-secondary">{text.inactive}</Text> : null}
        <View className="flex-row flex-wrap gap-app-small">
          <AppButton label={text.rename} variant="secondary" onPress={() => openEditor(publisher)} />
          <AppButton label={publisher.isActive ? text.deactivate : text.reactivate} variant="secondary" onPress={() => setActive(publisher)} />
        </View>
      </View>)}
    </AppScreen>
    {editorOpen ? <Modal visible transparent animationType="fade" supportedOrientations={['portrait', 'landscape']} onRequestClose={closeEditor}>
      <SafeAreaView className="flex-1 p-app-medium" style={{ backgroundColor: palette.canvas + 'EE' }}>
        <KeyboardAvoidingView behavior="height" style={{ flex: 1 }}>
          <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={{ flexGrow: 1, justifyContent: 'center' }}>
            <View accessibilityViewIsModal className="w-full max-w-app-content self-center gap-app-medium rounded-app-card border border-app-border bg-app-surface p-app-medium">
              <Text accessibilityRole="header" style={{ fontSize: typography.heading }} className="font-bold text-app-text">{editing ? text.editPublisher : text.addPublisher}</Text>
              <Text style={{ fontSize: typography.supporting }} className="font-bold text-app-text">{text.name}</Text>
              <AppInput autoFocus accessibilityLabel={text.name} placeholder={text.namePlaceholder} value={name} onChangeText={setName} maxLength={100}
                autoCapitalize="words" returnKeyType="done" onSubmitEditing={save} />
              {editorError ? <Text accessibilityRole="alert" className="text-app-body text-app-danger">{editorError}</Text> : null}
              {editing && editorError ? <AppButton label={text.reloadPublisher} variant="secondary" onPress={reloadPublisher} /> : null}
              <AppButton label={editing ? text.savePublisher : text.addPublisher} disabled={!name.trim()} onPress={save} />
              <AppButton label={text.cancel} variant="secondary" onPress={closeEditor} />
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Modal> : null}
  </>;
}
