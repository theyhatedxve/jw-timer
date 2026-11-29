import { useState, type ReactNode } from 'react';
import Constants from 'expo-constants';
import { Image, Pressable, Text, View } from 'react-native';

import { aboutEn as text } from '../../constants/strings/aboutEn';
import AppScreen from '../components/common/AppScreen';
import AppIcon, { type AppIconName } from '../components/common/AppIcon';
import { useAppTheme } from '../context/AppearanceContext';

function AboutDetails({ title, icon, children }: {
  readonly title: string;
  readonly icon: AppIconName;
  readonly children: ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const { palette } = useAppTheme();
  return (
    <View className="border-t border-app-divider">
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: open }}
        onPress={() => setOpen(value => !value)}
        className="min-h-app-touch flex-row items-center gap-app-medium py-app-medium active:opacity-75">
        <AppIcon name={icon} color={palette.onSelection} size={22} />
        <Text className="flex-1 text-app-body font-semibold text-app-text">{title}</Text>
        <AppIcon name={open ? 'chevronUp' : 'chevronDown'} color={palette.secondary} size={20} />
      </Pressable>
      {open ? <View className="gap-app-medium pb-app-large">{children}</View> : null}
    </View>
  );
}

const featureIcons: readonly AppIconName[] = ['book', 'database', 'timer', 'shield'];

export default function AboutScreen() {
  const { palette } = useAppTheme();
  const version = Constants.expoConfig?.version;

  return (
    <AppScreen>
      <View className="gap-app-large rounded-app-card bg-app-selection p-app-large">
        <View className="flex-row flex-wrap items-center gap-app-medium">
          <Image source={require('../../../assets/app-icon.png')} accessible={false}
            resizeMode="contain" style={{ width: 72, height: 72, borderRadius: 16 }} />
          <View className="min-w-app-stat flex-1 gap-app-small">
            <Text accessibilityRole="header" className="text-app-title font-bold text-app-text">{text.appName}</Text>
            <Text selectable className="text-sm font-semibold text-app-onSelection">
              {version ? text.version(version) : text.versionUnavailable}
            </Text>
          </View>
        </View>
        <Text className="text-xl font-semibold text-app-text">{text.tagline}</Text>
      </View>

      <View className="gap-app-small py-app-medium">
        <Text accessibilityRole="header" className="text-xl font-bold text-app-text">{text.purposeTitle}</Text>
        <Text className="text-app-body text-app-secondary">{text.purpose}</Text>
      </View>

      <View className="gap-app-small">
        <Text accessibilityRole="header" className="text-app-body font-bold text-app-text">{text.capabilitiesTitle}</Text>
        <View className="overflow-hidden rounded-app-card border border-app-divider bg-app-surface">
          {text.capabilities.map((item, index) => (
            <View key={item} className={'flex-row items-start gap-app-medium p-app-medium ' + (index ? 'border-t border-app-divider' : '')}>
              <View className="rounded-app-button bg-app-selection p-app-small">
                <AppIcon name={featureIcons[index] ?? 'check'} color={palette.onSelection} size={22} />
              </View>
              <View className="flex-1 gap-1">
                <Text className="text-app-body font-semibold text-app-text">{text.featureTitles[index]}</Text>
                <Text className="text-sm text-app-secondary">{item}</Text>
              </View>
            </View>
          ))}
        </View>
      </View>

      <View className="pt-app-medium">
        <AboutDetails title={text.localTitle} icon="shield">
          <Text className="text-app-body text-app-secondary">{text.localBody}</Text>
        </AboutDetails>
        <AboutDetails title={text.projectTitle} icon="book">
          <Text className="text-app-body text-app-secondary">{text.projectBody}</Text>
          <View className="gap-app-small rounded-app-button bg-app-raised p-app-medium">
            <Text className="text-sm font-semibold text-app-text">{text.repositoryLabel}</Text>
            <Text selectable className="text-sm text-app-onSelection">{text.repository}</Text>
          </View>
        </AboutDetails>
      </View>
    </AppScreen>
  );
}
