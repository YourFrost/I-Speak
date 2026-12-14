import { createTestDb } from '@/db/testDb';
import { installPack } from '@/packs/install';
import type { PackChapter } from '@/packs/schema';
import { validatePack } from '@/packs/validate';
import {
  acquiredWordIds,
  computeChapterViews,
  loadChapterViews,
  openChapter,
  scopeFor,
} from './progress';

const ch = (id: string, words: string[]): PackChapter => ({
  id,
  title: id,
  summary: '',
  level: 'A1',
  wordIds: words,
  steps: [],
});
const chapters = [ch('a', ['w1', 'w2', 'w3', 'w4', 'w5']), ch('b', ['w6', 'w7']), ch('c', ['w8'])];

describe('états des chapitres', () => {
  it('le premier chapitre est en cours, les suivants verrouillés', () => {
    const v = computeChapterViews(chapters, new Set());
    expect(v.map((x) => x.state)).toEqual(['current', 'locked', 'locked']);
  });
  it('valide à 80 % et ouvre le suivant', () => {
    const v = computeChapterViews(chapters, new Set(['w1', 'w2', 'w3', 'w4']));
    expect(v.map((x) => x.state)).toEqual(['done', 'current', 'locked']);
    expect(v[0].ratio).toBeCloseTo(0.8);
  });
  it('79 % ne valide pas', () => {
    const big = [
      ch(
        'a',
        Array.from({ length: 100 }, (_, i) => `x${i}`),
      ),
    ];
    const got = new Set(Array.from({ length: 79 }, (_, i) => `x${i}`));
    expect(computeChapterViews(big, got)[0].state).toBe('current');
  });
  it('le quiz fait démarrer plus loin', () => {
    const v = computeChapterViews(chapters, new Set(), new Set(), 1);
    expect(v.map((x) => x.state)).toEqual(['done', 'current', 'locked']);
  });
  it('« ouvrir quand même » débloque un chapitre verrouillé', () => {
    const v = computeChapterViews(chapters, new Set(), new Set(['c']));
    expect(v.map((x) => x.state)).toEqual(['current', 'locked', 'open']);
  });
});

describe('portée de session', () => {
  const v = computeChapterViews(chapters, new Set(['w1', 'w2', 'w3', 'w4']));
  it('par défaut : chapitres ouverts, focus sur le courant', () => {
    const s = scopeFor(v);
    expect([...s.allowed].sort()).toEqual(['w1', 'w2', 'w3', 'w4', 'w5', 'w6', 'w7']);
    expect([...s.focus].sort()).toEqual(['w6', 'w7']);
  });
  it('avec un chapitre ciblé : jusqu’à ce chapitre', () => {
    const s = scopeFor(v, 'a');
    expect(s.allowed.size).toBe(5);
    expect(s.allowed.has('w6')).toBe(false);
    expect(s.focus.size).toBe(5);
  });
});

describe('base de données', () => {
  const pack = validatePack({
    ...require('../../../packs/test.pack.json'),
  });
  it('le pack de test donne deux chapitres : le premier en cours, le second verrouillé', async () => {
    const db = await createTestDb();
    await installPack(db, pack);
    const v = await loadChapterViews(db, 'it');
    expect(v.map((x) => x.state)).toEqual(['current', 'locked']);
  });
  it('le chapitre de départ du profil marque les précédents comme validés', async () => {
    const db = await createTestDb();
    await installPack(db, pack);
    await db.run(
      "INSERT INTO profiles (lang,goal,level,daily_minutes,placement_done,created_at,start_chapter) VALUES ('it','voyage','notions',10,1,0,'c2')",
    );
    const v = await loadChapterViews(db, 'it');
    expect(v.map((x) => x.state)).toEqual(['done', 'current']);
  });
  it('les mots d’une carte en révision sont acquis, les chapitres ouverts mémorisés', async () => {
    const db = await createTestDb();
    await installPack(db, pack);
    expect((await acquiredWordIds(db, 'it')).size).toBe(0);
    await db.run("UPDATE cards SET state=2, stability=0.4 WHERE lang='it' AND sentence_id='s1'");
    expect((await acquiredWordIds(db, 'it')).size).toBe(0); // phrase ratée : rien d'acquis
    await db.run("UPDATE cards SET stability=3.1 WHERE lang='it' AND sentence_id='s1'");
    expect((await acquiredWordIds(db, 'it')).size).toBeGreaterThan(0);
    await openChapter(db, 'it', 'c1', 1);
    await openChapter(db, 'it', 'c1', 2);
    const n = await db.get<{ n: number }>("SELECT COUNT(*) n FROM step_progress WHERE lang='it'");
    expect(n?.n).toBe(1);
  });
});
