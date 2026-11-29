import { Fragment, useState } from 'react';
import { Pressable, Text, View } from 'react-native';

import type { MeetingPartDraft, MeetingSectionDraft } from '../../../backend/domain/meetings/meeting.types';
import { meetingProgramsEn as text } from '../../../constants/strings/meetingProgramsEn';
import { useAppTheme } from '../../context/AppearanceContext';
import AppIcon from '../common/AppIcon';
import MeetingPartEditor from './MeetingPartEditor';

export default function MeetingAgenda({
  sections, save, remove,
}: {
  readonly sections: readonly MeetingSectionDraft[];
  readonly save: (sectionIndex: number, partIndex: number, part: MeetingPartDraft) => string | null;
  readonly remove: (sectionIndex: number, partIndex: number) => string | null;
}) {
  const { palette } = useAppTheme();
  const [editing, setEditing] = useState<string | null>(null);

  return (
    <View className="gap-app-medium">
      {sections.map((section, sectionIndex) => {
        const offset = sections.slice(0, sectionIndex).reduce((count, value) => count + value.parts.length, 0);
        return (
          <View key={section.id ?? sectionIndex} className="gap-app-small">
            <Text accessibilityRole="header" className="text-sm font-semibold text-app-secondary">
              {section.title}
            </Text>
            {section.parts.map((part, index) => {
              const duration = part.isTimed ? text.clock(part.durationSeconds) : text.untimed;
              const key = part.id ?? sectionIndex + ':' + index;
              return (
                <Fragment key={key}>
                  <Pressable
                    accessibilityRole="button"
                    accessibilityHint={text.editPartHint}
                    accessibilityLabel={part.title + '. ' + (part.isTimed ? text.allotted(duration) : text.untimed)}
                    accessibilityState={{ expanded: editing === key }}
                    onPress={() => setEditing(current => current === key ? null : key)}
                    className="min-h-app-touch flex-row items-center gap-app-small rounded-app-card border border-app-divider bg-app-surface p-app-medium active:opacity-75"
                  >
                    <View accessible={false} className="min-w-8 items-center justify-center rounded-app-button bg-app-selection p-1">
                      <Text className="text-xs font-bold text-app-onSelection">{String(offset + index + 1).padStart(2, '0')}</Text>
                    </View>
                    <View className="flex-1 gap-1">
                      <Text className="text-app-body font-semibold text-app-text">{part.title}</Text>
                      <Text className="text-sm tabular-nums text-app-secondary">{part.isTimed ? text.allotted(duration) : text.untimed}</Text>
                    </View>
                    <AppIcon name={editing === key ? 'chevronUp' : 'chevronRight'} color={palette.onSelection} size={20} />
                  </Pressable>
                  {editing === key ? (
                    <MeetingPartEditor
                      part={part}
                      save={value => save(sectionIndex, index, value)}
                      remove={() => remove(sectionIndex, index)}
                      close={() => setEditing(null)}
                    />
                  ) : null}
                </Fragment>
              );
            })}
          </View>
        );
      })}
    </View>
  );
}
