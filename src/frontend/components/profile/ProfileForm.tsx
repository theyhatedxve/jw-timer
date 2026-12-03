import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Image, Keyboard, KeyboardAvoidingView, Pressable, ScrollView, Text, View } from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { PROFILE_TEXT as text } from '../../../constants/strings/profileEn';
import { assignmentsEn } from '../../../constants/strings/assignmentsEn';
import { PROFILE_LIMITS, validateProfile } from '../../../backend/domain/profile/profile';
import type { useProfileForm } from '../../hooks/useProfileForm';
import { useAppTheme } from '../../context/AppearanceContext';
import { useProfileStyles } from '../../styles/profile/profileForm.styles';

import AppIcon, { type AppIconName } from '../common/AppIcon';
import AppInput from '../common/AppInput';
import TimezonePicker from './TimezonePicker';
import MeetingScheduleFields, { scheduleLabel } from './MeetingScheduleFields';

type Model = ReturnType<typeof useProfileForm>;

function ProfileSection({ title, icon, children, summary }: {
  readonly title: string;
  readonly icon: AppIconName;
  readonly children: ReactNode;
  readonly summary?: string;
}) {
  const styles = useProfileStyles();
  const { palette } = useAppTheme();
  return (
    <View style={styles.section}>
      <View style={styles.sectionHeading}>
        <View style={styles.sectionIcon}>
          <AppIcon name={icon} color={palette.onSelection} size={19} />
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text accessibilityRole="header" style={styles.sectionTitle}>{title}</Text>
          {summary ? <Text style={styles.footnote}>{summary}</Text> : null}
        </View>
      </View>
      <View style={styles.sectionBody}>{children}</View>
    </View>
  );
}

