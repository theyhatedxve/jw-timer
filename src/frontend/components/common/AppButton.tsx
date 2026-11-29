import { Pressable, Text } from 'react-native';

interface Props {
  readonly label: string;
  readonly onPress: () => void;
  readonly disabled?: boolean;
  readonly selected?: boolean;
  readonly variant?: 'primary' | 'secondary';
}

export default function AppButton({
  label,
  onPress,
  disabled = false,
  selected = false,
  variant = 'primary',
}: Props) {
  const surface = disabled ? 'bg-app-disabledSurface '
    : selected ? 'bg-app-selection '
      : variant === 'secondary' ? 'bg-app-raised ' : 'bg-app-brand ';
  const ink = disabled ? 'text-app-disabled'
    : selected ? 'text-app-onSelection'
      : variant === 'secondary' ? 'text-app-text' : 'text-app-onBrand';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled, selected }}
      disabled={disabled}
      onPress={onPress}
      className={
        'min-h-app-touch min-w-app-touch items-center justify-center rounded-app-button px-app-medium py-app-small active:opacity-75 ' +
        surface +
        (selected ? 'border-2 border-app-focus' : variant === 'secondary' ? 'border border-app-border' : 'border border-transparent')
      }
    >
      <Text className={'text-center text-app-body font-bold ' + ink}>
        {label}
      </Text>
    </Pressable>
  );
}
