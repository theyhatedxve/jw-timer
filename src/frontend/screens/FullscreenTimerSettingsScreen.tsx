import { useState, type ReactNode } from 'react';
import { Pressable, Switch, Text, View } from 'react-native';

import {
  DEFAULT_FULLSCREEN_TIMER,
  FULLSCREEN_TIMER_SIZES,
  FULLSCREEN_TIMER_DISPLAYS,
  isFullscreenTimerPreferences,
  isTimerColor,
  type FullscreenTimerPreferences,
} from '../../backend/domain/timer/fullscreenTimer';
import { fullscreenTimerEn as text } from '../../constants/strings/fullscreenTimerEn';
import AppButton from '../components/common/AppButton';
import AppIcon, { type AppIconName } from '../components/common/AppIcon';
import ColorPickerField from '../components/common/ColorPickerField';
import AppScreen from '../components/common/AppScreen';
import FullscreenTimerFace from '../components/timer/FullscreenTimerFace';
import { fullscreenColors } from '../utils/timerPresentation';
import { useFullscreenTimer } from '../context/FullscreenTimerContext';
import { useAppTheme } from '../context/AppearanceContext';

const colorFields = ['background', 'digits', 'overtime'] as const;
const switches = ['showCurrentPart', 'showProgress'] as const;
const previewModes = ['normal', 'warning', 'overtime'] as const;
const previewSamples = {
  normal: { digits: '04:42', remainingMs: 282_000, progress: 6 },
  warning: { digits: '00:30', remainingMs: 30_000, progress: 90 },
  overtime: { digits: '+00:12', remainingMs: -12_000, progress: 100 },
} as const;

function CustomizationGroup({ title, summary, icon, children, initiallyOpen = false }: {
  readonly title: string;
  readonly summary: string;
  readonly icon: AppIconName;
  readonly children: ReactNode;
  readonly initiallyOpen?: boolean;
}) {
  const [open, setOpen] = useState(initiallyOpen);
  const { palette } = useAppTheme();
  return (
    <View className="overflow-hidden rounded-app-card border border-app-divider bg-app-surface">
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }} onPress={() => setOpen(value => !value)}
        className="min-h-app-touch flex-row items-center gap-app-medium p-app-medium active:opacity-75">
        <AppIcon name={icon} color={palette.onSelection} size={22} />
        <View className="flex-1 gap-1">
          <Text className="text-app-body font-bold text-app-text">{title}</Text>
          <Text className="text-sm text-app-secondary">{summary}</Text>
        </View>
        <AppIcon name={open ? 'chevronUp' : 'chevronDown'} color={palette.secondary} size={20} />
      </Pressable>
      {open ? <View className="gap-app-medium border-t border-app-divider p-app-medium">{children}</View> : null}
    </View>
  );
}

