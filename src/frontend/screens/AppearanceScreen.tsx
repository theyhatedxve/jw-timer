import { Pressable, Text, View } from 'react-native';

import { APPEARANCE_OPTIONS, type AppearancePreference } from '../../backend/services/appearanceService';
import { appearancePalettes } from '../../constants/appearanceTheme';
import { appearanceEn as text } from '../../constants/strings/appearanceEn';
import { homeTheme } from '../../constants/homeTheme';
import { useAppTheme } from '../context/AppearanceContext';
import AppButton from '../components/common/AppButton';
import AppIcon from '../components/common/AppIcon';
import AppScreen from '../components/common/AppScreen';

function ThemeSwatch({ option }: { readonly option: AppearancePreference }) {
  const light = appearancePalettes.light;
  const dark = appearancePalettes.dark;

  if (option === 'system') {
    return (
      <View className="h-11 w-12 flex-row overflow-hidden rounded-app-button border border-app-divider">
        <View className="flex-1 justify-between p-1.5" style={{ backgroundColor: light.canvas }}>
          <View className="h-2 rounded-full" style={{ backgroundColor: light.brand }} />
          <View className="h-3 rounded-sm" style={{ backgroundColor: light.surface }} />
        </View>
        <View className="flex-1 justify-between p-1.5" style={{ backgroundColor: dark.canvas }}>
          <View className="h-2 rounded-full" style={{ backgroundColor: dark.brand }} />
          <View className="h-3 rounded-sm" style={{ backgroundColor: dark.surface }} />
        </View>
      </View>
    );
  }

  const scheme = option === 'dark' ? dark : light;
  return (
    <View
      className="h-11 w-12 justify-between overflow-hidden rounded-app-button border p-1.5"
      style={{ backgroundColor: scheme.canvas, borderColor: scheme.divider }}
    >
      <View className="h-2 w-6 rounded-full" style={{ backgroundColor: scheme.brand }} />
      <View className="h-4 rounded-sm" style={{ backgroundColor: scheme.surface }} />
    </View>
  );
}

export default function AppearanceScreen() {
  const model = useAppTheme();
  const heroColors = homeTheme[model.resolved];

  const message = model.notice === 'saved'
    ? text.saved
    : model.notice === 'load'
      ? text.loadError
      : model.notice === 'save'
        ? text.saveError
        : null;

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
          <Text accessibilityRole="header" className="text-2xl font-extrabold" style={{ color: heroColors.heroText }}>
            {text.options[model.preference]}
          </Text>
          <View className="flex-row items-center gap-1.5 rounded-full px-3 py-1" style={{ backgroundColor: heroColors.badge }}>
            <AppIcon name={model.resolved === 'dark' ? 'moon' : 'circle'} color={heroColors.accent} size={13} />
            <Text className="text-xs font-bold" style={{ color: heroColors.accent }}>
              {text.options[model.resolved]}
            </Text>
          </View>
        </View>

        <Text className="text-sm font-medium" style={{ color: heroColors.detail }}>
          {text.description}
        </Text>

        <View className="flex-row gap-2">
          {[model.palette.canvas, model.palette.surface, model.palette.brand, model.palette.selection].map((swatch, index) => (
            <View
              key={index}
              className="h-3 flex-1 rounded-full"
              style={{ backgroundColor: swatch, borderWidth: 1, borderColor: heroColors.badge }}
            />
          ))}
        </View>
      </View>

      <View accessibilityRole="radiogroup" accessibilityLabel={text.title} className="gap-app-small">
        {APPEARANCE_OPTIONS.map(option => {
          const selected = model.preference === option;
          return (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected }}
              onPress={() => model.choose(option)}
              className={
                'min-h-app-touch flex-row items-center gap-app-medium rounded-app-card border p-app-medium active:opacity-75 ' +
                (selected ? 'border-app-focus bg-app-selection' : 'border-app-divider bg-app-surface')
              }
            >
              <ThemeSwatch option={option} />
              <View className="flex-1 gap-0.5">
                <Text
                  className="text-app-body font-bold"
                  style={{ color: selected ? model.palette.onSelection : model.palette.text }}
                >
                  {text.options[option]}
                </Text>
                {option === 'system' ? (
                  <Text className="text-xs text-app-secondary">
                    {text.options[model.resolved]}
                  </Text>
                ) : null}
              </View>
              <View
                className="h-6 w-6 items-center justify-center rounded-full"
                style={{
                  backgroundColor: selected ? model.palette.brand : 'transparent',
                  borderWidth: selected ? 0 : 2,
                  borderColor: model.palette.border,
                }}
              >
                {selected ? <AppIcon name="check" color={model.palette.onBrand} size={14} /> : null}
              </View>
            </Pressable>
          );
        })}
      </View>

      {message ? (
        model.notice === 'saved' ? (
          <View className="flex-row items-center gap-app-small rounded-app-button bg-app-selection px-app-medium py-3">
            <AppIcon name="check" color={model.palette.onSelection} size={18} />
            <Text accessibilityLiveRegion="polite" className="flex-1 text-sm font-semibold text-app-onSelection">
              {message}
            </Text>
          </View>
        ) : (
          <View className="gap-app-small rounded-app-card border border-app-border bg-app-surface p-app-medium">
            <Text accessibilityRole="alert" accessibilityLiveRegion="polite" className="text-sm font-semibold text-app-danger">
              {message}
            </Text>
            <AppButton label={text.retry} onPress={model.reload} variant="secondary" />
          </View>
        )
      ) : null}

      <Text className="px-1 text-xs text-app-secondary">
        {text.partial}
      </Text>
    </AppScreen>
  );
}
