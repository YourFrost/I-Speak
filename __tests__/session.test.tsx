import { fireEvent, waitFor } from '@testing-library/react-native';
import { renderRouter } from 'expo-router/testing-library';
import { join } from 'node:path';
import * as Speech from 'expo-speech';
import { getDb } from '@/db/expoDb';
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
  getAvailableVoicesAsync: jest.fn().mockResolvedValue([{ identifier: 'it', language: 'it-IT' }]),
}));

const root = join(__dirname, '../app');

async function startSession() {
  const base = await bootstrap();
  await saveProfile(base.db, {
    lang: 'it',
    goal: 'voyage',
    level: 'debutant',
    dailyMinutes: 10,
    placementDone: true,
    createdAt: 0,
  });
  const view = await renderRouter(root, { initialUrl: '/' });
  await fireEvent.press(await view.findByText('Commencer la session'));
  return view;
}

describe('session complète à travers le routeur', () => {
  it('première phrase : découverte avec audio, puis traduction, correction, enregistrement FSRS', async () => {
    const view = await startSession();

    // Découverte : phrase italienne + traduction + lecture automatique.
    expect(await view.findByText('Ciao!')).toBeTruthy();
    expect(view.getByText('Salut !')).toBeTruthy();
    await waitFor(() =>
      expect(Speech.speak).toHaveBeenCalledWith(
        'Ciao!',
        expect.objectContaining({ language: 'it-IT' }),
      ),
    );

    // Question : traduction fr → it.
    await fireEvent.press(view.getByText('Compris, m’interroger'));
    expect(await view.findByText(/Traduis en italien/)).toBeTruthy();
    const input = await view.findByPlaceholderText('Ta réponse');
    await fireEvent.changeText(input, 'CIAO');
    await fireEvent.press(view.getByText('Valider'));
    expect(await view.findByText('Correct')).toBeTruthy();

    const db = await getDb();
    const card = await db.get<{ reps: number; state: number }>(
      "SELECT reps, state FROM cards WHERE sentence_id='s1'",
    );
    expect(card).toMatchObject({ reps: 1, state: 2 });
    const log = await db.get<{ rating: string; exercise_type: string }>(
      'SELECT * FROM review_logs',
    );
    expect(log).toMatchObject({ rating: 'good', exercise_type: 'translate' });
  });

  it('une erreur remet la phrase en fin de file sans la noter deux fois', async () => {
    const view = await startSession();
    // Le test précédent a déjà noté « Ciao! » (base partagée) : la file commence par une autre phrase.
    await view.findByText('Compris, m’interroger');
    await fireEvent.press(view.getByText('Compris, m’interroger'));
    await fireEvent.changeText(await view.findByPlaceholderText('Ta réponse'), 'xyz');
    await fireEvent.press(view.getByText('Valider'));
    expect(await view.findByText('Pas tout à fait')).toBeTruthy();
    expect(view.getByText(/Réponse :/)).toBeTruthy();

    const db = await getDb();
    const before = await db.get<{ n: number }>('SELECT COUNT(*) n FROM review_logs');
    const remaining = () => {
      const txt = [view.getByText(/restante/).props.children].flat().join('');
      return Number(/(\d+) restante/.exec(txt)![1]);
    };
    const n = remaining();
    // La phrase ratée repart en fin de file : le nombre de phrases restantes ne baisse pas.
    await fireEvent.press(view.getByText('Suivant'));
    await view.findByText(/Nouvelle phrase/);
    expect(remaining()).toBe(n);
    const after = await db.get<{ n: number }>('SELECT COUNT(*) n FROM review_logs');
    expect(after?.n).toBe(before?.n);
  });
});
