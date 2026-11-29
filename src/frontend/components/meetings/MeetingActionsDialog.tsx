import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import type { SavedMeeting } from '../../../backend/services/meetingService';
import { dimensions, spacing } from '../../../constants/theme';
import { meetingProgramsEn as text } from '../../../constants/strings/meetingProgramsEn';
import { useAppTheme } from '../../context/AppearanceContext';
import type { useMeetings } from '../../hooks/useMeetings';
import AppButton from '../common/AppButton';
import AppIcon, { type AppIconName } from '../common/AppIcon';
import AddMeetingTimer from './AddMeetingTimer';

function SourceAction({ title, description, icon, disabled, primary = false, onPress }: {
  readonly title: string;
  readonly description: string;
  readonly icon: AppIconName;
  readonly disabled: boolean;
  readonly primary?: boolean;
  readonly onPress: () => void;
}) {
  const { palette } = useAppTheme();
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={title + '. ' + description}
      accessibilityState={{ disabled }} disabled={disabled} onPress={onPress}
      className={'min-h-app-touch flex-row items-start gap-app-medium rounded-app-button border p-app-medium active:opacity-75 disabled:opacity-50 ' +
        (primary ? 'border-app-focus bg-app-selection' : 'border-app-divider bg-app-raised')}>
      <View className="pt-1"><AppIcon name={icon} color={palette.onSelection} size={24} /></View>
      <View className="flex-1 gap-app-small">
        <Text className="text-app-body font-bold text-app-text">{title}</Text>
        <Text className="text-sm text-app-secondary">{description}</Text>
      </View>
      <AppIcon name="chevronRight" color={palette.secondary} size={18} />
    </Pressable>
  );
}

export default function MeetingActionsDialog({ model, meeting, close }: {
  readonly model: ReturnType<typeof useMeetings>;
  readonly meeting: SavedMeeting | null;
  readonly close: () => void;
}) {
  const [adding, setAdding] = useState(false);
  const { palette } = useAppTheme();
  return (
    <Modal visible transparent animationType="slide" supportedOrientations={['portrait', 'landscape']} onRequestClose={close}>
      <SafeAreaView className="flex-1 bg-black/60">
        <ScrollView keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ flexGrow: 1, justifyContent: 'flex-end', padding: spacing.medium }}>
          <View accessibilityViewIsModal style={{ width: '100%', maxWidth: dimensions.contentWidth, alignSelf: 'center' }}>
            {adding && meeting ? (
              <AddMeetingTimer save={(title, minutes) => model.addTimer(meeting, title, minutes)} close={close} />
            ) : (
              <View className="gap-app-large rounded-app-card border border-app-divider bg-app-surface p-app-large">
                <View className="flex-row items-start gap-app-small">
                  <View className="flex-1 gap-app-small">
                    <Text accessibilityRole="header" className="text-app-title font-bold text-app-text">{text.addOrImport}</Text>
                    <Text className="text-app-body text-app-secondary">{text.actionsIntro}</Text>
                    <Text className="text-sm font-semibold text-app-onSelection">{text.types[model.meetingType]}</Text>
                  </View>
                  <Pressable accessibilityRole="button" accessibilityLabel={text.cancel} onPress={close}
                    className="min-h-app-touch min-w-app-touch items-center justify-center rounded-app-button bg-app-raised active:opacity-75">
                    <AppIcon name="close" color={palette.secondary} size={20} />
                  </Pressable>
                </View>
                <View className="gap-app-small">
                  <Text accessibilityRole="header" className="text-app-body font-bold text-app-text">{text.importHeading}</Text>
                  <SourceAction title={text.onlineSource} icon="globe" primary
                    description={text.onlineDescription[model.meetingType]}
                    disabled={!model.online.ready || model.online.busy}
                    onPress={() => { close(); model.online.run(); }} />
                  {!model.online.ready ? <Text className="text-sm text-app-secondary">{text.profileNeeded}</Text> : null}
                  <SourceAction title={text.pdfSource} icon="document" description={text.pdfDescription}
                    disabled={model.online.busy} onPress={() => { close(); model.importPdf(); }} />
                </View>
                <View className="gap-app-small border-t border-app-divider pt-app-medium">
                  <Text accessibilityRole="header" className="text-app-body font-bold text-app-text">{text.customizeHeading}</Text>
                  <SourceAction title={text.addTimer} icon="plus"
                    description={meeting ? text.addTimerDescription : text.noProgramDescription}
                    disabled={!meeting || model.online.busy} onPress={() => setAdding(true)} />
                </View>
                <AppButton label={text.cancel} variant="secondary" onPress={close} />
              </View>
            )}
          </View>
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}
