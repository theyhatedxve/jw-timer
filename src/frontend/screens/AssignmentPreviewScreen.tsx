import { useState } from 'react';
import { ActivityIndicator, Image, Text, View } from 'react-native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { assignmentsEn as text } from '../../constants/strings/assignmentsEn';
import { homeTheme } from '../../constants/homeTheme';
import AppScreen from '../components/common/AppScreen';
import AppButton from '../components/common/AppButton';
import AppIcon from '../components/common/AppIcon';
import { useAppTheme } from '../context/AppearanceContext';
import { useAssignmentPreview } from '../hooks/useAssignmentPreview';
import type { RootStackParamList } from '../navigation/types';

export default function AssignmentPreviewScreen({
  route,
}: NativeStackScreenProps<RootStackParamList, 'AssignmentPreview'>) {
  const { palette, resolved } = useAppTheme();
  const heroColors = homeTheme[resolved];
  const model = useAssignmentPreview(route.params.meetingType, route.params.meetingDate);
  const [failedUri, setFailedUri] = useState<string | null>(null);
  const [loadedUri, setLoadedUri] = useState<string | null>(null);

  return (
    <AppScreen>
      {model.state.status === 'loading' ? (
        <View className="items-center gap-app-small rounded-app-card border border-app-divider bg-app-surface p-app-large">
          <ActivityIndicator color={palette.brand} />
          <Text accessibilityLiveRegion="polite" className="text-center text-sm text-app-secondary">
            {text.preparingImage}
          </Text>
        </View>
      ) : null}

      {model.state.status === 'error' ? (
        <View className="gap-app-medium rounded-app-card border border-app-border bg-app-surface p-app-large">
          <Text accessibilityRole="alert" className="text-app-body font-semibold text-app-danger">
            {model.state.message}
          </Text>
          <AppButton label={text.retry} onPress={model.retry} variant="secondary" />
        </View>
      ) : null}

      {model.state.status === 'ready' ? (() => {
        const { preview } = model.state;
        const imageFailed = failedUri === preview.uri;
        const imageReady = loadedUri === preview.uri && !imageFailed;
        const busy = model.action !== null;
        const assignedCount = preview.model.rows.filter(row => row.publisherName !== text.notAssigned).length;
        const description = [
          preview.model.congregationName,
          preview.model.meetingLabel,
          preview.model.dateLabel,
          ...preview.model.rows.map(row => `${row.label}: ${row.publisherName}`),
        ].join('. ');

        return (
          <View className="gap-app-medium">
            <View
              className="flex-row flex-wrap items-center justify-between gap-app-small rounded-app-card px-app-medium py-3"
              style={{ backgroundColor: heroColors.hero, borderWidth: 1, borderColor: heroColors.badge }}
            >
              <View className="flex-1 gap-0.5" style={{ minWidth: 180 }}>
                <Text className="text-sm font-extrabold" style={{ color: heroColors.heroText }}>
                  {preview.model.congregationName} · {preview.model.meetingLabel}
                </Text>
                <Text className="text-xs font-medium" style={{ color: heroColors.detail }}>
                  {preview.model.dateLabel}
                </Text>
              </View>
              <View className="rounded-full px-3 py-1" style={{ backgroundColor: heroColors.badge }}>
                <Text className="text-xs font-extrabold tabular-nums" style={{ color: heroColors.accent }}>
                  {assignedCount}/{preview.model.rows.length}
                </Text>
              </View>
            </View>

            <View className="overflow-hidden rounded-app-card border border-app-border bg-app-surface">
              <Image
                source={{ uri: preview.uri }}
                resizeMode="contain"
                accessibilityLabel={description}
                accessible
                style={{ width: '100%', aspectRatio: preview.width / preview.height }}
                onLoad={() => setLoadedUri(preview.uri)}
                onError={() => setFailedUri(preview.uri)}
              />
            </View>

            {imageFailed ? (
              <View className="gap-app-small rounded-app-card border border-app-border bg-app-surface p-app-medium">
                <Text accessibilityRole="alert" className="text-sm font-semibold text-app-danger">
                  {text.imageLoadError}
                </Text>
                <AppButton label={text.retry} onPress={model.retry} disabled={busy} variant="secondary" />
              </View>
            ) : null}

            {model.actionError ? (
              <View className="rounded-app-button border border-app-border bg-app-surface px-app-medium py-3">
                <Text accessibilityRole="alert" className="text-sm font-semibold text-app-danger">
                  {model.actionError}
                </Text>
              </View>
            ) : null}

            {model.notice ? (
              <View className="flex-row items-center gap-app-small rounded-app-button bg-app-selection px-app-medium py-3">
                <AppIcon name="check" color={palette.onSelection} size={18} />
                <Text accessibilityLiveRegion="polite" className="flex-1 text-sm font-semibold text-app-onSelection">
                  {model.notice}
                </Text>
              </View>
            ) : null}

            <View className="flex-row flex-wrap gap-app-small">
              <View className="min-w-app-stat flex-1">
                <AppButton
                  label={model.action === 'save' ? text.savingImage : text.saveImage}
                  disabled={!imageReady || busy}
                  onPress={model.save}
                />
              </View>
              <View className="min-w-app-stat flex-1">
                <AppButton
                  label={model.action === 'share' ? text.sharingImage : text.shareImage}
                  disabled={!imageReady || busy}
                  onPress={model.share}
                  variant="secondary"
                />
              </View>
            </View>
          </View>
        );
      })() : null}
    </AppScreen>
  );
}
