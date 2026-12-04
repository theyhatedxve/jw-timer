import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';
import { CommonActions, useNavigation, usePreventRemove, useRoute } from '@react-navigation/native';
import { PROFILE_TEXT } from '../../constants/strings/profileEn';
import { validateProfile, type ProfileDraft, type ProfileResult } from '../../backend/domain/profile/profile';
import { useLocalProfile } from './useLocalProfile';
import { meetingScheduleChanged } from '../../backend/domain/meetings/meetingSchedule';
import { profileErrorMessage } from '../utils/profileSchedulePresentation';

function deviceTimezone(): string {
  try { return Intl.DateTimeFormat().resolvedOptions().timeZone; }
  catch { return 'UTC'; }
}

export function useProfileForm() {
  const navigation = useNavigation();
  const route = useRoute();
  const { state, save } = useLocalProfile();
  const [original] = useState(state.status === 'ready' ? state.profile : null);
  const [initialDraft] = useState<ProfileDraft>(() => ({
    name: original?.name ?? '',
    timezone: original?.timezone ?? deviceTimezone(),
    programLanguage: original?.programLanguage ?? 'war',
    ...(original?.meetingSchedule === undefined ? {} : { meetingSchedule: original.meetingSchedule }),
  }));
  const [draft, setDraft] = useState<ProfileDraft>(initialDraft);
  const [reviewing, setReviewing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [completed, setCompleted] = useState(false);
  const [failure, setFailure] = useState<Extract<ProfileResult<never>, { readonly ok: false }> | null>(null);
  const scheduleChanges = (['midweek', 'weekend'] as const).filter(type => meetingScheduleChanged(draft, original, type));
  const savingRef = useRef(false);
  const dirty = draft.name !== initialDraft.name || draft.timezone !== initialDraft.timezone || draft.programLanguage !== initialDraft.programLanguage || JSON.stringify(draft.meetingSchedule ?? {}) !== JSON.stringify(initialDraft.meetingSchedule ?? {});

  usePreventRemove(dirty && !completed, ({ data }) => {
    Alert.alert(PROFILE_TEXT.discardTitle, PROFILE_TEXT.discardMessage, [
      { text: PROFILE_TEXT.keepEditing, style: 'cancel' },
      { text: PROFILE_TEXT.discard, style: 'destructive', onPress: () => navigation.dispatch(data.action) },
    ]);
  });

  const leave = useCallback(() => {
    if (navigation.canGoBack()) {
      navigation.goBack();
      return;
    }

    if (route.name === 'SetupProfile') {
      navigation.navigate('Onboarding');
      return;
    }

    navigation.dispatch(
      CommonActions.reset({
        index: 1,
        routes: [
          { name: 'Main' },
          { name: 'Settings' },
        ],
      }),
    );
  }, [navigation, route.name]);

  // Navigate only after the completed render has disabled removal prevention.
  useEffect(() => {
    if (completed && original) leave();
  }, [completed, original, leave]);

  function review() {
    const result = validateProfile(draft);
    if (!result.ok) { setFailure(result); return; }
    setDraft(result.value);
    setFailure(null);
    setReviewing(true);
  }

  function confirmSave() {
    if (savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    const result = save(draft, original?.revision ?? null);
    if (!result.ok) {
      savingRef.current = false;
      setSaving(false);
      setFailure(result);
      return;
    }
    setCompleted(true);
  }

  return {
    openAssignments: original && route.name === 'EditProfile' ? () => navigation.navigate('AssignedTasks') : undefined,
    openSettings: route.name === 'SetupProfile' ? undefined : () => navigation.navigate('Settings'),
    original, draft, setDraft, dirty, reviewing, setReviewing, saving, error: failure?.code ?? null, errorMessage: profileErrorMessage(failure, draft), scheduleChanges, review, confirmSave, leave,
    languageLabel: draft.programLanguage === 'war' ? PROFILE_TEXT.waray : PROFILE_TEXT.english,
  };
}
