import { useState } from 'react';
import { Keyboard, KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PROFILE_LIMITS } from '../../../backend/domain/profile/profile';
import { assignmentsEn } from '../../../constants/strings/assignmentsEn';
import { PROFILE_TEXT as text } from '../../../constants/strings/profileEn';
import { useAppTheme } from '../../context/AppearanceContext';
import type { useProfileForm } from '../../hooks/useProfileForm';
import { useProfileStyles } from '../../styles/profile/profileForm.styles';

import AppIcon, { type AppIconName } from '../common/AppIcon';
import AppInput from '../common/AppInput';
import { formatScheduleTime12Hour, scheduleLabel } from './MeetingScheduleFields';
import ProfileHeroCard from './ProfileHeroCard';
import ProfileScheduleSection from './ProfileScheduleSection';
import TimezonePicker from './TimezonePicker';

type Model = ReturnType<typeof useProfileForm>;

function ProfileAction({ label, icon, disabled, onPress, secondary = false }: {
  readonly label: string;
  readonly icon?: AppIconName;
  readonly disabled: boolean;
  readonly onPress: () => void;
  readonly secondary?: boolean;
}) {
  const styles = useProfileStyles();
  const { palette } = useAppTheme();
  const color = secondary ? palette.text : palette.onBrand;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className="active:opacity-75 disabled:opacity-50"
      style={[styles.action, secondary && { backgroundColor: palette.raised, borderColor: palette.border }]}
    >
      {icon ? <AppIcon name={icon} color={color} size={20} /> : null}
      <Text style={[styles.actionLabel, { color }]}>{label}</Text>
    </Pressable>
  );
}

