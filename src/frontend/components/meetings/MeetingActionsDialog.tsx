import { useState } from 'react';
import { Modal, Pressable, ScrollView, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { SavedMeeting } from '../../../backend/services/meetingService';
import { meetingProgramsEn as text } from '../../../constants/strings/meetingProgramsEn';
import { dimensions, spacing } from '../../../constants/theme';
import { useAppTheme } from '../../context/AppearanceContext';
import type { useMeetings } from '../../hooks/useMeetings';
import AppIcon, { type AppIconName } from '../common/AppIcon';
import AddMeetingTimer from './AddMeetingTimer';

function ActionRow({
  title,
  description,
  icon,
  disabled,
  featured = false,
  divider = false,
  onPress,
}: {
  readonly title: string;
  readonly description: string;
  readonly icon: AppIconName;
  readonly disabled: boolean;
  readonly featured?: boolean;
  readonly divider?: boolean;
  readonly onPress: () => void;
}) {
  const { palette } = useAppTheme();

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${title}. ${description}`}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      className={
        'min-h-app-touch flex-row items-center gap-3.5 py-3.5 active:opacity-75 disabled:opacity-45 ' +
        (featured
          ? 'rounded-app-card bg-app-selection px-app-medium'
          : (divider ? 'border-t border-app-divider ' : '') + 'px-1')
      }
    >
      <View
        className={
          'h-10 w-10 items-center justify-center rounded-full ' +
          (featured ? 'bg-app-surface' : 'bg-app-raised')
        }
      >
        <AppIcon
          name={icon}
          color={featured ? palette.onSelection : palette.brand}
          size={20}
        />
      </View>

      <View className="flex-1 gap-0.5">
        <Text
          className={
            'text-app-body font-semibold ' +
            (featured ? 'text-app-onSelection' : 'text-app-text')
          }
        >
          {title}
        </Text>
        <Text className="text-xs leading-4 text-app-secondary">
          {description}
        </Text>
      </View>

      <AppIcon
        name="chevronRight"
        color={featured ? palette.onSelection : palette.secondary}
        size={18}
      />
    </Pressable>
  );
}

export default function MeetingActionsDialog({
  model,
  meeting,
  close,
}: {
  readonly model: ReturnType<typeof useMeetings>;
  readonly meeting: SavedMeeting | null;
  readonly close: () => void;
}) {
  const [adding, setAdding] = useState(false);
  const { palette } = useAppTheme();
  const insets = useSafeAreaInsets();
  const addTimerTitle = text.addTimer.replace(/^\+\s*/, '');

  return (
    <Modal
      visible
      transparent
      animationType="slide"
      supportedOrientations={['portrait', 'landscape']}
      onRequestClose={close}
    >
      <View className="flex-1 justify-end bg-black/55">
        <Pressable
          accessible={false}
          importantForAccessibility="no-hide-descendants"
          className="flex-1"
          onPress={close}
        />

        <View
          accessibilityViewIsModal
          style={{
            width: '100%',
            maxWidth: dimensions.contentWidth,
            alignSelf: 'center',
            paddingBottom: Math.max(insets.bottom, spacing.medium),
            paddingLeft: Math.max(insets.left, spacing.large),
            paddingRight: Math.max(insets.right, spacing.large),
          }}
          className="max-h-[88%] rounded-t-[28px] border-t border-app-divider bg-app-surface pt-3"
        >
          <View
            accessible={false}
            importantForAccessibility="no-hide-descendants"
            className="mb-3 h-1 w-10 self-center rounded-full bg-app-divider"
          />

          <ScrollView
            bounces={false}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            {adding && meeting ? (
              <AddMeetingTimer
                save={(title, minutes) => model.addTimer(meeting, title, minutes)}
                close={close}
              />
            ) : (
              <View className="gap-5 pb-1">
                <View className="flex-row items-start gap-3">
                  <View className="flex-1 gap-1.5">
                    <View className="flex-row flex-wrap items-center gap-2">
                      <Text
                        accessibilityRole="header"
                        className="text-xl font-bold leading-7 text-app-text"
                      >
                        {text.addOrImport}
                      </Text>
                      <View className="rounded-full bg-app-selection px-2.5 py-0.5">
                        <Text className="text-xs font-semibold text-app-onSelection">
                          {text.types[model.meetingType]}
                        </Text>
                      </View>
                    </View>
                    <Text className="text-sm text-app-secondary">
                      {text.actionsIntro}
                    </Text>
                  </View>

                  <Pressable
                    accessibilityRole="button"
                    accessibilityLabel={text.cancel}
                    onPress={close}
                    className="min-h-app-touch min-w-app-touch items-center justify-center rounded-full bg-app-raised active:opacity-75"
                  >
                    <AppIcon name="close" color={palette.secondary} size={20} />
                  </Pressable>
                </View>

                <View className="gap-2">
                  <ActionRow
                    title={text.onlineSource}
                    icon="globe"
                    featured
                    description={text.onlineDescription[model.meetingType]}
                    disabled={!model.online.ready || model.online.busy}
                    onPress={() => {
                      close();
                      model.online.run();
                    }}
                  />
                  {!model.online.ready ? (
                    <Text className="px-1 text-xs text-app-secondary">
                      {text.profileNeeded}
                    </Text>
                  ) : null}

                  <View className="pt-1">
                    <ActionRow
                      title={text.pdfSource}
                      icon="document"
                      description={text.pdfDescription}
                      disabled={model.online.busy}
                      onPress={() => {
                        close();
                        model.importPdf();
                      }}
                    />
                    <ActionRow
                      title={addTimerTitle}
                      icon="plus"
                      divider
                      description={meeting ? text.addTimerDescription : text.noProgramDescription}
                      disabled={!meeting || model.online.busy}
                      onPress={() => setAdding(true)}
                    />
                  </View>
                </View>
              </View>
            )}
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
}
