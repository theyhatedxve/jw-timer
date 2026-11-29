import { useContext, useEffect, useRef, type ReactNode } from 'react';
import { View } from 'react-native';
import { useIsFocused } from '@react-navigation/native';
import { useTutorial } from '../../context/TutorialContext';
import { useAppTheme } from '../../context/AppearanceContext';
import { TutorialRevealContext, type TutorialNode } from './TutorialScrollView';

export default function TutorialTarget({ id, aliases = [], children, grow = false }: {
  readonly id: string;
  readonly aliases?: readonly string[];
  readonly children: ReactNode;
  readonly grow?: boolean;
}) {
  const tour = useTutorial();
  const focused = useIsFocused();
  const { palette } = useAppTheme();
  const reveal = useContext(TutorialRevealContext);
  const node = useRef<TutorialNode>(null);
  const target = tour.lessons[tour.index]?.target;
  const highlighted = tour.active && focused && (target === id || (target !== undefined && aliases.includes(target)));
  useEffect(() => {
    if (!highlighted) return;
    const frame = requestAnimationFrame(() => reveal?.(node.current));
    return () => cancelAnimationFrame(frame);
  }, [highlighted, reveal, target]);
  return <View ref={node} collapsable={false} onLayout={() => { if (highlighted) reveal?.(node.current); }}
    style={[grow ? { flex: 1, minWidth: 0 } : undefined, highlighted ? { borderWidth: 2, borderColor: palette.focus, borderRadius: 16, padding: 4 } : undefined]}>
    {children}
  </View>;
}
