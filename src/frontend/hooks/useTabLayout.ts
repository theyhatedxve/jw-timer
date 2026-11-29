import { useMemo } from 'react';
import { useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { dimensions, spacing, typography } from '../../constants/theme';
import { useAppTheme } from '../context/AppearanceContext';
import { styles } from '../styles/navigation/tabs.styles';

export function useTabLayout() {
  const { palette } = useAppTheme();
  const { width, fontScale } = useWindowDimensions();
  const insets = useSafeAreaInsets();
  const useRail = width >= dimensions.navigationRailBreakpoint;
  // Reserve icon, scaled label, inner padding, item margins and label gap.
  const height = Math.max(64, 32 + typography.navigationLineHeight * fontScale + 20) + insets.bottom;
  const barStyle = useMemo(() => [
    styles.bar,
    { backgroundColor: palette.surface, borderColor: palette.divider },
    useRail ? { width: dimensions.navigationRailWidth } : { height },
  ], [height, palette.surface, palette.divider, useRail]);

  return { useRail, barStyle };
}
