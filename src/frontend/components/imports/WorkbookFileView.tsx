import { ActivityIndicator, Text, View } from 'react-native';

import AppButton from '../common/AppButton';
import AppIcon from '../common/AppIcon';
import AppScreen from '../common/AppScreen';
import { useAppTheme } from '../../context/AppearanceContext';
import { homeTheme } from '../../../constants/homeTheme';
import { workbookImportEn as text } from '../../../constants/strings/workbookImportEn';
import type { useWorkbookFile } from '../../hooks/useWorkbookFile';

type Props = ReturnType<typeof useWorkbookFile>;

export default function WorkbookFileView(model: Props) {
  const { palette, resolved } = useAppTheme();
  const heroColors = homeTheme[resolved];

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
            <AppIcon name="document" color={heroColors.accent} size={22} />
          </View>
          <View className="rounded-full px-3 py-1" style={{ backgroundColor: heroColors.badge }}>
            <Text className="text-xs font-bold" style={{ color: heroColors.accent }}>
              {text.localPdfShort}
            </Text>
          </View>
        </View>

        <View className="gap-1">
          <Text accessibilityRole="header" className="text-2xl font-extrabold" style={{ color: heroColors.heroText }}>
            {text.title}
          </Text>
          <Text className="text-sm font-medium" style={{ color: heroColors.detail }}>
            {text.pdfAutomatic}
          </Text>
        </View>

        <AppButton
          label={model.busy === 'selecting' ? text.selecting : text.select}
          disabled={model.busy !== null || !model.ready}
          onPress={model.select}
        />
      </View>

      {!model.ready ? (
        <View className="rounded-app-card border border-app-border bg-app-surface p-app-medium">
          <Text accessibilityRole="alert" className="text-sm font-semibold text-app-danger">
            {text.pdfProfileRequired}
          </Text>
        </View>
      ) : null}

      {model.file || model.busy === 'extracting' ? (
        <View className="gap-app-small rounded-app-card border border-app-divider bg-app-surface p-app-medium">
          {model.file ? (
            <View className="flex-row items-center gap-app-medium">
              <View className="h-10 w-10 items-center justify-center rounded-app-button bg-app-selection">
                <AppIcon name="document" color={palette.onSelection} size={19} />
              </View>
              <Text className="flex-1 text-app-body font-bold text-app-text">
                {model.file.name}
              </Text>
            </View>
          ) : null}

          {model.busy === 'extracting' ? (
            <View className="flex-row items-center gap-app-small pt-1">
              <ActivityIndicator color={palette.brand} />
              <Text accessibilityLiveRegion="polite" className="text-sm font-medium text-app-secondary">
                {text.pdfImporting}
              </Text>
            </View>
          ) : null}
        </View>
      ) : null}

      {model.error ? (
        <View className="rounded-app-card border border-app-border bg-app-surface p-app-medium">
          <Text accessibilityRole="alert" className="text-sm font-semibold text-app-danger">
            {model.error}
          </Text>
        </View>
      ) : null}

      {model.report ? (
        <View className="gap-app-medium rounded-app-card border border-app-divider bg-app-surface p-app-medium">
          <View className="flex-row flex-wrap gap-app-small">
            <View className="min-w-app-stat flex-1 gap-0.5 rounded-app-button bg-app-selection px-3.5 py-2.5">
              <Text className="text-xs font-bold uppercase tracking-wide text-app-onSelection">
                Imported
              </Text>
              <Text className="text-2xl font-extrabold tabular-nums text-app-text">
                {model.report.imported}
              </Text>
            </View>
            <View className="min-w-app-stat flex-1 gap-0.5 rounded-app-button bg-app-raised px-3.5 py-2.5">
              <Text className="text-xs font-bold uppercase tracking-wide text-app-secondary">
                Already saved
              </Text>
              <Text className="text-2xl font-extrabold tabular-nums text-app-text">
                {model.report.skipped}
              </Text>
            </View>
          </View>

          <Text accessibilityLiveRegion="polite" className="text-xs font-semibold text-app-secondary">
            {text.importSummary(model.report.imported, model.report.skipped)}
          </Text>

          {model.report.issues.length > 0 ? (
            <View className="gap-1.5 border-t border-app-divider pt-app-small">
              {model.report.issues.map((issue, index) => (
                <Text key={index} accessibilityRole="alert" className="text-xs font-semibold text-app-danger">
                  {issue}
                </Text>
              ))}
            </View>
          ) : null}

          {model.report.meetingId ? (
            <AppButton label={text.openMeetings} onPress={model.openMeetings} />
          ) : null}
        </View>
      ) : null}
    </AppScreen>
  );
}
