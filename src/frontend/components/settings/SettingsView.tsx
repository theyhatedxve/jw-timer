import { Pressable, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { settingsEn as text } from '../../../constants/strings/settingsEn';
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
  about: 'shield',
  'meeting-reminders': 'bell',
  tutorial: 'book',
  'app-updates': 'globe',
  appearance: 'moon',
  profile: 'profile',
  'workbook-import': 'document',
  'received-schedules': 'assignments',
  'timer-display': 'fullscreen',
  backups: 'database',
  'reset-app': 'trash',
  diagnostics: 'target',
  'backup-checks': 'restart',
  'nativewind-preview': 'laptop',
};
const labels: Readonly<Record<string, string>> = text.labels;
const descriptions: Readonly<Record<string, string>> = text.descriptions;

function SettingsRow({
  action,
  values,
  first,
}: {
  readonly action: Action;
  readonly values: Props['values'];
  readonly first: boolean;
}) {
  const { palette } = useAppTheme();
  const destructive = action.id === 'reset-app';
  const isUpdate = action.id === 'app-updates';
  const label = labels[action.id] ?? action.label;
  const description = descriptions[action.id];
  const value = values[action.id];

  const row = (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[label, value, description].filter(Boolean).join('. ')}
      disabled={action.disabled}
      accessibilityState={{
        disabled: action.disabled ?? false,
        busy: isUpdate && action.disabled === true,
      }}
      onPress={action.onPress}
      className={
        (first ? '' : 'border-t border-app-divider ') +
        'min-h-app-touch flex-row items-center gap-3.5 px-app-medium py-3 active:bg-app-raised disabled:opacity-50'
      }
    >
      <View
        className="h-9 w-9 items-center justify-center rounded-app-button"
        style={{ backgroundColor: destructive ? `${palette.danger}18` : palette.selection }}
      >
        <AppIcon
          name={rowIcons[action.id] ?? 'settings'}
          color={destructive ? palette.danger : palette.onSelection}
          size={18}
        />
      </View>

      <View className="flex-1 gap-0.5">
        <Text
          className="text-app-body font-semibold text-app-text"
          style={destructive ? { color: palette.danger } : undefined}
        >
          {label}
        </Text>
        {isUpdate && value ? (
          <Text accessibilityLiveRegion="polite" className="text-xs text-app-secondary">
            {value}
          </Text>
        ) : description ? (
          <Text numberOfLines={2} className="text-xs leading-4 text-app-secondary">
            {description}
          </Text>
        ) : null}
      </View>

      {!isUpdate && value ? (
        <Text numberOfLines={1} className="max-w-[32%] text-xs font-semibold text-app-onSelection">
          {value}
        </Text>
      ) : null}

      <AppIcon
        name="chevronRight"
        color={destructive ? palette.danger : palette.secondary}
        size={18}
      />
    </Pressable>
  );

  return action.id === 'profile' ? (
    <TutorialTarget id="settings-overview">{row}</TutorialTarget>
  ) : row;
}

function SettingsGroup({
  title,
  actions,
  values,
}: {
  readonly title: string;
  readonly actions: readonly Action[];
  readonly values: Props['values'];
}) {
  if (actions.length === 0) return null;

  return (
    <View className="gap-2">
      <Text accessibilityRole="header" className="px-1 text-sm font-bold text-app-text">
        {title}
      </Text>
      <View className="overflow-hidden rounded-app-card border border-app-divider bg-app-surface">
        {actions.map((action, index) => (
          <SettingsRow key={action.id} action={action} values={values} first={index === 0} />
        ))}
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
        <View className="gap-0.5 pb-1">
          {!hasNavigationHeader ? (
            <Text accessibilityRole="header" className="text-app-title font-bold leading-9 text-app-text">
              {text.title}
            </Text>
          ) : null}
          <Text className="text-sm text-app-secondary">{text.subtitle}</Text>
        </View>

        <View className="gap-6">
          {groups.filter(group => group.key !== 'developer').map(group => {
            const ordered = group.ids.flatMap(id => {
              const action = actions.find(item => item.id === id);
              return action ? [action] : [];
            });
            return (
              <SettingsGroup
                key={group.key}
                title={text.groups[group.key]}
                actions={ordered}
                values={values}
              />
            );
          })}
          <SettingsGroup title={text.groups.other} actions={remaining} values={values} />
        </View>
      </AppScreen>
    </SafeAreaView>
  );
}
