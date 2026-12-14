import { renderRouter } from 'expo-router/testing-library';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { bootstrap } from '@/bootstrap';
import { saveProfile } from '@/db/profiles';

// Mock de la base : SQLite en mémoire à la place d'expo-sqlite.
jest.mock('@/db/expoDb', () => {
  const { createTestDb } = jest.requireActual('@/db/testDb');
  let p: Promise<unknown> | null = null;
  return { getDb: () => (p ??= createTestDb()) };
});
jest.mock('expo-speech', () => ({
  speak: jest.fn(),
  stop: jest.fn(),
  getAvailableVoicesAsync: jest.fn().mockResolvedValue([{ identifier: 'it', language: 'it-IT' }]),
}));

describe('routes réelles (dossier app/)', () => {
  it('premier lancement : l’accueil redirige vers l’onboarding', async () => {
    const view = await renderRouter(join(__dirname, '../app'), { initialUrl: '/' });
    expect(await view.findByText('Langue')).toBeTruthy();
    expect(view.getByText('Étape 1 sur 4')).toBeTruthy();
    expect(view.queryByText(/Unmatched/i)).toBeNull();
  });

  it('avec un profil, l’accueil propose de commencer la session', async () => {
    const base = await bootstrap();
    await saveProfile(base.db, {
      lang: 'it',
      goal: 'voyage',
      level: 'debutant',
      dailyMinutes: 10,
      placementDone: true,
      createdAt: 0,
    });
    const view = await renderRouter(join(__dirname, '../app'), { initialUrl: '/' });
    expect(await view.findByText('Commencer la session')).toBeTruthy();
    expect(view.getByText('Réglages')).toBeTruthy();
  });

  it('toutes les routes déclarées existent (pas de « Unmatched Route »)', async () => {
    const base = await bootstrap();
    await saveProfile(base.db, {
      lang: 'it',
      goal: 'voyage',
      level: 'notions',
      dailyMinutes: 10,
      placementDone: false,
      createdAt: 0,
    });
    for (const [url, text] of [
      ['/settings', 'Réglages'],
      ['/about', /Version/],
      ['/onboarding', /Étape/],
    ] as const) {
      const view = await renderRouter(join(__dirname, '../app'), { initialUrl: url });
      expect(await view.findByText(text)).toBeTruthy();
      expect(view.queryByText(/Unmatched/i)).toBeNull();
      view.unmount();
    }
  });
});

describe('garde-fous de structure', () => {
  it('src/app ne doit pas exister (Expo Router le prendrait pour racine des routes)', () => {
    expect(existsSync(join(__dirname, '../src/app'))).toBe(false);
  });
});
