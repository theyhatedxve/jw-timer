import Constants from 'expo-constants';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, Image, ScrollView, StyleSheet, Text, View, useColorScheme } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { appearancePalettes } from '../../../constants/appearanceTheme';
import { dimensions, spacing, typography } from '../../../constants/theme';
import { startupEn as text } from '../../../constants/strings/startupEn';

export default function StartupLoadingScreen({ scheme }: {
  readonly scheme?: 'light' | 'dark';
}) {
  const systemScheme = useColorScheme();
  const resolved = scheme ?? (systemScheme === 'dark' ? 'dark' : 'light');
  const palette = appearancePalettes[resolved];
  const version = Constants.expoConfig?.version;
  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: palette.canvas }]}>
      <StatusBar style={resolved === 'dark' ? 'light' : 'dark'} />
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.brand}>
          <Image source={require('../../../../assets/app-icon.png')} accessible={false}
            resizeMode="contain" style={styles.logo} />
          <Text accessibilityRole="header" style={[styles.title, { color: palette.text }]}>
            {Constants.expoConfig?.name ?? text.appName}
          </Text>
          <ActivityIndicator size="large" color={palette.brand} accessibilityLabel={text.loading} />
          <Text accessibilityLiveRegion="polite" style={[styles.message, { color: palette.secondary }]}>
            {text.loading}
          </Text>
        </View>
      </ScrollView>
      <Text style={[styles.version, { color: palette.secondary }]}>
        {version ? text.version(version) : text.versionUnavailable}
      </Text>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  content: { flexGrow: 1, justifyContent: 'center', padding: spacing.large },
  brand: { alignSelf: 'center', width: '100%', maxWidth: dimensions.contentWidth, alignItems: 'center', gap: spacing.medium },
  logo: { width: spacing.large * 4, height: spacing.large * 4, borderRadius: spacing.large },
  title: { fontSize: typography.title, fontWeight: '700', textAlign: 'center' },
  message: { fontSize: typography.body, lineHeight: typography.bodyLineHeight, textAlign: 'center' },
  version: { paddingHorizontal: spacing.large, paddingVertical: spacing.medium, fontSize: typography.supporting, textAlign: 'center' },
});
