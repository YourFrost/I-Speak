import type { PackPlacementItem } from '@/packs/schema';
import { createTestDb } from '@/db/testDb';
import { installPack } from '@/packs/install';
import { validatePack } from '@/packs/validate';
import { CEFR_LEVELS, LevelQuiz } from './quiz';
import { applyStart, isBeyondContent, startIndexForCefr } from './start';

const types = ['vocab', 'grammar', 'reading', 'listening'] as const;
const bank: PackPlacementItem[] = CEFR_LEVELS.flatMap((level) =>
  types.flatMap((type) =>
    [0, 1, 2].map((k) => ({
      id: `${level}-${type}-${k}`,
      type,
      level,
      prompt: 'p',
      text: 't',
      choices: ['a', 'b', 'c', 'd'],
      answer: 0,
    })),
  ),
);

const play = (len: number, canDo: (level: string) => boolean) => {
  const q = new LevelQuiz(bank, len, () => 0);
  for (let it = q.next(); it; it = q.next()) q.answer(canDo(it.level) ? 0 : null);
  return q;
};

describe('quiz de niveau', () => {
  it('pose exactement la longueur demandée, sans question répétée', () => {
    const q = new LevelQuiz(bank, 12, () => 0.3);
    const ids = new Set<string>();
    for (let it = q.next(); it; it = q.next()) {
      expect(ids.has(it.id)).toBe(false);
      ids.add(it.id);
      q.answer(0);
    }
    expect(ids.size).toBe(12);
  });
  it('un très bon candidat est classé B2, un débutant A1', () => {
    expect(play(12, () => true).result().cefr).toBe('B2');
    expect(play(12, () => false).result().cefr).toBe('A1');
  });
  it('niveau intermédiaire : réussit jusqu’à A2, échoue au-delà', () => {
    const r = play(20, (l) => l === 'A1' || l === 'A2').result();
    expect(r.cefr).toBe('A2');
    expect(r.answered).toBe(20);
  });
  it('alterne les 4 types d’épreuves', () => {
    const q = new LevelQuiz(bank, 8, () => 0);
    const seen: string[] = [];
    for (let it = q.next(); it; it = q.next()) {
      seen.push(it.type);
      q.answer(0);
    }
    expect(new Set(seen.slice(0, 4)).size).toBe(4);
  });
  it('s’arrête si la banque est épuisée', () => {
    const q = new LevelQuiz(bank.slice(0, 3), 10, () => 0);
    let n = 0;
    for (let it = q.next(); it; it = q.next()) {
      q.answer(0);
      n++;
    }
    expect(n).toBe(3);
  });
});

describe('point de départ du parcours', () => {
  it('proportionnel à la longueur du parcours', () => {
    expect([0, 1, 2, 3].map((i) => startIndexForCefr(CEFR_LEVELS[i], 9))).toEqual([0, 4, 7, 8]);
    expect(startIndexForCefr('B2', 1)).toBe(0);
    expect(isBeyondContent('A2')).toBe(false);
    expect(isBeyondContent('B1')).toBe(true);
  });
  it('marque les mots des chapitres sautés comme connus et mémorise le départ', async () => {
    const db = await createTestDb();
    const pack = validatePack(require('../../../packs/it.pack.json'));
    await installPack(db, pack);
    await db.run(
      "INSERT INTO profiles (lang,goal,level,daily_minutes,placement_done,created_at) VALUES ('it','voyage','notions',10,0,0)",
    );
    await applyStart(db, 'it', pack.chapters!, 4, 'A2');
    const known = await db.get<{ n: number }>(
      "SELECT COUNT(*) n FROM word_status WHERE status='known_placement'",
    );
    const expected = pack.chapters!.slice(0, 4).reduce((n, c) => n + c.wordIds.length, 0);
    expect(known?.n).toBe(expected);
    const p = await db.get<{ cefr: string; start_chapter: string }>('SELECT * FROM profiles');
    expect(p).toMatchObject({ cefr: 'A2', start_chapter: pack.chapters![4].id });
  });
});
