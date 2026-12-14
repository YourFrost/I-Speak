import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

export const REMINDER_SUPPORTED = true;
const CHANNEL = 'daily';

/** À appeler au démarrage : affiche aussi le rappel quand l'appli est ouverte. */
export function initNotifications(): void {
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

/** Planifie (ou remplace) le rappel quotidien. Renvoie 'denied' si la permission est refusée. */
export async function enableReminder(hour: number, minute: number): Promise<'ok' | 'denied'> {
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync(CHANNEL, {
      name: 'Rappel quotidien',
      // L'enum est exporté par `export *` : la règle import/namespace ne le voit pas (faux positif).
      // eslint-disable-next-line import/namespace
      importance: Notifications.AndroidImportance.DEFAULT,
    });
  }
  let perm = await Notifications.getPermissionsAsync();
  if (!perm.granted) perm = await Notifications.requestPermissionsAsync();
  if (!perm.granted) return 'denied';
  await Notifications.cancelAllScheduledNotificationsAsync();
  await Notifications.scheduleNotificationAsync({
    content: {
      title: 'I-Speak',
      body: 'Ta session du jour t’attend : quelques minutes suffisent.',
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DAILY,
      hour,
      minute,
      channelId: CHANNEL,
    },
  });
  return 'ok';
}

export async function disableReminder(): Promise<void> {
  await Notifications.cancelAllScheduledNotificationsAsync();
}
