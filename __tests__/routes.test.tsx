import { renderRouter } from 'expo-router/testing-library';
import { existsSync } from 'node:fs';
import { join } from 'node:path';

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
  it('l’accueil existe et propose de commencer la session', async () => {
    const view = await renderRouter(join(__dirname, '../app'), { initialUrl: '/' });
    expect(await view.findByText('Commencer la session')).toBeTruthy();
    expect(view.queryByText(/Unmatched/i)).toBeNull();
  });
});

describe('garde-fous de structure', () => {
  it('src/app ne doit pas exister (Expo Router le prendrait pour racine des routes)', () => {
    expect(existsSync(join(__dirname, '../src/app'))).toBe(false);
  });
});
