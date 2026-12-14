import { createTestDb } from '@/db/testDb';
import { saveProfile } from '@/db/profiles';
import { installPack } from '@/packs/install';
import { validatePack } from '@/packs/validate';
import { pickNewFromDb } from '../session/pickNew';
import { isGlossCorrect, glossVariants } from './gloss';
import { applyPlacement, loadPlacementWords, PlacementTest, type PlacementWord } from './placement';

const pack = validatePack(require('../../../packs/test.pack.json'));

const words = (n: number): PlacementWord[] =>
  Array.from({ length: n }, (_, i) => ({
    id: `w${i}`,
    lemma: `l${i}`,
    gloss: `g${i}`,
    rank: i + 1,
  }));

function simulate(n: number, knownUpTo: number, level: 'notions' | 'intermediaire', slip = 0) {
  const t = new PlacementTest(words(n), level);
  let w;
  let q = 0;
  while ((w = t.next())) {
    const idx = Number(w.id.slice(1));
    t.answer(idx < knownUpTo && Math.random() >= slip);
    q++;
  }
  return { q, known: t.result().knownWordIds.length };
}

describe('PlacementTest', () => {
  it('converge vers le vrai niveau en peu de questions (sans bruit)', () => {
    for (const k of [0, 20, 60, 150, 299]) {
      const { q, known } = simulate(300, k, 'notions');
      expect(q).toBeLessThanOrEqual(10);
      expect(known).toBeLessThanOrEqual(k); // jamais plus que ce que l'utilisateur connaît
      // précision ≈ 5 % du pack (15 mots) + 10 % de marge de prudence
      expect(known).toBeGreaterThanOrEqual(Math.floor(k * 0.9 - 16));
    }
  });
  it('un utilisateur qui ne connaît rien → rien de marqué connu', () => {
    expect(simulate(300, 0, 'intermediaire').known).toBe(0);
  });
  it('un utilisateur qui connaît tout → presque tout marqué connu, jamais 100 %', () => {
    const { known } = simulate(300, 300, 'intermediaire');
    expect(known).toBeGreaterThan(200);
    expect(known).toBeLessThan(300);
  });
  it('pack vide : test terminé tout de suite', () => {
    expect(new PlacementTest([], 'notions').next()).toBeNull();
  });
});

describe('gloss', () => {
  it('variantes et tolérances', () => {
    expect(glossVariants('aller (santé), rester')).toEqual(['aller', 'rester']);
    expect(isGlossCorrect('le / la', 'LA')).toBe(true);
    expect(isGlossCorrect('fatigué', 'fatigue')).toBe(true); // accent toléré
    expect(isGlossCorrect('bon', 'mauvais')).toBe(false);
    expect(isGlossCorrect('bon', '')).toBe(false);
  });
});

describe('applyPlacement', () => {
  it('marque mots et phrases connus ; ils ne sont plus proposés comme nouveaux', async () => {
    const db = await createTestDb();
    await installPack(db, pack, 0);
    await saveProfile(db, {
      lang: 'it',
      goal: 'voyage',
      level: 'notions',
      dailyMinutes: 10,
      placementDone: false,
      createdAt: 0,
    });
    const all = await loadPlacementWords(db, 'it');
    const known = all.slice(0, 8).map((w) => w.id); // les 8 mots les plus fréquents
    await applyPlacement(db, 'it', known);
    const st = await db.get<{ n: number }>(
      "SELECT COUNT(*) n FROM word_status WHERE status='known_placement'",
    );
    expect(st?.n).toBe(8);
    const cards = await db.get<{ n: number }>(
      'SELECT COUNT(*) n FROM cards WHERE known_by_placement=1',
    );
    expect(cards?.n).toBeGreaterThan(0);
    const picked = await pickNewFromDb(db, 'it', 30);
    const skipped = await db.all<{ sentence_id: string }>(
      'SELECT sentence_id FROM cards WHERE known_by_placement=1',
    );
    for (const s of skipped) expect(picked).not.toContain(s.sentence_id);
    expect(
      (await db.get<{ placement_done: number }>('SELECT placement_done FROM profiles'))
        ?.placement_done,
    ).toBe(1);
  });
});
