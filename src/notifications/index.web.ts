/** Pas de notifications locales planifiables dans le navigateur : disponible sur l'APK. */
export const REMINDER_SUPPORTED = false;

export function initNotifications(): void {}

export async function enableReminder(_hour: number, _minute: number): Promise<'ok' | 'denied'> {
  return 'denied';
}

export async function disableReminder(): Promise<void> {}
