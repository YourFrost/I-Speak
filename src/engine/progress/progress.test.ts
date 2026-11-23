import { createTestDb } from '@/db/testDb';
import { saveCard } from '@/db/cards';
import { installPack } from '@/packs/install';
import { validatePack } from '@/packs/validate';
import { hasVoiceFor } from '@/tts/voices';
import { createScheduler } from '../scheduler/scheduler';
import { buildListening, listRecentLearned } from '../session/listening';
import { countLearningWords, countRetainedWords } from './retained';

const pack = validatePack(require('../../../packs/test.pack.json'));
const DAY = 86_400_000;

describe('mots retenus', () => {
  it('0 au départ ; un mot devient retenu quand sa carte est stable ≥ 21 jours', async () => {
    const db = await createTestDb();
    await installPack(db, pack, 0);
    expect(await countRetainedWords(db, 'it')).toBe(0);
    const s = createScheduler({ fuzz: false });
    let c = s.review(s.newCard(0), 'good', 0);
    expect(await countRetainedWords(db, 'it')).toBe(0);
    // Réussites successives à l'échéance jusqu'à dépasser 21 jours de stabilité.
    for (let i = 0; i < 8 && c.stability < 21; i++) c = s.review(c, 'easy', c.due);
    expect(c.stability).toBeGreaterThanOrEqual(21);
    await saveCard(db, 'it', 's1', c);
    expect(await countRetainedWords(db, 'it')).toBe(1); // « Ciao! » = 1 mot
    expect(await countLearningWords(db, 'it')).toBe(0);
  });

  it('un mot vu mais fragile compte comme « en cours »', async () => {
    const db = await createTestDb();
    await installPack(db, pack, 0);
    const s = createScheduler({ fuzz: false });
    await saveCard(db, 'it', 's2', s.review(s.newCard(0), 'good', 0)); // « Grazie. »
    expect(await countRetainedWords(db, 'it')).toBe(0);
    expect(await countLearningWords(db, 'it')).toBe(1);
  });

  it('les mots connus au placement comptent comme retenus', async () => {
    const db = await createTestDb();
    await installPack(db, pack, 0);
    await db.run(
      "INSERT INTO word_status (lang,word_id,status) VALUES ('it','w1','known_placement')",
    );
    expect(await countRetainedWords(db, 'it')).toBe(1);
  });
});

describe('écoute', () => {
  it('construite à partir des phrases vues, null s’il y en a trop peu', async () => {
    const db = await createTestDb();
    await installPack(db, pack, 0);
    const s = createScheduler({ fuzz: false });
    expect(buildListening(await listRecentLearned(db, 'it', 4))).toBeNull();
    for (const [i, id] of ['s1', 's2', 's3', 's4', 's5'].entries()) {
      await saveCard(db, 'it', id, s.review(s.newCard(0), 'good', i * DAY));
    }
    const item = buildListening(await listRecentLearned(db, 'it', 4))!;
    expect(item.lines).toHaveLength(4);
    expect(item.lines[0].id).toBe('s5'); // la plus récente d'abord
  });
});

describe('voix disponibles', () => {
  it('reconnaît it-IT, it_IT et ita-ITA', () => {
    expect(hasVoiceFor([{ language: 'fr-FR' }, { language: 'it-IT' }], 'it-IT')).toBe(true);
    expect(hasVoiceFor([{ language: 'it_IT' }], 'it-IT')).toBe(true);
    expect(hasVoiceFor([{ language: 'ita-ITA' }], 'it-IT')).toBe(true);
    expect(hasVoiceFor([{ language: 'fr-FR' }, { language: 'en-US' }], 'it-IT')).toBe(false);
  });
});
