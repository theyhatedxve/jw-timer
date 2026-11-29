import { meetingRemindersEn as text } from '../../constants/strings/meetingRemindersEn';
import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { REMINDER_PREFIX } from '../domain/meetings/meetingReminders';

const CHANNEL = 'meeting-reminders';
Notifications.setNotificationHandler({ handleNotification: async () => ({
  shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false,
}) });
export const meetingNotifications = {
  async permission(request = false): Promise<boolean> {
    if (Platform.OS === 'android') await Notifications.setNotificationChannelAsync(CHANNEL, {
      // Omit sound to use Android's default; channel strings name bundled files.
      name: text.title, importance: Notifications.AndroidImportance.DEFAULT,
    });
    const existing = await Notifications.getPermissionsAsync();
    const granted = existing.granted || (request && (await Notifications.requestPermissionsAsync()).granted);
    if (!granted) return false;
    if (Platform.OS === 'android') {
      const channel = await Notifications.getNotificationChannelAsync(CHANNEL);
      return channel !== null && channel.importance !== Notifications.AndroidImportance.NONE;
    }
    return true;
  },
  async list() {
    return (await Notifications.getAllScheduledNotificationsAsync()).filter(item => item.identifier.startsWith(REMINDER_PREFIX));
  },
  cancel: (id: string) => Notifications.cancelScheduledNotificationAsync(id),
  schedule: (id: string, at: number, title: string, body: string, data: Record<string, string>) =>
    Notifications.scheduleNotificationAsync({ identifier: id,
      content: { title, body, data, sound: 'default' },
      trigger: { type: Notifications.SchedulableTriggerInputTypes.DATE, date: new Date(at), channelId: CHANNEL },
    }),
};
