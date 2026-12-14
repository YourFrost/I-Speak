import { getCard } from '@/db/cards';
import { saveProfile } from '@/db/profiles';
import { createTestDb } from '@/db/testDb';
import { createScheduler } from '@/engine/scheduler/scheduler';
import { recordReview } from '@/engine/session/review';
import { installPack } from '@/packs/install';
import { validatePack } from '@/packs/validate';
import { BackupError, exportBackup, importBackup, validateBackup } from './backup';

const pack = validatePack(require('../../packs/test.pack.json'));
const sched = createScheduler({ fuzz: false });
const DAY = 86_400_000;

async function seeded() {
  const db = await createTestDb();
  await installPack(db, pack, 0);
  await saveProfile(db, {
    lang: 'it',
    goal: 'voyage',
    level: 'notions',
    dailyMinutes: 15,
    placementDone: true,
    createdAt: 5,
  });
  await db.run("INSERT INTO app_settings (key,value) VALUES ('theme','dark')");
  await recordReview(db, sched, {
    lang: 'it',
    sentenceId: 's1',
    rating: 'good',
    exerciseType: 'translate',
    now: 1000,
  });
  await recordReview(db, sched, {
    lang: 'it',
    sentenceId: 's2',
    rating: 'again',
    exerciseType: 'cloze',
    now: 2000,
  });
  return db;
}

describe('sauvegarde', () => {
  it('aller-retour exact : export → JSON → import (remplacement) dans une base neuve', async () => {
    const a = await seeded();
    const json = JSON.stringify(await exportBackup(a, 9));
    const b = await createTestDb();
    await installPack(b, pack, 0);
    const rep = await importBackup(b, validateBackup(JSON.parse(json)), 'replace', 5000);
    expect(rep.skippedCards).toBe(0);
    expect(await getCard(b, 'it', 's1')).toEqual(await getCard(a, 'it', 's1'));
    expect(await getCard(b, 'it', 's2')).toEqual(await getCard(a, 'it', 's2'));
    expect(
      (await b.get<{ value: string }>("SELECT value FROM app_settings WHERE key='theme'"))?.value,
    ).toBe('dark');
    expect((await b.get<{ n: number }>('SELECT COUNT(*) n FROM review_logs'))?.n).toBe(2);
    expect((await b.get<{ daily_minutes: number }>('SELECT * FROM profiles'))?.daily_minutes).toBe(
      15,
    );
  });

  it('remplacement : la progression locale absente de la sauvegarde est effacée', async () => {
    const a = await seeded();
    const backup = await exportBackup(a);
    const b = await createTestDb();
    await installPack(b, pack, 0);
    await recordReview(b, sched, {
      lang: 'it',
      sentenceId: 's9',
      rating: 'good',
      exerciseType: 'translate',
      now: 10,
    });
    await importBackup(b, backup, 'replace');
    expect((await getCard(b, 'it', 's9'))?.state).toBe(0);
  });

  it('fusion : garde la carte la plus récemment revue et ne duplique pas les journaux', async () => {
    const a = await seeded();
    const backup = await exportBackup(a);
    const b = await createTestDb();
    await installPack(b, pack, 0);
    await recordReview(b, sched, {
      lang: 'it',
      sentenceId: 's1',
      rating: 'good',
      exerciseType: 'translate',
      now: 1000,
    });
    await recordReview(b, sched, {
      lang: 'it',
      sentenceId: 's1',
      rating: 'good',
      exerciseType: 'translate',
      now: 1000 + 3 * DAY,
    });
    const before = await getCard(b, 'it', 's1');
    await importBackup(b, backup, 'merge');
    await importBackup(b, backup, 'merge'); // idempotent
    expect(await getCard(b, 'it', 's1')).toEqual(before); // la locale est plus récente
    expect((await getCard(b, 'it', 's2'))?.reps).toBe(1); // celle du fichier est reprise
    const logs = await b.get<{ n: number }>('SELECT COUNT(*) n FROM review_logs');
    expect(logs?.n).toBe(3); // 2 locaux (dont 1 identique au fichier) + 1 nouveau du fichier
  });

  it('ignore les cartes dont la phrase n’existe pas dans les packs installés', async () => {
    const a = await seeded();
    const backup = await exportBackup(a);
    const b = await createTestDb(); // aucun pack installé
    const rep = await importBackup(b, backup, 'merge');
    expect(rep.skippedCards).toBe(2);
  });

  it('rejette les fichiers invalides ou trop récents', () => {
    expect(() => validateBackup(null)).toThrow(BackupError);
    expect(() => validateBackup({ app: 'autre' })).toThrow(/pas une sauvegarde/);
    expect(() => validateBackup({ app: 'i-speak', format: 99 })).toThrow(/trop récente/);
    expect(() => validateBackup({ app: 'i-speak', format: 1, settings: [] })).toThrow(/incomplète/);
    const ok = {
      app: 'i-speak',
      format: 1,
      exportedAt: 0,
      settings: [],
      profiles: [],
      cards: [],
      wordStatus: [],
      reviewLogs: [],
      dailyStats: [],
    };
    expect(validateBackup(ok)).toBeTruthy();
    expect(() => validateBackup({ ...ok, cards: [1] })).toThrow(/corrompue/);
  });

  it('un import qui échoue en cours de route n’abîme rien (transaction)', async () => {
    const a = await seeded();
    const backup = await exportBackup(a);
    backup.reviewLogs.push({
      lang: 'it',
      sentence_id: 's3',
      rating: 'good',
      exercise_type: 'x',
      reviewed_at: 1,
      duration_ms: null,
      state_before: Object.create(null) as never,
    });
    const b = await createTestDb();
    await installPack(b, pack, 0);
    await expect(importBackup(b, backup, 'replace')).rejects.toBeDefined();
    expect((await b.get<{ n: number }>('SELECT COUNT(*) n FROM review_logs'))?.n).toBe(0);
    expect((await getCard(b, 'it', 's1'))?.state).toBe(0);
  });
});
