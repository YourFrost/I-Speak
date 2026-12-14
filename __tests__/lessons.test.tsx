import { fireEvent } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { join } from 'node:path';
import { bootstrap } from '@/bootstrap';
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

describe('leçons et notes', () => {
  it('liste leçons, grammaire, faux amis ; badge « à relire » ; dépli', async () => {
    const { db } = await bootstrap();
    await saveProfile(db, {
      lang: 'it',
      goal: 'voyage',
      level: 'debutant',
      dailyMinutes: 10,
      placementDone: true,
      createdAt: 0,
    });
    const view = await renderRouter(join(__dirname, '../app'), { initialUrl: '/lessons' });
    await view.findByText('Prononciation test');
    expect(view.getAllByText('à relire')).toHaveLength(1); // seule la leçon n'est pas relue
    await fireEvent.press(view.getByTestId('fold-ff1'));
    await view.findByText('camera = chambre');
  });
});
