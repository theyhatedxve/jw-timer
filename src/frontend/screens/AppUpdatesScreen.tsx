import Constants from 'expo-constants';
import { ActivityIndicator, Text, View } from 'react-native';

import { appUpdateEn as text } from '../../constants/strings/appUpdateEn';
import { whatsNewEn } from '../../constants/strings/whatsNewEn';
import { homeTheme } from '../../constants/homeTheme';
import { useAppTheme } from '../context/AppearanceContext';
import { useAppUpdates } from '../context/AppUpdateContext';
import AppButton from '../components/common/AppButton';
import AppIcon from '../components/common/AppIcon';
import AppScreen from '../components/common/AppScreen';

function parseReleaseNotes(markdown: string): readonly string[] {
  return markdown
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0 && !/^#{1,6}\s+/.test(line))
    .map(line => line.replace(/^[-*•]\s+/, '').replace(/\*\*(.*?)\*\*/g, '$1').replace(/`([^`]+)`/g, '$1').trim())
    .filter(Boolean);
}

export default function AppUpdatesScreen() {
  const { palette, resolved } = useAppTheme();
  const heroColors = homeTheme[resolved];
  const { checking, availableUpdate, lastResult, checkForUpdates, startUpdate } = useAppUpdates();
  const installedVersion = Constants.expoConfig?.version ?? '0.0.0';

  const errorMessage = lastResult?.status === 'unavailable' && lastResult.reason !== 'cancelled'
    ? text.checkErrors[lastResult.reason]
    : null;
  const statusHeading = checking
    ? text.checking
    : availableUpdate
      ? text.availableTitle
      : lastResult?.status === 'current'
        ? text.currentTitle
        : lastResult?.status === 'none'
          ? text.noneTitle
          : errorMessage
            ? text.errorTitle
            : text.title;
  const statusDetail = availableUpdate
    ? text.availableMessage(availableUpdate.version)
    : lastResult?.status === 'current'
      ? text.currentMessage
      : lastResult?.status === 'none'
        ? text.noneMessage
        : errorMessage ?? text.description;

  const updateBullets = availableUpdate?.notes ? parseReleaseNotes(availableUpdate.notes) : [];
  const installedNotes = whatsNewEn.releases[installedVersion] ?? [];

  return (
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
        <View className="flex-row flex-wrap items-center justify-between gap-app-small">
          <View
            className="h-11 w-11 items-center justify-center rounded-app-button"
            style={{ backgroundColor: heroColors.badge }}
          >
            {checking ? (
              <ActivityIndicator color={heroColors.accent} />
            ) : (
              <AppIcon
                name={availableUpdate ? 'bell' : lastResult?.status === 'current' ? 'check' : 'shield'}
                color={heroColors.accent}
                size={22}
              />
            )}
          </View>
          <View className="rounded-full px-3 py-1" style={{ backgroundColor: heroColors.badge }}>
            <Text className="text-xs font-bold tabular-nums" style={{ color: heroColors.accent }}>
              {text.installedLabel(installedVersion)}
            </Text>
          </View>
        </View>

        <View className="gap-1">
          <Text accessibilityRole="header" className="text-2xl font-extrabold" style={{ color: heroColors.heroText }}>
            {statusHeading}
          </Text>
          <Text className="text-sm font-medium" style={{ color: heroColors.detail }}>
            {statusDetail}
          </Text>
        </View>

        {availableUpdate ? (
          <View className="flex-row flex-wrap gap-app-small">
            <View
              className="min-w-app-stat flex-1 gap-0.5 rounded-app-button px-3.5 py-2.5"
              style={{ backgroundColor: heroColors.badge }}
            >
              <Text className="text-xs font-semibold" style={{ color: heroColors.detail }}>
                {text.availableTitle}
              </Text>
              <Text className="text-xl font-extrabold tabular-nums" style={{ color: heroColors.heroText }}>
                v{availableUpdate.version}
              </Text>
            </View>
            <View
              className="min-w-app-stat flex-1 gap-0.5 rounded-app-button px-3.5 py-2.5"
              style={{ backgroundColor: heroColors.badge }}
            >
              <Text className="text-xs font-semibold" style={{ color: heroColors.detail }}>
                APK
              </Text>
              <Text className="text-xl font-extrabold tabular-nums" style={{ color: heroColors.heroText }}>
                {(availableUpdate.asset.size / (1024 * 1024)).toFixed(1)} MB
              </Text>
            </View>
          </View>
        ) : null}

        <View className="flex-row flex-wrap gap-app-small">
          {availableUpdate ? (
            <View className="min-w-app-stat flex-1">
              <AppButton label={text.download} disabled={checking} onPress={startUpdate} />
            </View>
          ) : null}
          <View className="min-w-app-stat flex-1">
            <AppButton
              label={checking ? text.checking : availableUpdate ? text.checkAgain : text.title}
              variant={availableUpdate ? 'secondary' : 'primary'}
              disabled={checking}
              onPress={() => checkForUpdates({ silentAlerts: true })}
            />
          </View>
        </View>
      </View>

      {errorMessage ? (
        <View className="rounded-app-card border border-app-border bg-app-surface p-app-medium">
          <Text accessibilityRole="alert" className="text-sm font-semibold text-app-danger">
            {errorMessage}
          </Text>
        </View>
      ) : null}

      {availableUpdate && updateBullets.length > 0 ? (
        <View className="gap-app-small">
          <Text
            accessibilityRole="header"
            className="px-1 text-xs font-bold uppercase tracking-wide text-app-secondary"
          >
            {text.whatsInUpdate}
          </Text>
          <View className="overflow-hidden rounded-app-card border border-app-divider bg-app-surface">
            {updateBullets.map((item, index) => (
              <View
                key={index}
                className={
                  'flex-row items-start gap-app-small px-app-medium py-3 ' +
                  (index > 0 ? 'border-t border-app-divider' : '')
                }
              >
                <View className="mt-1.5 h-1.5 w-1.5 rounded-full bg-app-brand" />
                <Text className="flex-1 text-sm text-app-text">{item}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      {!availableUpdate && installedNotes.length > 0 ? (
        <View className="gap-app-small">
          <Text
            accessibilityRole="header"
            className="px-1 text-xs font-bold uppercase tracking-wide text-app-secondary"
          >
            {text.installedHighlights}
          </Text>
          <View className="overflow-hidden rounded-app-card border border-app-divider bg-app-surface">
            {installedNotes.map((item, index) => (
              <View
                key={item.title}
                className={
                  'gap-1 px-app-medium py-3.5 ' +
                  (index > 0 ? 'border-t border-app-divider' : '')
                }
              >
                <Text className="text-app-body font-bold text-app-text">{item.title}</Text>
                <Text className="text-xs text-app-secondary">{item.body}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <View className="flex-row items-start gap-app-small px-1">
        <AppIcon name="shield" color={palette.secondary} size={14} />
        <Text className="flex-1 text-xs text-app-secondary">{text.verificationNote}</Text>
      </View>
    </AppScreen>
  );
}
