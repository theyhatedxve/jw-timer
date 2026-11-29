import { createContext, useCallback, useRef, type ComponentRef, type ReactNode } from 'react';
import { ScrollView, View, type ScrollViewProps, type ScrollViewInstance } from 'react-native';

export type TutorialNode = ComponentRef<typeof View>;
export const TutorialRevealContext = createContext<((node: TutorialNode | null) => void) | null>(null);
export default function TutorialScrollView({ children, ...props }: ScrollViewProps & {
  readonly children: ReactNode;
  readonly className?: string;
  readonly contentContainerClassName?: string;
}) {
  const scroll = useRef<ScrollViewInstance>(null);
  const content = useRef<TutorialNode>(null);
  const reveal = useCallback((node: TutorialNode | null) => {
    if (!node || !content.current) return;
    node.measureLayout(content.current, (_x, y) => scroll.current?.scrollTo({ y: Math.max(0, y - 8), animated: false }), () => {});
  }, []);
  return <ScrollView {...props} ref={scroll}>
    <TutorialRevealContext.Provider value={reveal}>
      <View ref={content} collapsable={false} style={{ width: '100%', flexGrow: 1 }}>{children}</View>
    </TutorialRevealContext.Provider>
  </ScrollView>;
}
