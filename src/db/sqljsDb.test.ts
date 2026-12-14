import initSqlJs from 'sql.js';
import { migrate } from './migrations';
import { createSqlJsDb } from './sqljsDb';
import { installPack } from '@/packs/install';
import { validatePack } from '@/packs/validate';
import { countDue, getCard } from './cards';

const pack = validatePack(require('../../packs/test.pack.json'));

async function open(bytes?: Uint8Array) {
  const SQL = await initSqlJs();
  const raw = bytes ? new SQL.Database(bytes) : new SQL.Database();
  let saved: Uint8Array | null = null;
  const db = createSqlJsDb(raw, (b) => (saved = b));
  return { db, saved: () => saved };
}

describe('adaptateur sql.js (version web)', () => {
  it('migrations et installation de pack identiques à la version native', async () => {
    const { db } = await open();
    await migrate(db);
    const v = await db.get<{ user_version: number }>('PRAGMA user_version');
    expect(v?.user_version).toBeGreaterThan(0);
    await installPack(db, pack, 0);
    expect((await getCard(db, 'it', 's1'))?.state).toBe(0);
    expect(await countDue(db, 'it', 1e12)).toBe(0);
  });

  it('persistance : la base exportée se recharge à l’identique', async () => {
    const a = await open();
    await migrate(a.db);
    await installPack(a.db, pack, 0);
    await a.db.run("UPDATE cards SET reps=5 WHERE sentence_id='s2'");
    const bytes = a.saved()!;
    expect(bytes.length).toBeGreaterThan(1000);
    const b = await open(bytes);
    await migrate(b.db); // idempotent sur une base existante
    expect((await getCard(b.db, 'it', 's2'))?.reps).toBe(5);
  });

  it('transaction annulée en cas d’erreur, rien n’est sauvegardé', async () => {
    const { db } = await open();
    await migrate(db);
    await expect(
      db.transaction(async () => {
        await db.run("INSERT INTO app_settings (key,value) VALUES ('a','1')");
        throw new Error('boom');
      }),
    ).rejects.toThrow('boom');
    expect(await db.get('SELECT * FROM app_settings')).toBeNull();
  });
});
