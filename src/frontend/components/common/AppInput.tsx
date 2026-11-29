import { useState } from 'react';
import { TextInput, type TextInputProps } from 'react-native';

import { useAppTheme } from '../../context/AppearanceContext';

export default function AppInput({
  style,
  onFocus,
  onBlur,
  editable = true,
  ...props
}: Omit<TextInputProps, 'className'>) {
  const { palette } = useAppTheme();
  const [focused, setFocused] = useState(false);

  return (
    <TextInput
      placeholderTextColor={palette.secondary}
      selectionColor={palette.brand}
      {...props}
      className="min-h-app-touch rounded-app-button border border-app-border bg-app-surface p-app-medium text-app-body text-app-text"
      editable={editable}
      onFocus={event => { setFocused(true); onFocus?.(event); }}
      onBlur={event => { setFocused(false); onBlur?.(event); }}
      style={[{
        borderColor: focused ? palette.focus : palette.border,
        backgroundColor: editable ? palette.surface : palette.disabledSurface,
        color: editable ? palette.text : palette.disabled,
      }, style]}
    />
  );
}
