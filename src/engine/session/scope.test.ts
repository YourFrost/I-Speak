import { createTestDb } from '@/db/testDb';
import { installPack } from '@/packs/install';
import { validatePack } from '@/packs/validate';
import { buildSession } from './build';

const pack = validatePack(require('../../../packs/test.pack.json'));

describe('session limitée à une portée de mots', () => {
  it('ne propose que des phrases dont tous les mots sont autorisés', async () => {
    const db = await createTestDb();
    await installPack(db, pack);
    const allowed = new Set(pack.words.slice(0, 8).map((w) => w.id));
    const items = await buildSession(db, 'it', 0, { minutes: 20, scope: { allowed } });
    expect(items.length).toBeGreaterThan(0);
    const ids = new Set(items.map((i) => i.sentence.id));
    for (const s of pack.sentences) {
      if (ids.has(s.id)) expect(s.wordIds.every((w) => allowed.has(w))).toBe(true);
    }
  });
  it('élargit au pack entier si la portée ne donne rien', async () => {
    const db = await createTestDb();
    await installPack(db, pack);
    const items = await buildSession(db, 'it', 0, { minutes: 10, scope: { allowed: new Set() } });
    expect(items.length).toBeGreaterThan(0);
  });
});
