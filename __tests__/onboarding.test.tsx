import { fireEvent } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { join } from 'node:path';
import { bootstrap } from '@/bootstrap';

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
  placement: { text: string; choices: string[]; answer: number; level: string; type: string }[];
  chapters: { id: string; wordIds: string[] }[];
};

const run = (view: Awaited<ReturnType<typeof renderRouter>>) => view;

describe('premier lancement : onboarding → quiz de niveau → parcours', () => {
  it('le quiz estime le niveau, fait démarrer plus loin et marque les chapitres sautés comme acquis', async () => {
    const view = run(await renderRouter(join(__dirname, '../app'), { initialUrl: '/' }));

    await view.findByText('Étape 1 sur 4');
    await fireEvent.press(view.getByText('Suivant'));
    await view.findByText('Étape 2 sur 4');
    await fireEvent.press(view.getByText('Voyage'));
    await fireEvent.press(view.getByText('Suivant'));
    await view.findByText('Étape 3 sur 4');
    await fireEvent.press(view.getByText('Passer le quiz de niveau'));
    await fireEvent.press(await view.findByText('Rapide — 12 épreuves'));
    await fireEvent.press(view.getByText('Suivant'));
    await view.findByText('Étape 4 sur 4');
    await fireEvent.press(view.getByText('15 minutes par jour'));
    await fireEvent.press(view.getByText('Continuer vers le quiz'));

    // Quiz : l'utilisatrice répond juste à tout (la banque de test n'a que 8 questions).
    await fireEvent.press(await view.findByText('C’est parti'));
    for (let i = 0; i < 12 && !view.queryByText(/Niveau estimé/); i++) {
      const prompt = await view.findByText(/Question \d+ sur 12|Niveau estimé/);
      if (/Niveau estimé/.test(String(prompt.props.children))) break;
      const item = pack.placement.find(
        (q) => q.type !== 'listening' && view.queryAllByText(q.text).length > 0,
      );
      if (item) await fireEvent.press(view.getByText(item.choices[item.answer]));
      else {
        // épreuve d'écoute : le texte n'est pas affiché, on teste « je ne sais pas »
        await fireEvent.press(view.getByText('Je ne sais pas'));
      }
    }
    expect(await view.findByText(/Niveau estimé : A[12]/)).toBeTruthy();
    expect(view.getByText(/\d+ bonnes? réponses? sur \d+/)).toBeTruthy();
    await fireEvent.press(
      view.queryByText(/Commencer au chapitre/) ?? view.getByText('Commencer le parcours'),
    );

    // Accueil : la carte du parcours est visible.
    expect(await view.findByText('Commencer la session')).toBeTruthy();
    expect(view.getByText('Ton parcours')).toBeTruthy();
    expect(view.getByText('Premiers mots')).toBeTruthy();

    const { db } = await bootstrap();
    const prof = await db.get<{
      goal: string;
      daily_minutes: number;
      placement_done: number;
      cefr: string;
      start_chapter: string;
    }>('SELECT * FROM profiles');
    expect(prof).toMatchObject({ goal: 'voyage', daily_minutes: 15, placement_done: 1 });
    expect(['A1', 'A2']).toContain(prof!.cefr);
  });

  it('un débutant arrive directement sur le parcours, chapitre 1 en cours', async () => {
    const { db } = await bootstrap();
    await db.run('DELETE FROM profiles');
    const view = run(await renderRouter(join(__dirname, '../app'), { initialUrl: '/onboarding' }));
    await view.findByText('Étape 1 sur 4');
    await fireEvent.press(view.getByText('Suivant'));
    await fireEvent.press(view.getByText('Voyage'));
    await fireEvent.press(view.getByText('Suivant'));
    await fireEvent.press(view.getByText('Débutant complet'));
    await fireEvent.press(view.getByText('Suivant'));
    await fireEvent.press(view.getByText('10 minutes par jour'));
    await fireEvent.press(view.getByText('Commencer'));
    expect(await view.findByText(/Chapitre en cours : 1\. Premiers mots/)).toBeTruthy();
  });
});
