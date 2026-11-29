import { useEffect } from 'react';
import { AccessibilityInfo, ScrollView, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTutorial } from '../../context/TutorialContext';
import AppButton from '../common/AppButton';

export default function TutorialCoachmark() {
  const tour = useTutorial();
  const { height } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const lesson = tour.lessons[tour.index];
  useEffect(() => {
    if (tour.active && lesson) AccessibilityInfo.announceForAccessibility(lesson.title + '. ' + lesson.body);
  }, [tour.active, lesson]);
  if (!tour.active || !lesson) return null;
  return (
    <ScrollView keyboardShouldPersistTaps="handled" style={{ maxHeight: height * 0.46, flexGrow: 0 }}
      contentContainerStyle={{ padding: 16, paddingBottom: Math.max(16, insets.bottom), gap: 8 }}
      className="border-t border-app-focus bg-app-selection">
      <Text className="text-xs font-semibold text-app-onSelection">{'Tap tour ' + (tour.index + 1) + ' of ' + tour.lessons.length}</Text>
      <Text accessibilityRole="header" className="text-app-body font-bold text-app-text">{lesson.title}</Text>
      <Text className="text-sm text-app-secondary">{lesson.body}</Text>
      {tour.failed ? <Text accessibilityRole="alert" className="text-sm text-app-danger">Could not save completion. Retry or close for now.</Text> : null}
      <View className="flex-row flex-wrap gap-app-small">
        {tour.index > 0 ? <View className="min-w-app-stat flex-1"><AppButton variant="secondary" label="Previous" onPress={() => tour.move(tour.index - 1)} /></View> : null}
        <View className="min-w-app-stat flex-1"><AppButton label={tour.index === tour.lessons.length - 1 ? 'Finish tour' : 'Next hint'}
          onPress={tour.index === tour.lessons.length - 1 ? tour.finish : () => tour.move(tour.index + 1)} /></View>
      </View>
      <AppButton variant="secondary" label={tour.failed ? 'Close for now' : 'Skip tour'} onPress={tour.failed ? tour.later : tour.finish} />
    </ScrollView>
  );
}
