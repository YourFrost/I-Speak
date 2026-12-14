import { fireEvent } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { join } from 'node:path';
import { bootstrap } from '@/bootstrap';
import { exportBackup } from '@/backup/backup';
import { pickBackupFile, shareBackupFile } from '@/backup/files';
import { saveProfile } from '@/db/profiles';

jest.mock('@/db/expoDb', () => {
  const { createTestDb } = jest.requireActual('@/db/testDb');
  let p: Promise<unknown> | null = null;
  return { getDb: () => (p ??= createTestDb()) };
});
jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn(),
  getAvailableVoicesAsync: jest.fn().mockResolvedValue([]),
}));
jest.mock('expo-notifications', () => ({
  setNotificationHandler: jest.fn(),
  setNotificationChannelAsync: jest.fn(),
  getPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
  requestPermissionsAsync: jest.fn().mockResolvedValue({ granted: true }),
  cancelAllScheduledNotificationsAsync: jest.fn(),
  scheduleNotificationAsync: jest.fn(),
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { DAILY: 'daily' },
}));
jest.mock('@/backup/files', () => ({ shareBackupFile: jest.fn(), pickBackupFile: jest.fn() }));

const root = join(__dirname, '../app');

describe('réglages', () => {
  it('thème, durée, rappel, export, import (valide et invalide), remise à zéro', async () => {
    const { db } = await bootstrap();
    await saveProfile(db, {
      lang: 'it',
      goal: 'voyage',
      level: 'debutant',
      dailyMinutes: 10,
      placementDone: true,
      createdAt: 0,
    });
    const view = await renderRouter(root, { initialUrl: '/settings' });
    await view.findByText('Réglages');

    // Apparence et durée sont enregistrées.
    await fireEvent.press(view.getByText('Sombre'));
    await fireEvent.press(view.getByText('15 minutes'));
    await view.findByText('15 minutes');
    expect(
      (await db.get<{ value: string }>("SELECT value FROM app_settings WHERE key='theme'"))?.value,
    ).toBe('dark');
    expect(
      (await db.get<{ daily_minutes: number }>('SELECT daily_minutes FROM profiles'))
        ?.daily_minutes,
    ).toBe(15);

    // Rappel : heure invalide refusée, heure valide programmée (sur natif).
    await fireEvent.changeText(view.getByLabelText('Heure du rappel'), '25:99');
    await fireEvent.press(view.getByText('Activer le rappel'));
    expect(await view.findByText(/Heure invalide/)).toBeTruthy();
    await fireEvent.changeText(view.getByLabelText('Heure du rappel'), '8:30');
    await fireEvent.press(view.getByText('Activer le rappel'));
    expect(await view.findByText(/Rappel quotidien programmé à 08:30/)).toBeTruthy();
    expect(
      (
        await db.get<{ value: string }>(
          "SELECT value FROM app_settings WHERE key='reminder.enabled'",
        )
      )?.value,
    ).toBe('1');

    // Export.
    await fireEvent.press(view.getByText('Exporter ma progression'));
    await view.findByText(/Sauvegarde créée/);
    const exported = (shareBackupFile as jest.Mock).mock.calls[0][0] as string;
    expect(JSON.parse(exported)).toMatchObject({ app: 'i-speak', format: 1 });

    // Import d'un fichier invalide : message clair, rien de modifié.
    (pickBackupFile as jest.Mock).mockResolvedValueOnce('ceci n’est pas du json');
    await fireEvent.press(view.getByText('Importer une sauvegarde'));
    expect(await view.findByText(/pas une sauvegarde I-Speak/)).toBeTruthy();

    // Import valide : confirmation puis fusion.
    (pickBackupFile as jest.Mock).mockResolvedValueOnce(JSON.stringify(await exportBackup(db)));
    await fireEvent.press(view.getByText('Importer une sauvegarde'));
    await fireEvent.press(await view.findByText('Fusionner (garder le plus récent)'));
    expect(await view.findByText(/Import terminé/)).toBeTruthy();

    // Remise à zéro de la langue : confirmation, puis retour à l'onboarding.
    await fireEvent.press(view.getByText('Effacer ma progression (Italien)'));
    await fireEvent.press(await view.findByText('Oui, tout effacer'));
    expect(await view.findByText('Étape 1 sur 4')).toBeTruthy();
    expect(await db.get('SELECT * FROM profiles')).toBeNull();
  }, 30_000);
});
