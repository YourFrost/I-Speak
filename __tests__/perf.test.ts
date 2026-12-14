import { installPack } from '@/packs/install';
import { validatePack } from '@/packs/validate';
import { createTestDb } from '@/db/testDb';
import { buildSession } from '@/engine/session/build';
import { countRetainedWords } from '@/engine/progress/retained';

const pack = validatePack(require('../packs/it.pack.json'));

describe('performance sur le pack italien complet', () => {
  it('installation, construction de session et comptage restent rapides', async () => {
    const db = await createTestDb();
    let t = Date.now();
    await installPack(db, pack);
    const install = Date.now() - t;
    t = Date.now();
    const items = await buildSession(db, 'it', Date.now(), {
      minutes: 10,
      oralShare: 0.5,
      preferredThemes: [],
    });
    const build = Date.now() - t;
    t = Date.now();
    await countRetainedWords(db, 'it');
    const count = Date.now() - t;
    console.log(`install ${install} ms, session ${build} ms, comptage ${count} ms`);
    expect(items.length).toBeGreaterThan(0);
    expect(install).toBeLessThan(5000);
    expect(build).toBeLessThan(1500);
    expect(count).toBeLessThan(500);
  });
});
