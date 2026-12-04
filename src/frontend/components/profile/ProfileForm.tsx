import { useState, type ReactNode } from 'react';
import { Keyboard, KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PROFILE_TEXT as text } from '../../../constants/strings/profileEn';
import { assignmentsEn } from '../../../constants/strings/assignmentsEn';
import { homeTheme } from '../../../constants/homeTheme';
import { PROFILE_LIMITS } from '../../../backend/domain/profile/profile';
import type { useProfileForm } from '../../hooks/useProfileForm';
import { useAppTheme } from '../../context/AppearanceContext';
import { useProfileStyles } from '../../styles/profile/profileForm.styles';

import AppIcon, { type AppIconName } from '../common/AppIcon';
import AppInput from '../common/AppInput';
import TimezonePicker from './TimezonePicker';
import MeetingScheduleFields, { formatScheduleTime12Hour, scheduleLabel } from './MeetingScheduleFields';

type Model = ReturnType<typeof useProfileForm>;

function ProfileHelp({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { palette } = useAppTheme();
  const styles = useProfileStyles();
  return (
    <View style={[styles.rowBlock, styles.rowDivider]}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(value => !value)}
        className="min-h-app-touch flex-row items-center gap-app-small active:opacity-75"
      >
        <Text style={[styles.footnote, { flex: 1, fontWeight: '600' }]}>{title}</Text>
        <AppIcon name={open ? 'chevronUp' : 'chevronDown'} color={palette.secondary} size={18} />
      </Pressable>
      {open ? <Text style={styles.footnote}>{children}</Text> : null}
    </View>
  );
}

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
  const { palette, resolved } = useAppTheme();
  const heroColors = homeTheme[resolved];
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

  const scheduleTiles = (['midweek', 'weekend'] as const).map(type => {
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
                <AppIcon name="arrowLeft" color={palette.text} size={24} />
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
                style={styles.donePill}
                className="active:opacity-75 disabled:opacity-50"
              >
                <AppIcon name="check" color={palette.onBrand} size={18} />
                <Text style={styles.donePillText}>
                  {saving ? text.saving : text.done}
                </Text>
              </Pressable>
            </View>

            <View
              style={[
                styles.hero,
                { backgroundColor: heroColors.hero, borderColor: heroColors.badge },
              ]}
            >
              <View style={styles.heroIdentity}>
                <Text accessibilityRole="header" style={[styles.heroTitle, { color: heroColors.heroText }]}>
                  {draft.name.trim() || text.title}
                </Text>
                <View style={styles.heroMeta}>
                  <View style={styles.heroMetaItem}>
                    <AppIcon name="globe" color={heroColors.accent} size={14} />
                    <Text style={[styles.heroMetaText, { color: heroColors.detail }]}>
                      {model.languageLabel}
                    </Text>
                  </View>
                  <View style={styles.heroMetaItem}>
                    <AppIcon name="clock" color={heroColors.accent} size={14} />
                    <Text style={[styles.heroMetaText, { color: heroColors.detail }]}>
                      {draft.timezone}
                    </Text>
                  </View>
                </View>
              </View>

              <View style={styles.timeTiles}>
                {scheduleTiles.map(tile => (
                  <View
                    key={tile.type}
                    style={[styles.timeTile, { backgroundColor: heroColors.badge }]}
                  >
                    <Text style={[styles.timeTileKind, { color: heroColors.accent }]}>
                      {tile.type}
                    </Text>
                    <Text
                      style={[
                        styles.timeTileClock,
                        { color: tile.configured ? heroColors.heroText : heroColors.detail },
                      ]}
                    >
                      {tile.time}
                    </Text>
                    <Text
                      style={[
                        styles.timeTileDay,
                        { color: heroColors.detail },
                        !tile.configured && { fontWeight: '500' },
                      ]}
                    >
                      {tile.day}
                    </Text>
                  </View>
                ))}
              </View>
            </View>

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
                    <AppIcon name="assignments" color={palette.onSelection} size={20} />
                  </View>
                  <View style={{ flex: 1, gap: 2 }}>
                    <Text style={styles.bannerTitle}>{assignmentsEn.title}</Text>
                    <Text style={styles.footnote}>{assignmentsEn.profileHint}</Text>
                  </View>
                  <AppIcon name="chevronRight" color={palette.secondary} size={20} />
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
                  <View style={styles.group}>
                    <Text accessibilityRole="header" style={styles.groupLabel}>{text.scheduleTitle}</Text>
                    <View style={styles.section}>
                      <View style={styles.rowBlock}>
                        <Text style={styles.label}>{text.timezone}</Text>
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={text.timezone + ', ' + draft.timezone}
                          accessibilityHint={text.timezoneHint}
                          accessibilityState={{ expanded: timezoneOpen, disabled: saving }}
                          disabled={saving}
                          onPress={() => { Keyboard.dismiss(); setTimezoneOpen(true); }}
                          className="active:opacity-75 disabled:opacity-50"
                          style={[styles.inputRow, model.error === 'timezone' && { borderColor: palette.danger }]}
                        >
                          <AppIcon name="clock" color={palette.brand} size={18} />
                          <Text style={styles.value}>{draft.timezone}</Text>
                          <AppIcon name="chevronDown" color={palette.secondary} size={18} />
                        </Pressable>
                        {model.error === 'timezone' ? (
                          <Text accessibilityRole="alert" style={styles.error}>{text.errors.timezone}</Text>
                        ) : null}
                      </View>

                      {(['midweek', 'weekend'] as const).map(type => (
                        <View key={type} style={[styles.rowBlock, styles.rowDivider]}>
                          <MeetingScheduleFields
                            label={text[type]}
                            value={draft.meetingSchedule?.[type]}
                            disabled={saving}
                            onChange={value => model.setDraft(current => ({
                              ...current,
                              meetingSchedule: { ...current.meetingSchedule, [type]: value },
                            }))}
                          />
                        </View>
                      ))}

                      <ProfileHelp title={text.scheduleHelp}>{text.scheduleHint}</ProfileHelp>
                    </View>
                  </View>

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
                        <View
                          accessibilityRole="radiogroup"
                          accessibilityLabel={text.meetingLanguage}
                          style={styles.segmented}
                        >
                          {(['war', 'en'] as const).map(language => {
                            const selected = draft.programLanguage === language;
                            const color = selected ? palette.onSelection : palette.text;
                            return (
                              <Pressable
                                key={language}
                                accessibilityRole="radio"
                                accessibilityLabel={language === 'war' ? text.waray : text.english}
                                accessibilityState={{ checked: selected, disabled: saving }}
                                disabled={saving}
                                onPress={() => model.setDraft(current => ({ ...current, programLanguage: language }))}
                                className="active:opacity-75 disabled:opacity-50"
                                style={[
                                  styles.segment,
                                  selected && { backgroundColor: palette.selection, borderColor: palette.focus },
                                ]}
                              >
                                {selected ? <AppIcon name="check" color={color} size={17} /> : null}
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

                  {!model.original || model.dirty ? (
                    <View style={styles.actions}>
                      <ProfileAction
                        label={saving ? text.saving : model.scheduleChanges.length > 0 ? text.saveSchedules : text.save}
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
