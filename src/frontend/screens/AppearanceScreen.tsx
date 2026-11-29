import { Pressable, Text, View } from 'react-native';

import { APPEARANCE_OPTIONS } from '../../backend/services/appearanceService';
import { appearanceEn as text } from '../../constants/strings/appearanceEn';
import { useAppTheme } from '../context/AppearanceContext';
import AppButton from '../components/common/AppButton';
import AppIcon from '../components/common/AppIcon';
import AppScreen from '../components/common/AppScreen';

export default function AppearanceScreen() {
  const model = useAppTheme();

  const message = model.notice === 'saved'
    ? text.saved
    : model.notice === 'load'
      ? text.loadError
      : model.notice === 'save'
        ? text.saveError
        : null;

  return (
    <AppScreen>
      <Text accessibilityRole="header" className="text-app-title font-bold text-app-text">
        {text.title}
      </Text>

      <Text className="text-app-body text-app-secondary">
        {text.description}
      </Text>

      <View accessibilityRole="radiogroup" className="gap-app-small">
        {APPEARANCE_OPTIONS.map(option => {
          const selected = model.preference === option;
          return (
            <Pressable key={option} accessibilityRole="radio" accessibilityState={{ checked: selected }}
              onPress={() => model.choose(option)}
              className={'min-h-app-touch flex-row items-center gap-app-medium rounded-app-button border p-app-medium active:opacity-75 ' + (selected ? 'border-app-focus bg-app-selection' : 'border-app-border bg-app-surface')}>
              <AppIcon name={option === 'light' ? 'circle' : option === 'dark' ? 'moon' : 'laptop'} color={selected ? model.palette.onSelection : model.palette.secondary} size={22} />
              <Text className="flex-1 text-app-body font-semibold text-app-text">{text.options[option]}</Text>
              <AppIcon name={selected ? 'selectedRadio' : 'circle'} color={selected ? model.palette.onSelection : model.palette.secondary} size={22} />
            </Pressable>
          );
        })}
      </View>

      {message ? (
        <Text
          accessibilityLiveRegion="polite"
          accessibilityRole={model.notice === 'saved' ? undefined : 'alert'}
          className={
            model.notice === 'saved'
              ? 'text-app-body text-app-text'
              : 'text-app-body text-app-danger'
          }
        >
          {message}
        </Text>
      ) : null}

      {model.notice === 'load' || model.notice === 'save' ? (
        <AppButton label={text.retry} onPress={model.reload} />
      ) : null}

      <Text className="text-app-body text-app-secondary">
        {text.partial}
      </Text>
    </AppScreen>
  );
}