function ProfileHelp({ title, children }: { readonly title: string; readonly children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { palette } = useAppTheme();
  const styles = useProfileStyles();
  return (
    <View style={styles.help}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded: open }}
        onPress={() => setOpen(value => !value)}
        className="min-h-app-touch flex-row items-center gap-app-small active:opacity-75"
      >
        <Text style={[styles.footnote, { flex: 1, fontWeight: '600' }]}>{title}</Text>
        <AppIcon name={open ? 'chevronUp' : 'chevronDown'} color={palette.secondary} size={18} />
      </Pressable>
      {open ? <Text style={[styles.footnote, { paddingBottom: 8 }]}>{children}</Text> : null}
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

function SummaryRow({ label, value, subnote, icon, onEdit, disabled, muted = false, divider = false }: {
  readonly label: string;
  readonly value: string;
  readonly subnote?: string;
  readonly icon: AppIconName;
  readonly onEdit: () => void;
  readonly disabled: boolean;
  readonly muted?: boolean;
  readonly divider?: boolean;
}) {
  const styles = useProfileStyles();
  const { palette } = useAppTheme();
  return (
    <View style={[styles.summaryRow, divider && styles.summaryRowDivider]}>
      <View style={styles.sectionIcon}>
        <AppIcon name={icon} color={palette.onSelection} size={18} />
      </View>
      <View style={styles.summaryText}>
        <Text style={styles.summaryLabel}>{label}</Text>
        <Text style={[styles.summaryValue, muted && styles.summaryMutedValue]}>{value}</Text>
        {subnote ? <Text style={styles.summarySubnote}>{subnote}</Text> : null}
      </View>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={text.editField(label)}
        disabled={disabled}
        accessibilityState={{ disabled }}
        onPress={onEdit}
        style={styles.back}
        className="active:opacity-75 disabled:opacity-50"
      >
        <AppIcon name="edit" color={palette.brand} size={19} />
      </Pressable>
    </View>
  );
}

export default function ProfileForm(model: Model) {
  const { draft, saving } = model;
  const [step, setStep] = useState(model.original ? 3 : 0);
  const [stepError, setStepError] = useState<string | null>(null);
  const reviewing = model.reviewing || step === 3;
  const { palette, resolved } = useAppTheme();
  const styles = useProfileStyles();
  const [timezoneOpen, setTimezoneOpen] = useState(false);
  const [nameFocused, setNameFocused] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);
  const fieldError = model.error === 'name' || model.error === 'timezone' || model.error === 'language';

  function toTop() {
    Keyboard.dismiss();
    scroll.current?.scrollTo({ y: 0, animated: false });
  }

  function editStep(target: number) {
    model.setReviewing(false);
    setStepError(null);
    setStep(target);
    toTop();
  }

  useEffect(() => {
    if (!model.error || model.reviewing) return;
    if (model.error === 'name') setStep(0);
    else if (model.error === 'language') setStep(1);
    else if (model.error === 'timezone' || model.error === 'schedule') setStep(2);
  }, [model.error, model.reviewing]);

  function next() {
    const result = validateProfile(draft);
    if (!result.ok && ((step === 0 && result.code === 'name') || (step === 1 && result.code === 'language'))) {
      setStepError(text.errors[result.code]);
      return;
    }
    setStepError(null);
    if (step < 2) setStep(step + 1);
    else model.review();
    toTop();
  }

  function back() {
    if (model.reviewing) editStep(2);
    else if (step === 3 || step === 0) model.leave();
    else editStep(step - 1);
  }

  const midweekLabel = scheduleLabel(draft.meetingSchedule?.midweek);
  const weekendLabel = scheduleLabel(draft.meetingSchedule?.weekend);
  const heroHeading = reviewing
    ? (draft.name.trim() || text.summaryTitle)
    : text.stepTitles[step];
  const heroSubtitle = reviewing
    ? (model.reviewing ? text.reviewHint : text.savedSummaryHint)
    : text.stepHints[step];

  return (
    <SafeAreaView style={styles.screen} edges={['top', 'left', 'right', 'bottom']}>
      <KeyboardAvoidingView style={styles.fill} behavior="height">
        <ScrollView ref={scroll} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
          <View style={styles.content}>
            <View style={styles.topBar}>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={reviewing ? text.edit : text.back}
                accessibilityState={{ disabled: saving }}
                disabled={saving}
                onPress={back}
                className="active:opacity-75 disabled:opacity-50"
                style={styles.back}
              >
                <AppIcon name="arrowLeft" color={palette.text} size={24} />
              </Pressable>
              <Text accessibilityRole="header" style={styles.navigationTitle}>
                {model.reviewing ? text.reviewTitle : text.title}
              </Text>
              {!model.reviewing && model.openAssignments ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={assignmentsEn.title}
                  accessibilityState={{ disabled: saving }}
                  disabled={saving}
                  onPress={model.openAssignments}
                  style={[styles.back, { backgroundColor: palette.selection, borderRadius: 14 }]}
                  className="active:opacity-75 disabled:opacity-50"
                >
                  <AppIcon name="assignments" color={palette.onSelection} size={21} />
                </Pressable>
              ) : null}
              {reviewing ? (
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={model.reviewing ? text.save : text.done}
                  accessibilityState={{ disabled: saving }}
                  disabled={saving}
                  onPress={model.reviewing ? model.confirmSave : model.leave}
                  style={[styles.back, { backgroundColor: palette.brand, borderRadius: 14 }]}
                  className="active:opacity-75 disabled:opacity-50"
                >
                  <AppIcon name="check" color={palette.onBrand} size={22} />
                </Pressable>
              ) : null}
            </View>

            <View style={styles.hero}>
              <View
                accessible={false}
                pointerEvents="none"
                style={{ position: 'absolute', top: 0, right: 0, bottom: 0, left: 0, overflow: 'hidden' }}
              >
                <Image
                  source={resolved === 'dark'
                    ? require('../../assets/illustrations/dark/profile-card-background.png')
                    : require('../../assets/illustrations/light/profile-card-background.png')}
                  resizeMode="cover"
                  accessible={false}
                  style={{ width: '100%', height: '100%' }}
                />
              </View>
              <View style={styles.heroCopy}>
                <Text accessibilityRole="header" style={styles.heroTitle}>{heroHeading}</Text>
                <Text style={styles.body}>{heroSubtitle}</Text>
                {reviewing ? (
                  <View style={styles.heroMetaRow}>
                    <View style={styles.heroChip}>
                      <AppIcon name="globe" color={palette.brand} size={14} />
                      <Text style={styles.heroChipText}>{model.languageLabel}</Text>
                    </View>
                    <View style={styles.heroChip}>
                      <AppIcon name="clock" color={palette.brand} size={14} />
                      <Text style={styles.heroChipText}>{draft.timezone}</Text>
                    </View>
                  </View>
                ) : (
                  <View accessibilityLabel={text.stepProgress(step + 1)} style={{ gap: 6, paddingTop: 6 }}>
                    <Text accessibilityLiveRegion="polite" style={styles.footnote}>
                      {text.stepProgress(step + 1)}
                    </Text>
                    <View style={{ flexDirection: 'row', gap: 8 }}>
                      {[0, 1, 2].map(index => (
                        <View
                          key={index}
                          style={{
                            flex: 1,
                            height: 4,
                            borderRadius: 2,
                            backgroundColor: index <= step ? palette.brand : palette.surface,
                          }}
                        />
                      ))}
                    </View>
                  </View>
                )}
              </View>
            </View>

            <View style={styles.form}>
              {stepError ? <Text accessibilityRole="alert" style={styles.error}>{stepError}</Text> : null}
              {model.error && (reviewing || !fieldError) ? (
                <Text accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.error}>
                  {model.errorMessage}
                </Text>
              ) : null}

              {reviewing ? (
                <>
                  <View style={styles.group}>
                    <Text accessibilityRole="header" style={styles.groupLabel}>{text.scheduleTitle}</Text>
                    <View style={styles.section}>
                      <SummaryRow
                        label={text.midweek}
                        value={midweekLabel}
                        muted={!draft.meetingSchedule?.midweek}
                        icon="meetings"
                        disabled={saving}
                        onEdit={() => editStep(2)}
                      />
                      <SummaryRow
                        label={text.weekend}
                        value={weekendLabel}
                        muted={!draft.meetingSchedule?.weekend}
                        icon="clock"
                        disabled={saving}
                        onEdit={() => editStep(2)}
                        divider
                      />
                    </View>
                    {model.scheduleChanges.length > 0 ? (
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
                    ) : null}
                  </View>

                  <View style={styles.group}>
                    <Text accessibilityRole="header" style={styles.groupLabel}>{text.details}</Text>
                    <View style={styles.section}>
                      <SummaryRow
                        label={text.name}
                        value={draft.name}
                        icon="home"
                        disabled={saving}
                        onEdit={() => editStep(0)}
                      />
                      <SummaryRow
                        label={text.meetingLanguage}
                        value={model.languageLabel}
                        subnote={text.interfaceLanguage}
                        icon="globe"
                        disabled={saving}
                        onEdit={() => editStep(1)}
                        divider
                      />
                      <SummaryRow
                        label={text.timezone}
                        value={draft.timezone}
                        icon="clock"
                        disabled={saving}
                        onEdit={() => editStep(2)}
                        divider
                      />
                    </View>
                  </View>

                  {model.reviewing ? (
                    <View style={styles.actions}>
                      <ProfileAction
                        label={saving ? text.saving : model.scheduleChanges.length > 0 ? text.saveSchedules : text.save}
                        icon="check"
                        disabled={saving}
                        onPress={model.confirmSave}
                      />
                      <ProfileAction
                        label={text.previousStep}
                        icon="arrowLeft"
                        disabled={saving}
                        onPress={() => editStep(2)}
                        secondary
                      />
                    </View>
                  ) : null}
                </>
              ) : (
                <>
                  {step === 0 ? (
                    <ProfileSection title={text.details} icon="profile" summary={text.identityHint}>
                      <View style={styles.field}>
                        <Text style={styles.label}>{text.name}</Text>
                        <View
                          style={[
                            styles.inputRow,
                            (nameFocused || model.error === 'name') && {
                              borderColor: model.error === 'name' ? palette.danger : palette.brand,
                            },
                          ]}
                        >
                          <AppIcon name="home" color={palette.brand} size={21} />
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
                            returnKeyType="next"
                            onSubmitEditing={next}
                            style={styles.input}
                          />
                        </View>
                        {model.error === 'name' ? (
                          <Text accessibilityRole="alert" style={styles.error}>{text.errors.name}</Text>
                        ) : null}
                      </View>
                    </ProfileSection>
                  ) : null}

                  {step === 1 ? (
                    <ProfileSection title={text.meetingLanguage} icon="globe" summary={text.languageHint}>
                      <View
                        accessibilityRole="radiogroup"
                        accessibilityLabel={text.meetingLanguage}
                        style={styles.options}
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
                                styles.option,
                                selected && { backgroundColor: palette.selection, borderColor: palette.focus },
                              ]}
                            >
                              <View
                                style={[
                                  styles.radioRing,
                                  selected && { borderColor: palette.onSelection },
                                ]}
                              >
                                {selected ? <View style={styles.radioDot} /> : null}
                              </View>
                              <Text style={[styles.optionText, { color }]}>
                                {language === 'war' ? text.waray : text.english}
                              </Text>
                              {selected ? <AppIcon name="check" color={color} size={20} /> : null}
                            </Pressable>
                          );
                        })}
                      </View>
                      {model.error === 'language' ? (
                        <Text accessibilityRole="alert" style={styles.error}>{text.errors.language}</Text>
                      ) : null}
                      <ProfileHelp title={text.languageHelp}>{text.interfaceLanguage}</ProfileHelp>
                    </ProfileSection>
                  ) : null}

                  {step === 2 ? (
                    <ProfileSection title={text.scheduleTitle} icon="meetings">
                      <View style={styles.field}>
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
                          <AppIcon name="clock" color={palette.brand} size={21} />
                          <Text style={styles.value}>{draft.timezone}</Text>
                          <AppIcon name="chevronDown" color={palette.secondary} size={20} />
                        </Pressable>
                        <ProfileHelp title={text.timezoneHelp}>{text.timezoneHint}</ProfileHelp>
                        {model.error === 'timezone' ? (
                          <Text accessibilityRole="alert" style={styles.error}>{text.errors.timezone}</Text>
                        ) : null}
                      </View>

                      {(['midweek', 'weekend'] as const).map(type => (
                        <MeetingScheduleFields
                          key={type}
                          label={text[type]}
                          value={draft.meetingSchedule?.[type]}
                          disabled={saving}
                          onChange={value => model.setDraft(current => ({
                            ...current,
                            meetingSchedule: { ...current.meetingSchedule, [type]: value },
                          }))}
                        />
                      ))}

                      <Text style={styles.footnote}>{text.scheduleImpact}</Text>
                      <ProfileHelp title={text.scheduleHelp}>{text.scheduleHint}</ProfileHelp>
                    </ProfileSection>
                  ) : null}

                  <View style={styles.actions}>
                    <Text style={styles.footnote}>{text.reviewHint}</Text>
                    <ProfileAction
                      label={step === 2 ? text.review : text.nextStep}
                      icon="arrowRight"
                      disabled={saving}
                      onPress={next}
                    />
                    {step > 0 ? (
                      <ProfileAction
                        label={text.previousStep}
                        icon="arrowLeft"
                        disabled={saving}
                        onPress={back}
                        secondary
                      />
                    ) : null}
                  </View>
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