export default function ProfileForm(model: Model) {
  const { draft, saving } = model;
  const { palette } = useAppTheme();
  const styles = useProfileStyles();
  const [timezoneOpen, setTimezoneOpen] = useState(false);
  const [nameFocused, setNameFocused] = useState(false);
  const fieldError = model.error === 'name' || model.error === 'timezone' || model.error === 'language';
  const showSaveLabel = !model.original || model.dirty || model.reviewing;

  function handleDone() {
    Keyboard.dismiss();
    if (model.reviewing) {
      model.confirmSave();
      return;
    }
    if (model.original && !model.dirty) {
      model.leave();
      return;
    }
    if (model.scheduleChanges.length > 0) {
      model.review();
      return;
    }
    model.confirmSave();
  }

  function handleBack() {
    Keyboard.dismiss();
    if (model.reviewing) model.setReviewing(false);
    else model.leave();
  }

  const scheduleSummary = (['midweek', 'weekend'] as const).map(type => {
    const entry = draft.meetingSchedule?.[type];
    return {
      type,
      day: entry ? (text.weekdays[entry.dayOfWeek - 1] ?? text.notSet) : text.notSet,
      time: entry?.startLocalTime ? formatScheduleTime12Hour(entry.startLocalTime) : '—',
      configured: Boolean(entry),
    };
  });

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView style={styles.fill} behavior="height">
        <ScrollView contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.content}>
            <View style={styles.topBar}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={model.reviewing ? text.edit : text.back}
                accessibilityState={{ disabled: saving }}
                disabled={saving}
                onPress={handleBack}
                className="active:opacity-75 disabled:opacity-50"
                style={styles.back}
              >
                <AppIcon name="arrowLeft" color={palette.text} size={22} />
              </Pressable>
              <Text accessibilityRole="header" style={styles.navigationTitle}>
                {model.reviewing ? text.reviewTitle : text.title}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={showSaveLabel ? text.save : text.done}
                accessibilityState={{ disabled: saving }}
                disabled={saving}
                onPress={handleDone}
                style={[styles.donePill, !showSaveLabel && { backgroundColor: palette.selection }]}
                className="active:opacity-75 disabled:opacity-50"
              >
                <AppIcon name="check" color={showSaveLabel ? palette.onBrand : palette.onSelection} size={16} />
                <Text style={[styles.donePillText, !showSaveLabel && { color: palette.onSelection }]}>
                  {saving ? text.saving : showSaveLabel ? text.save : text.done}
                </Text>
              </Pressable>
            </View>

            <ProfileHeroCard name={draft.name} languageLabel={model.languageLabel} timezone={draft.timezone} scheduleSummary={scheduleSummary} />

            <View style={styles.form}>
              {!model.reviewing && model.openAssignments ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={assignmentsEn.title}
                  accessibilityState={{ disabled: saving }}
                  disabled={saving}
                  onPress={model.openAssignments}
                  style={styles.banner}
                  className="active:opacity-75 disabled:opacity-50"
                >
                  <View style={styles.bannerIcon}>
                    <AppIcon name="assignments" color={palette.onSelection} size={18} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.bannerTitle}>{assignmentsEn.title}</Text>
                    <Text style={styles.footnote}>{assignmentsEn.profileHint}</Text>
                  </View>
                  <AppIcon name="chevronRight" color={palette.secondary} size={18} />
                </Pressable>
              ) : null}

              {model.error && (model.reviewing || !fieldError) ? (
                <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>
                  {model.errorMessage}
                </Text>
              ) : null}

              {model.reviewing ? (
                <>
                  <View style={styles.noticeCard}>
                    <Text style={styles.noticeText}>{text.scheduleReviewHint}</Text>
                    {model.scheduleChanges.map(type => (
                      <Text key={type} style={styles.noticeText}>
                        {text.scheduleChange(
                          text[type],
                          scheduleLabel(model.original?.meetingSchedule?.[type]),
                          model.original?.timezone ?? draft.timezone,
                          scheduleLabel(draft.meetingSchedule?.[type]),
                          draft.timezone,
                        )}
                      </Text>
                    ))}
                  </View>
                  <View style={styles.actions}>
                    <ProfileAction
                      label={saving ? text.saving : text.saveSchedules}
                      icon="check"
                      disabled={saving}
                      onPress={model.confirmSave}
                    />
                    <ProfileAction
                      label={text.keepEditing}
                      icon="arrowLeft"
                      disabled={saving}
                      onPress={() => model.setReviewing(false)}
                      secondary
                    />
                  </View>
                </>
              ) : (
                <>
                  <ProfileScheduleSection
                    model={model}
                    timezoneOpen={timezoneOpen}
                    openTimezone={() => setTimezoneOpen(true)}
                  />

                  <View style={styles.group}>
                    <Text accessibilityRole="header" style={styles.groupLabel}>{text.details}</Text>
                    <View style={styles.section}>
                      <View style={styles.rowBlock}>
                        <Text style={styles.label}>{text.name}</Text>
                        <View
                          style={[
                            styles.inputRow,
                            (nameFocused || model.error === 'name') && {
                              borderColor: model.error === 'name' ? palette.danger : palette.brand,
                            },
                          ]}
                        >
                          <AppIcon name="home" color={palette.brand} size={18} />
                          <AppInput
                            accessibilityLabel={text.name}
                            value={draft.name}
                            placeholder={text.namePlaceholder}
                            onChangeText={name => model.setDraft(current => ({ ...current, name }))}
                            onFocus={() => setNameFocused(true)}
                            onBlur={() => setNameFocused(false)}
                            maxLength={PROFILE_LIMITS.name}
                            autoCapitalize="words"
                            editable={!saving}
                            returnKeyType="done"
                            style={styles.input}
                          />
                        </View>
                        {model.error === 'name' ? (
                          <Text accessibilityRole="alert" style={styles.error}>{text.errors.name}</Text>
                        ) : null}
                      </View>

                      <View style={[styles.rowBlock, styles.rowDivider]}>
                        <Text style={styles.label}>{text.meetingLanguage}</Text>
                        <View accessibilityRole="radiogroup" accessibilityLabel={text.meetingLanguage} style={styles.segmented}>
                          {(['war', 'en'] as const).map(language => {
                            const selected = draft.programLanguage === language;
                            const color = selected ? palette.onSelection : palette.secondary;
                            return (
                              <Pressable
                                key={language}
                                accessibilityRole="radio"
                                accessibilityLabel={language === 'war' ? text.waray : text.english}
                                accessibilityState={{ checked: selected, disabled: saving }}
                                disabled={saving}
                                onPress={() => model.setDraft(current => ({ ...current, programLanguage: language }))}
                                className="active:opacity-75 disabled:opacity-50"
                                style={[styles.segment, selected && { backgroundColor: palette.surface, borderColor: palette.divider }]}
                              >
                                {selected ? <AppIcon name="check" color={color} size={15} /> : null}
                                <Text style={[styles.segmentText, { color }]}>
                                  {language === 'war' ? text.waray : text.english}
                                </Text>
                              </Pressable>
                            );
                          })}
                        </View>
                        {model.error === 'language' ? (
                          <Text accessibilityRole="alert" style={styles.error}>{text.errors.language}</Text>
                        ) : null}
                        <Text style={styles.footnote}>{text.interfaceLanguage}</Text>
                      </View>
                    </View>
                  </View>

                  {!model.original ? (
                    <View style={styles.actions}>
                      <ProfileAction
                        label={saving ? text.saving : text.save}
                        icon="check"
                        disabled={saving}
                        onPress={handleDone}
                      />
                    </View>
                  ) : null}
                </>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
      {timezoneOpen ? (
        <TimezonePicker
          value={draft.timezone}
          select={timezone => model.setDraft(current => ({ ...current, timezone }))}
          close={() => setTimezoneOpen(false)}
        />
      ) : null}
    </SafeAreaView>
  );
}
