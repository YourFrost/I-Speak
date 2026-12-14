import { fireEvent } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { join } from 'node:path';
import { bootstrap } from '@/bootstrap';
import { glossVariants } from '@/engine/placement/gloss';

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

const pack = require('../packs/test.pack.json') as {
  words: { lemma: string; gloss: string; rank: number }[];
};

describe('premier lancement : onboarding → test de placement → accueil', () => {
  it('enchaîne les 4 étapes, le test de placement marque des mots connus, la session les saute', async () => {
    const view = await renderRouter(join(__dirname, '../app'), { initialUrl: '/' });

    // Étape 1 : langue (le bouton est inactif tant que rien n'est choisi… sauf pack unique, présélectionné)
    await view.findByText('Étape 1 sur 4');
    await fireEvent.press(view.getByText('Suivant'));
    // Étape 2 : objectif
    await view.findByText('Étape 2 sur 4');
    await fireEvent.press(view.getByText('Voyage'));
    await fireEvent.press(view.getByText('Suivant'));
    // Étape 3 : niveau
    await view.findByText('Étape 3 sur 4');
    await fireEvent.press(view.getByText('Quelques notions'));
    await fireEvent.press(view.getByText('Suivant'));
    // Étape 4 : temps
    await view.findByText('Étape 4 sur 4');
    await fireEvent.press(view.getByText('15 minutes par jour'));
    await fireEvent.press(view.getByText('Continuer vers le test'));

    // Test de placement : l'utilisatrice connaît les 8 mots les plus fréquents.
    await fireEvent.press(await view.findByText('C’est parti'));
    for (let i = 0; i < 12 && !view.queryByText('Test terminé'); i++) {
      const w = pack.words.find((x) => view.queryByText(x.lemma));
      if (!w) {
        await view.findByText(/Question|Test terminé/);
        continue;
      }
      if (w.rank <= 8) {
        await fireEvent.changeText(
          view.getByPlaceholderText('Traduction en français'),
          glossVariants(w.gloss)[0],
        );
        await fireEvent.press(view.getByText('Valider'));
      } else {
        await fireEvent.press(view.getByText('Je ne sais pas'));
      }
    }
    expect(await view.findByText('Test terminé')).toBeTruthy();
    expect(view.getByText(/marqués? comme déjà connus?/)).toBeTruthy();

    const { db } = await bootstrap();
    const prof = await db.get<{
      goal: string;
      level: string;
      daily_minutes: number;
      placement_done: number;
    }>('SELECT * FROM profiles');
    expect(prof).toMatchObject({
      goal: 'voyage',
      level: 'notions',
      daily_minutes: 15,
      placement_done: 1,
    });
    const known = await db.get<{ n: number }>(
      "SELECT COUNT(*) n FROM word_status WHERE status='known_placement'",
    );
    expect(known!.n).toBeGreaterThan(0);
    expect(known!.n).toBeLessThanOrEqual(8); // jamais plus que ce qu'elle connaît

    // Accueil : les mots connus comptent comme retenus.
    await fireEvent.press(view.getByText('Commencer'));
    expect(await view.findByText('Commencer la session')).toBeTruthy();
    expect(view.getByText(/mots? retenus?/)).toBeTruthy();

    // La session ne propose pas de phrase entièrement connue.
    await fireEvent.press(view.getByText('Commencer la session'));
    await view.findByText(/restantes?/);
    const skipped = await db.all<{ sentence_id: string }>(
      'SELECT sentence_id FROM cards WHERE known_by_placement=1',
    );
    expect(skipped.length).toBeGreaterThan(0);
    const learned = await db.get<{ n: number }>('SELECT COUNT(*) n FROM cards WHERE state<>0');
    expect(learned!.n).toBe(0);
  });
});
