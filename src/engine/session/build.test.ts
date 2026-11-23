import { saveCard } from '@/db/cards';
import { createTestDb } from '@/db/testDb';
import { installPack } from '@/packs/install';
import { validatePack } from '@/packs/validate';
import { createScheduler } from '../scheduler/scheduler';
import { buildSession } from './build';

const pack = validatePack(require('../../../packs/test.pack.json'));
const sched = createScheduler({ fuzz: false });
const DAY = 86_400_000;

describe('buildSession', () => {
  it('premier jour : que des nouvelles phrases, 5 min ≈ 6', async () => {
    const db = await createTestDb();
    await installPack(db, pack, 0);
    const items = await buildSession(db, 'it', DAY, { minutes: 5 });
    expect(items.length).toBe(6);
    expect(items.every((i) => i.isNew && i.kind === 'translate')).toBe(true);
  });

  it('les révisions dues passent avant les nouvelles, et l’exercice suit la maturité', async () => {
    const db = await createTestDb();
    await installPack(db, pack, 0);
    const c = sched.review(sched.newCard(0), 'good', 0);
    await saveCard(db, 'it', 's6', c); // « Voglio un caffè. »
    const items = await buildSession(db, 'it', c.due + 1, { minutes: 5 });
    expect(items[0]).toMatchObject({ isNew: false, kind: 'cloze' });
    expect(items[0].sentence.id).toBe('s6');
    expect(items.slice(1).every((i) => i.isNew)).toBe(true);
    expect(items.filter((i) => i.sentence.id === 's6')).toHaveLength(1);
  });

  it('une phrase d’un seul mot ne reçoit jamais de phrase à trou', async () => {
    const db = await createTestDb();
    await installPack(db, pack, 0);
    const c = sched.review(sched.newCard(0), 'good', 0);
    await saveCard(db, 'it', 's1', c); // « Ciao! »
    const items = await buildSession(db, 'it', c.due + 1, { minutes: 5 });
    expect(items[0]).toMatchObject({ isNew: false, kind: 'translate' });
  });

  it('aucune carte neuve en double dans la file', async () => {
    const db = await createTestDb();
    await installPack(db, pack, 0);
    const items = await buildSession(db, 'it', DAY, { minutes: 20 });
    const ids = items.map((i) => i.sentence.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});
