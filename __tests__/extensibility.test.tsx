import { installPack } from '@/packs/install';
import { validatePack } from '@/packs/validate';
import { createTestDb } from '@/db/testDb';
import { countRetainedWords } from '@/engine/progress/retained';
import { buildSession } from '@/engine/session/build';

// Une nouvelle langue = un nouveau pack, sans toucher au code : ici un mini-pack espagnol factice.
const es = validatePack({
  formatVersion: 1,
  packVersion: '0.0.1',
  meta: {
    lang: 'es',
    name: 'Espagnol',
    nativeName: 'Español',
    ttsLocale: 'es-ES',
    script: 'latin',
    sourceLang: 'fr',
  },
  themes: [{ id: 'base', label: 'Bases' }],
  words: [
    { id: 'w1', lemma: 'hola', rank: 1, themes: ['base'], level: 'A1', gloss: 'salut' },
    { id: 'w2', lemma: 'gracias', rank: 2, themes: ['base'], level: 'A1', gloss: 'merci' },
  ],
  sentences: [
    { id: 's1', text: 'Hola.', fr: 'Salut.', wordIds: ['w1'], level: 'A1', themes: ['base'] },
    { id: 's2', text: 'Gracias.', fr: 'Merci.', wordIds: ['w2'], level: 'A1', themes: ['base'] },
  ],
});

describe('extensibilité', () => {
  it('un pack espagnol s’installe à côté de l’italien avec une progression séparée', async () => {
    const db = await createTestDb();
    await installPack(db, validatePack(require('../packs/test.pack.json')));
    await installPack(db, es);
    const it = await buildSession(db, 'it', 0, { minutes: 5, oralShare: 0.5, preferredThemes: [] });
    const sp = await buildSession(db, 'es', 0, { minutes: 5, oralShare: 0.5, preferredThemes: [] });
    expect(sp.every((i) => ['s1', 's2'].includes(i.sentence.id))).toBe(true);
    expect(sp.length).toBeGreaterThan(0);
    expect(it.length).toBeGreaterThan(0);
    expect(await countRetainedWords(db, 'es')).toBe(0);
  });
});
