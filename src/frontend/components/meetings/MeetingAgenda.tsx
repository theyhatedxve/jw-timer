import { Fragment, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import type { MeetingPartDraft, MeetingSectionDraft } from '../../../backend/domain/meetings/meeting.types';
import { meetingProgramsEn as text } from '../../../constants/strings/meetingProgramsEn';
import { useAppTheme } from '../../context/AppearanceContext';
import AppIcon from '../common/AppIcon';
import MeetingPartEditor from './MeetingPartEditor';

interface Props {
  readonly sections: readonly MeetingSectionDraft[];
  readonly editingActions?: {
    readonly save: (sectionIndex: number, partIndex: number, part: MeetingPartDraft) => string | null;
    readonly remove: (sectionIndex: number, partIndex: number) => string | null;
  };
  readonly visitPartId?: string;
}

export default function MeetingAgenda({ sections, editingActions, visitPartId }: Props) {
  const { palette } = useAppTheme();
  const [editing, setEditing] = useState<string | null>(null);

  return (
    <View className="gap-6">
      {sections.map((section, sectionIndex) => (
        <View key={section.id ?? sectionIndex} className="gap-2">
          <Text accessibilityRole="header" className="px-1 text-sm font-bold text-app-text">
            {section.title}
          </Text>

          <View className="overflow-hidden rounded-app-card border border-app-divider bg-app-surface">
            {section.parts.map((part, index) => {
              const duration = part.isTimed ? text.clock(part.durationSeconds) : text.untimed;
              const key = part.id ?? `${sectionIndex}:${index}`;
              const durationLabel = part.isTimed ? text.allotted(duration) : text.untimed;
              const label = `${part.title}. ${durationLabel}`;
              const isVisit = visitPartId !== undefined && part.id === visitPartId;
              const dividerClass = index > 0 ? 'border-t border-app-divider ' : '';

              if (!editingActions) {
                return (
                  <View
                    key={key}
                    accessible
                    accessibilityLabel={label}
                    className={
                      dividerClass +
                      'min-h-app-touch flex-row items-center gap-3 px-app-medium py-3.5 ' +
                      (isVisit ? 'bg-app-selection' : '')
                    }
                  >
                    <Text
                      className={
                        'flex-1 text-app-body font-medium ' +
                        (isVisit ? 'text-app-onSelection' : 'text-app-text')
                      }
                    >
                      {part.title}
                    </Text>
                    <Text
                      className={
                        'text-sm font-semibold tabular-nums ' +
                        (isVisit ? 'text-app-onSelection' : 'text-app-secondary')
                      }
                    >
                      {duration}
                    </Text>
                  </View>
                );
              }

              const isExpanded = editing === key;
              return (
                <Fragment key={key}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityHint={text.editPartHint}
                    accessibilityLabel={label}
                    accessibilityState={{ expanded: isExpanded }}
                    onPress={() => setEditing(current => current === key ? null : key)}
                    className={
                      dividerClass +
                      'min-h-app-touch flex-row items-center gap-3 px-app-medium py-3.5 active:bg-app-raised'
                    }
                  >
                    <Text className="flex-1 text-app-body font-medium text-app-text">
                      {part.title}
                    </Text>
                    <Text className="text-sm font-semibold tabular-nums text-app-secondary">
                      {duration}
                    </Text>
                    <AppIcon
                      name={isExpanded ? 'chevronUp' : 'chevronRight'}
                      color={palette.secondary}
                      size={18}
                    />
                  </Pressable>
                  {isExpanded ? (
                    <View className="border-t border-app-divider bg-app-raised p-app-medium">
                      <MeetingPartEditor
                        part={part}
                        save={value => editingActions.save(sectionIndex, index, value)}
                        remove={() => editingActions.remove(sectionIndex, index)}
                        close={() => setEditing(null)}
                      />
                    </View>
                  ) : null}
                </Fragment>
              );
            })}
          </View>
        </View>
      ))}
    </View>
  );
}
