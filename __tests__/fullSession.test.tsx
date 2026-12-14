import { fireEvent } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import * as Speech from 'expo-speech';
import { join } from 'node:path';
import { bootstrap, loadActive } from '@/bootstrap';
import { saveProfile } from '@/db/profiles';
import { saveCard } from '@/db/cards';
import { buildCloze } from '@/engine/exercises/cloze';
import { createScheduler } from '@/engine/scheduler/scheduler';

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
  sentences: { id: string; text: string; fr: string }[];
};
const DAY = 86_400_000;

describe('robot : une session entière, tous types d’exercices, jusqu’à l’écoute finale', () => {
  it('se termine proprement et enregistre chaque exercice', async () => {
    const base = await bootstrap();
    await saveProfile(base.db, {
      lang: 'it',
      goal: 'voyage',
      level: 'debutant',
      dailyMinutes: 10,
      placementDone: true,
      createdAt: 0,
    });
    const ctx = (await loadActive(base))!;
    const sched = createScheduler({ fuzz: false });
    // Cartes déjà travaillées (dues) : 1 révision → phrase à trou, 2 → dictée, 4 → rotation.
    for (const [id, reps] of [
      ['s6', 1],
      ['s7', 2],
      ['s8', 4],
      ['s9', 4],
      ['s10', 4],
    ] as const) {
      let c = sched.review(sched.newCard(0), 'good', 0);
      for (let i = 1; i < reps; i++) c = sched.review(c, 'good', c.due);
      await saveCard(ctx.db, ctx.lang, id, c);
    }
    // 3 autres phrases déjà vues pour permettre l'écoute finale.
    for (const id of ['s1', 's2', 's3']) {
      const c = sched.review(sched.newCard(0), 'good', Date.now() - 2 * DAY);
      await saveCard(ctx.db, ctx.lang, id, c);
    }

    const view = await renderRouter(join(__dirname, '../app'), { initialUrl: '/' });
    await fireEvent.press(await view.findByText('Commencer la session'));

    const spoken = () => (Speech.speak as jest.Mock).mock.calls.at(-1)![0] as string;
    const shown = (txt: string) => view.queryByText(txt) !== null;
    let sawListening = false;

    for (let step = 0; step < 150; step++) {
      if (view.queryByText('Retour à l’accueil')) break;
      if (view.queryByText('Compris, m’interroger')) {
        await fireEvent.press(view.getByText('Compris, m’interroger'));
      } else if (view.queryByText('Suivant')) {
        await fireEvent.press(view.getByText('Suivant'));
      } else if (view.queryByText('Valider') && view.queryByPlaceholderText('Le mot manquant')) {
        const sent = pack.sentences.find((s) => shown(s.fr))!;
        await fireEvent.changeText(
          view.getByPlaceholderText('Le mot manquant'),
          buildCloze(sent)!.answer,
        );
        await fireEvent.press(view.getByText('Valider'));
      } else if (view.queryByPlaceholderText('Ta réponse')) {
        const sent = pack.sentences.find((s) => shown(s.fr));
        await fireEvent.changeText(
          view.getByPlaceholderText('Ta réponse'),
          sent ? sent.text : spoken(),
        );
        await fireEvent.press(view.getByText('Valider'));
      } else if (view.queryByText('Bien')) {
        await fireEvent.press(view.getByText('Bien'));
      } else if (view.queryByText('▶ Lancer l’écoute')) {
        sawListening = true;
        await fireEvent.press(view.getByText('▶ Lancer l’écoute'));
        await fireEvent.press(view.getByText('Afficher le texte'));
        await fireEvent.press(view.getByText('Terminer'));
      } else {
        await view.findByText(/restante|Écoute|Retour/); // laisse l'UI se mettre à jour
      }
    }

    expect(view.queryByText('Retour à l’accueil')).toBeTruthy();
    expect(view.queryByText(/Session terminée/)).toBeTruthy();
    expect(sawListening).toBe(true);

    const kinds = await ctx.db.all<{ exercise_type: string }>(
      'SELECT DISTINCT exercise_type FROM review_logs',
    );
    const set = new Set(kinds.map((k) => k.exercise_type));
    expect(set.has('cloze')).toBe(true);
    expect(set.has('dictation')).toBe(true);
    expect(set.has('translate')).toBe(true);
    // Aucune carte revue deux fois dans la même session.
    const dup = await ctx.db.get<{ n: number }>(
      'SELECT COUNT(*) n FROM (SELECT sentence_id FROM review_logs WHERE reviewed_at > ? GROUP BY sentence_id HAVING COUNT(*) > 1)',
      [Date.now() - 60_000],
    );
    expect(dup?.n).toBe(0);
  }, 60_000);
});
