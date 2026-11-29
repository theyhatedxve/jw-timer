import Constants from 'expo-constants';
import { Image, Text, View } from 'react-native';

import { aboutEn as text } from '../../constants/strings/aboutEn';
import AppScreen from '../components/common/AppScreen';
import AppIcon from '../components/common/AppIcon';
import { useAppTheme } from '../context/AppearanceContext';

export default function AboutScreen() {
  const { palette } = useAppTheme();
  const version = Constants.expoConfig?.version;

  return (
    <AppScreen>
      <View className="items-center gap-app-medium rounded-app-card bg-app-selection p-app-large">
        <Image source={require('../../../assets/app-icon.png')} accessible={false}
          resizeMode="contain" style={{ width: 88, height: 88, borderRadius: 20 }} />
        <Text accessibilityRole="header" className="text-center text-app-title font-bold text-app-text">{text.appName}</Text>
        <Text selectable className="text-center text-app-body font-semibold text-app-onSelection">
          {version ? text.version(version) : text.versionUnavailable}
        </Text>
        <Text className="text-center text-app-body text-app-secondary">{text.tagline}</Text>
      </View>

      <View className="gap-app-small py-app-small">
        <Text accessibilityRole="header" className="text-xl font-bold text-app-text">{text.purposeTitle}</Text>
        <Text className="text-app-body text-app-secondary">{text.purpose}</Text>
      </View>

      <View className="gap-app-medium">
        <Text accessibilityRole="header" className="text-xl font-bold text-app-text">{text.capabilitiesTitle}</Text>
        {text.capabilities.map(item => (
          <View key={item} className="flex-row items-start gap-app-small">
            <AppIcon name="check" color={palette.onSelection} size={20} />
            <Text className="flex-1 text-app-body text-app-text">{item}</Text>
          </View>
        ))}
      </View>

      <View className="gap-app-small rounded-app-card border border-app-divider bg-app-surface p-app-medium">
        <View className="flex-row items-center gap-app-small">
          <AppIcon name="shield" color={palette.brand} size={22} />
          <Text accessibilityRole="header" className="flex-1 text-app-body font-bold text-app-text">{text.localTitle}</Text>
        </View>
        <Text className="text-app-body text-app-secondary">{text.localBody}</Text>
      </View>

      <View className="gap-app-small py-app-small">
        <Text accessibilityRole="header" className="text-xl font-bold text-app-text">{text.projectTitle}</Text>
        <Text className="text-app-body text-app-secondary">{text.projectBody}</Text>
        <Text selectable className="text-app-body text-app-onSelection">{text.repository}</Text>
      </View>
    </AppScreen>
  );
}
