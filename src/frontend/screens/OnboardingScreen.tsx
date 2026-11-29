import { useCallback, useRef, useState } from 'react';
import {
  AccessibilityInfo, BackHandler, Image, ScrollView, StyleSheet,
  Text, useWindowDimensions, View,
} from 'react-native';
import type { ScrollViewInstance } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { useFocusEffect } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

import { onboardingEn as text } from '../../constants/strings/onboardingEn';
import { dimensions, spacing, typography } from '../../constants/theme';
import type { RootStackParamList } from '../navigation/types';
import { useAppTheme } from '../context/AppearanceContext';
import { useOnboarding } from '../context/OnboardingContext';
import AppButton from '../components/common/AppButton';

type Props = NativeStackScreenProps<RootStackParamList, 'Onboarding'>;
const READY_STEP = 3;
const STEP_COUNT = READY_STEP + 1;
const artwork = {
  light: [
    require('../assets/illustrations/light/onboarding-welcome.png'),
    require('../assets/illustrations/light/onboarding-meetings.png'),
    require('../assets/illustrations/light/onboarding-timer.png'),
    require('../assets/illustrations/light/onboarding-setup.png'),
  ],
  dark: [
    require('../assets/illustrations/dark/onboarding-welcome.png'),
    require('../assets/illustrations/dark/onboarding-meetings.png'),
    require('../assets/illustrations/dark/onboarding-timer.png'),
    require('../assets/illustrations/dark/onboarding-setup.png'),
  ],
} as const;

export default function OnboardingScreen({ navigation }: Props) {
  const [step, setStep] = useState(0);
  const [saveError, setSaveError] = useState(false);
  const scroll = useRef<ScrollViewInstance>(null);
  const { palette, resolved } = useAppTheme();
  const { complete } = useOnboarding();
  const { width, height, fontScale } = useWindowDimensions();
  const landscape = width >= 640 && width > height && fontScale <= 1.3;
  const [artworkWidth, setArtworkWidth] = useState<number | null>(null);
  const imageSource = artwork[resolved][step];
  const imageAsset = Image.resolveAssetSource(imageSource);
  const assetWidth = imageAsset?.width;
  const assetHeight = imageAsset?.height;
  const imageRatio = typeof assetWidth === 'number' && Number.isFinite(assetWidth) && assetWidth > 0 &&
    typeof assetHeight === 'number' && Number.isFinite(assetHeight) && assetHeight > 0
    ? assetWidth / assetHeight : 1080 / 620;
  const availableWidth = Math.max(0, Math.min(width - spacing.large * 2, landscape ? 960 : dimensions.contentWidth));
  const initialArtworkWidth = landscape ? (availableWidth - spacing.large) / 2 : availableWidth;
  const imageWidth = artworkWidth ?? initialArtworkWidth;
  const welcome = step === 0;
  const ready = step === READY_STEP;
  const slide = text.steps[step === 1 ? 0 : 1];
  const title = welcome ? text.consoleWelcome : ready ? text.readyTitle : slide.title.replace('\n', ' ');
  const body = welcome ? text.consoleBody : ready ? text.readyBody : slide.body;

  const move = useCallback((target: number) => {
    setStep(Math.max(0, Math.min(READY_STEP, target)));
    setSaveError(false);
    scroll.current?.scrollTo({ y: 0, animated: false });
  }, []);

  useFocusEffect(useCallback(() => {
    AccessibilityInfo.announceForAccessibility(text.step(step + 1, STEP_COUNT) + '. ' + title);
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      if (step === 0) return false;
      move(step - 1);
      return true;
    });
    return () => subscription.remove();
  }, [step, title, move]));

  function later() {
    if (!complete()) setSaveError(true);
  }

  return (
    <SafeAreaView style={[styles.screen, { backgroundColor: palette.canvas }]}>
      <StatusBar style={resolved === 'dark' ? 'light' : 'dark'} />
      <ScrollView ref={scroll} contentContainerStyle={styles.scroll} keyboardShouldPersistTaps="handled">
        <View style={[styles.content, landscape && styles.wide]}>
          <View style={[styles.main, landscape && styles.columns]}>
            <View style={[styles.art, landscape && styles.column]}
              onLayout={event => {
                const measuredWidth = event.nativeEvent.layout.width;
                setArtworkWidth(previous => previous === measuredWidth ? previous : measuredWidth);
              }}>
              <Image source={imageSource} accessible={false} resizeMode="contain"
                style={{ width: imageWidth, height: imageWidth / imageRatio }} />
            </View>
            <View style={[styles.copy, landscape && styles.column]}>
              <Text accessibilityRole="header" style={[styles.title, { color: palette.text }]}>{title}</Text>
              <Text style={[styles.body, { color: palette.secondary }]}>{body}</Text>
            </View>
          </View>
        </View>
        <View style={styles.footer}>
          <View accessible accessibilityRole="adjustable" accessibilityLabel={text.progress}
            accessibilityValue={{ min: 1, max: STEP_COUNT, now: step + 1, text: text.step(step + 1, STEP_COUNT) }}
            accessibilityActions={[{ name: 'increment', label: text.next }, { name: 'decrement', label: text.back }]}
            onAccessibilityAction={event => {
              if (event.nativeEvent.actionName === 'increment') move(step + 1);
              if (event.nativeEvent.actionName === 'decrement') move(step - 1);
            }} style={styles.dots}>
            {[0, 1, 2, 3].map(index => (
              <View key={index} style={[styles.dot, {
                width: index === step ? 24 : 8,
                backgroundColor: index === step ? palette.brand : palette.border,
              }]} />
            ))}
          </View>
          {ready ? (
            <>
              {saveError ? <Text accessibilityRole="alert" style={[styles.body, { color: palette.danger }]}>{text.saveError}</Text> : null}
              <AppButton label={text.setup} onPress={() => navigation.navigate('SetupProfile')} />
              <AppButton label={text.later} onPress={later} variant="secondary" />
            </>
          ) : <AppButton label={welcome ? text.getStarted : text.next} onPress={() => move(step + 1)} />}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1 },
  scroll: { flexGrow: 1, padding: spacing.large, gap: spacing.large },
  content: { flexGrow: 1, width: '100%', maxWidth: dimensions.contentWidth, alignSelf: 'center', justifyContent: 'center' },
  wide: { maxWidth: 960 },
  main: { gap: spacing.large, paddingVertical: spacing.large },
  columns: { flexDirection: 'row', alignItems: 'center' },
  column: { flex: 1, minWidth: 0 },
  art: { alignSelf: 'stretch', minWidth: 0, overflow: 'hidden' },
  copy: { gap: spacing.medium },
  title: { fontSize: typography.title, lineHeight: 36, fontWeight: '800' },
  body: { fontSize: typography.body, lineHeight: typography.bodyLineHeight },
  footer: { width: '100%', maxWidth: dimensions.contentWidth, alignSelf: 'center', gap: spacing.small },
  dots: { minHeight: dimensions.minimumTouchTarget, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.small },
  dot: { height: 8, borderRadius: 4 },
});
