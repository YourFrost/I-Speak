import { createTestDb } from '@/db/testDb';
import { saveProfile } from '@/db/profiles';
import { installPack } from '@/packs/install';
import { validatePack } from '@/packs/validate';
import { pickNewFromDb } from '../session/pickNew';
import { applyPlacement } from './placement';

const pack = validatePack(require('../../../packs/test.pack.json'));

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
    const known = pack.words.slice(0, 8).map((w) => w.id); // les 8 mots les plus fréquents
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
