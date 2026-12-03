import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { settingsEn as text } from '../../../constants/strings/settingsEn';
import { spacing } from '../../../constants/theme';
import { useAppTheme } from '../../context/AppearanceContext';
import type { useSectionScreen } from '../../hooks/useSectionScreen';
import AppIcon, { type AppIconName } from '../common/AppIcon';
import AppScreen from '../common/AppScreen';
import TutorialTarget from '../onboarding/TutorialTarget';

type Action = ReturnType<typeof useSectionScreen>['actions'][number] & { readonly disabled?: boolean };

interface Props {
  readonly actions: readonly Action[];
  readonly values: Readonly<Record<string, string | undefined>>;
  readonly hasNavigationHeader: boolean;
}

const groups: readonly {
  readonly key: keyof typeof text.groups;
  readonly ids: readonly string[];
}[] = [
  { key: 'general', ids: ['profile', 'appearance', 'meeting-reminders', 'app-updates', 'tutorial', 'about'] },
  { key: 'programs', ids: ['workbook-import', 'received-schedules'] },
  { key: 'timerData', ids: ['timer-display', 'backups'] },
  { key: 'developer', ids: ['diagnostics', 'backup-checks', 'nativewind-preview'] },
  { key: 'reset', ids: ['reset-app'] },
];

const rowIcons: Readonly<Record<string, AppIconName>> = {
  about: 'book',
  'meeting-reminders': 'bell',
  tutorial: 'book',
  'app-updates': 'bell',
  appearance: 'moon',
  profile: 'profile',
  'workbook-import': 'document',
  'received-schedules': 'assignments',
  'timer-display': 'fullscreen',
  backups: 'shield',
  'reset-app': 'trash',
  diagnostics: 'target',
  'backup-checks': 'restart',
  'nativewind-preview': 'laptop',
};
const labels: Readonly<Record<string, string>> = text.labels;
const descriptions: Readonly<Record<string, string>> = text.descriptions;

function SettingsRow({
  action, values, first,
}: {
  readonly action: Action;
  readonly values: Props['values'];
  readonly first: boolean;
}) {
  const { palette } = useAppTheme();
  const destructive = action.id === 'reset-app';
  const label = labels[action.id] ?? action.label;
  const description = descriptions[action.id];
  const row = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[label, values[action.id], description].filter(Boolean).join('. ')}
      disabled={action.disabled}
      accessibilityState={{ disabled: action.disabled ?? false, busy: action.id === 'app-updates' && action.disabled === true }}
      onPress={action.onPress}
      style={{ borderTopWidth: first ? 0 : 1, borderTopColor: palette.divider }}
      className="min-h-app-touch flex-row items-center gap-app-medium bg-app-surface p-app-medium active:opacity-75 disabled:opacity-50"
    >
      <View className="rounded-app-button p-app-small" style={{ backgroundColor: palette.selection }}>
        <AppIcon name={rowIcons[action.id] ?? 'settings'} color={destructive ? palette.danger : palette.brand} size={spacing.large} />
      </View>
      <View className="flex-1 gap-1">
        <Text className="text-app-body font-semibold text-app-text" style={destructive ? { color: palette.danger } : undefined}>{label}</Text>
        {action.id === 'app-updates' ? (
          <Text accessibilityLiveRegion="polite" className="text-sm text-app-secondary">{values[action.id]}</Text>
        ) : description ? <Text className="text-sm text-app-secondary">{description}</Text> : null}
        {action.id !== 'app-updates' && values[action.id] ? <Text className="text-sm font-semibold text-app-onSelection">{values[action.id]}</Text> : null}
      </View>
      <AppIcon name="chevronRight" color={destructive ? palette.danger : palette.secondary} size={20} />
    </Pressable>
  );
  return action.id === 'profile' ? <TutorialTarget id="settings-overview">{row}</TutorialTarget> : row;
}

function SettingsGroup({
  title, actions, values,
}: {
  readonly title: string;
  readonly actions: readonly Action[];
  readonly values: Props['values'];
}) {
  if (actions.length === 0) return null;
  return (
    <View className="gap-app-small">
      <Text accessibilityRole="header" className="pb-app-small text-xs font-bold text-app-secondary">{title.toUpperCase()}</Text>
      <View className="overflow-hidden rounded-app-card border border-app-divider bg-app-surface">
        {actions.map((action, index) => <SettingsRow key={action.id} action={action} values={values} first={index === 0} />)}
      </View>
    </View>
  );
}

export default function SettingsView({ actions, values, hasNavigationHeader }: Props) {
  const knownIds = new Set(groups.flatMap(group => group.ids));
  const remaining = actions.filter(action => !knownIds.has(action.id));
  return (
    <SafeAreaView edges={hasNavigationHeader ? [] : ['top']} className="flex-1 bg-app-canvas">
      <AppScreen>
        <View className="gap-app-small pb-app-medium">
          {!hasNavigationHeader ? (
            <Text accessibilityRole="header" className="text-app-title font-bold text-app-text">{text.title}</Text>
          ) : null}
          <Text className="text-app-body text-app-secondary">{text.subtitle}</Text>
        </View>
        <View className="gap-app-large">
          {groups.filter(group => group.key !== 'developer').map(group => {
            const ordered = group.ids.flatMap(id => {
              const action = actions.find(item => item.id === id);
              return action ? [action] : [];
            });
            return <SettingsGroup key={group.key} title={text.groups[group.key]} actions={ordered} values={values} />;
          })}
          <SettingsGroup title={text.groups.other} actions={remaining} values={values} />
        </View>
      </AppScreen>
    </SafeAreaView>
  );
}