export default function FullscreenTimerSettingsScreen() {
  const model = useFullscreenTimer();
  const { palette } = useAppTheme();
  const [draft, setDraft] = useState(model.preferences);
  const [previewMode, setPreviewMode] = useState<typeof previewModes[number]>('normal');
  const sample = previewSamples[previewMode];
  const overtime = previewMode === 'overtime';
  const [message, setMessage] = useState('');
  const [failed, setFailed] = useState(false);

  const preview: FullscreenTimerPreferences = {
    ...draft,
    background: isTimerColor(draft.background) ? draft.background : model.preferences.background,
    digits: isTimerColor(draft.digits) ? draft.digits : model.preferences.digits,
    overtime: isTimerColor(draft.overtime) ? draft.overtime : model.preferences.overtime,
    remaining: isTimerColor(draft.remaining) ? draft.remaining : model.preferences.remaining,
  };
  const colors = fullscreenColors(preview);
  const defaults = fullscreenColors(DEFAULT_FULLSCREEN_TIMER);

  function apply(value: FullscreenTimerPreferences) {
    if (!isFullscreenTimerPreferences(value)) {
      setMessage(text.invalid);
      setFailed(true);
      return;
    }
    const saved = model.save(value);
    setFailed(!saved);
    setMessage(saved ? text.saved : text.saveError);
    if (saved) setDraft(value);
  }

  return (
    <AppScreen>
      <View className="gap-app-small">
        <Text accessibilityRole="header" className="text-xl font-bold text-app-text">{text.customizeTitle}</Text>
        <Text className="text-sm text-app-secondary">{text.customizeHint}</Text>
      </View>
      <Text accessibilityRole="header" className="text-sm font-semibold text-app-secondary">{text.preview}</Text>
      <View className="rounded-app-card p-app-medium" style={{ backgroundColor: colors.background }}>
        <FullscreenTimerFace
          preferences={preview}
          digits={sample.digits}
          remainingMs={sample.remainingMs}
          durationMs={300_000}
          stateLabel={overtime ? text.sampleOvertime : previewMode === 'warning' ? text.sampleWarning : text.sampleState}
          durationLabel="05:00"
          partTitle={text.samplePart}
          progress={sample.progress}
          overtime={overtime}
          fontSize={56}
          meetingTitle={text.sampleMeeting}
          layout="preview"
          status="running"
        />
      </View>
      <CustomizationGroup title={text.previewState} summary={text.previewModes[previewMode]} icon="target">
      <View className="flex-row flex-wrap gap-app-small">
        {previewModes.map(mode => (
          <View key={mode} className="min-w-app-stat flex-1">
            <AppButton
              label={text.previewModes[mode]}
              selected={previewMode === mode}
              variant={previewMode === mode ? 'primary' : 'secondary'}
              onPress={() => setPreviewMode(mode)}
            />
          </View>
        ))}
      </View>

      </CustomizationGroup>
      <AppButton label={text.save} onPress={() => apply(draft)} />
      <CustomizationGroup title={text.layoutGroup} summary={text.displays[draft.displayMode] + ' | ' + text.sizes[draft.textSize]} icon="fullscreen" initiallyOpen>
      <Text accessibilityRole="header" className="text-sm font-semibold text-app-secondary">{text.displayMode}</Text>
      <View accessibilityRole="radiogroup" accessibilityLabel={text.displayMode} className="gap-app-small">
        {FULLSCREEN_TIMER_DISPLAYS.map(displayMode => {
          const selected = draft.displayMode === displayMode;
          return (
            <Pressable key={displayMode} accessibilityRole="radio" accessibilityState={{ checked: selected }}
              onPress={() => setDraft(current => ({ ...current, displayMode }))}
              className={'min-h-app-touch flex-row items-center gap-app-small rounded-app-button border p-app-small active:opacity-75 ' + (selected ? 'border-app-focus bg-app-selection' : 'border-app-divider bg-app-surface')}>
              <AppIcon name={displayMode === 'analog' ? 'clock' : displayMode === 'hybrid' ? 'timer' : 'fullscreen'} color={selected ? palette.onSelection : palette.secondary} size={20} />
              <Text className="flex-1 text-app-body font-semibold text-app-text">{text.displays[displayMode]}</Text>
              <AppIcon name={selected ? 'selectedRadio' : 'circle'} color={selected ? palette.onSelection : palette.secondary} size={20} />
            </Pressable>
          );
        })}
      </View>


      <Text accessibilityRole="header" className="text-app-body font-bold text-app-text">{text.size}</Text>
      <View className="flex-row flex-wrap gap-app-small">
        {FULLSCREEN_TIMER_SIZES.map(size => (
          <View key={size} className="min-w-app-stat flex-1">
            <AppButton
              variant="secondary"
              label={text.sizes[size]}
              selected={draft.textSize === size}
              onPress={() => setDraft(current => ({ ...current, textSize: size }))}
            />
          </View>
        ))}
      </View>

      </CustomizationGroup>
      <CustomizationGroup title={text.colorsGroup} summary={text.colorsSummary} icon="edit">
      <Text className="text-sm text-app-secondary">{text.colorHint}</Text>
        {colorFields.map(field => (
          <ColorPickerField
            key={field}
            label={text[field]}
            value={draft[field]}
            themeColor={defaults[field]}
            onChange={value => {
              setDraft(current => ({ ...current, [field]: value }));
              setMessage('');
              setFailed(false);
            }}
          />
        ))}
      </CustomizationGroup>

      <CustomizationGroup title={text.detailsGroup} summary={text.visibilitySummary(draft.showCurrentPart, draft.showProgress)} icon="list">
      {draft.displayMode !== 'digital' ? <Text className="text-sm text-app-secondary">{text.dialHint}</Text> : null}
      {switches.map(field => {
        const label = field === 'showCurrentPart' ? text.currentPart : text.progress;
        return (
          <View key={field} className="flex-row items-center gap-app-medium">
            <Text className="flex-1 text-app-body text-app-text">{label}</Text>
            <Switch
              accessibilityLabel={label}
              value={draft[field]}
              trackColor={{ false: palette.border, true: palette.brand }}
              thumbColor={palette.surface}
              onValueChange={value => setDraft(current => ({ ...current, [field]: value }))}
            />
          </View>
        );
      })}

      </CustomizationGroup>

      {model.loadFailed ? <Text accessibilityRole="alert" className="text-app-body text-app-danger">{text.loadError}</Text> : null}
      {message ? (
        <Text
          accessibilityRole={failed ? 'alert' : undefined}
          accessibilityLiveRegion="polite"
          className={failed ? 'text-app-body text-app-danger' : 'text-app-body text-app-text'}
        >
          {message}
        </Text>
      ) : null}
      <Pressable accessibilityRole="button" onPress={() => apply(DEFAULT_FULLSCREEN_TIMER)}
        className="min-h-app-touch flex-row items-center justify-center gap-app-small py-app-small active:opacity-75">
        <AppIcon name="restart" color={palette.secondary} size={18} />
        <Text className="text-sm font-semibold text-app-secondary">{text.reset}</Text>
      </Pressable>
      {model.loadFailed ? (
        <AppButton label={text.retry} onPress={() => {
          const restored = model.reload();
          if (restored) {
            setDraft(restored);
            setFailed(false);
            setMessage('');
          } else {
            setFailed(true);
            setMessage(text.loadError);
          }
        }} />
      ) : null}
    </AppScreen>
  );
}
